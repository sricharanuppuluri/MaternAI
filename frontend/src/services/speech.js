/**
 * MaternAI Speech Synthesis Service (Audio Companion)
 * Enables natural, resilient speech playback in Hindi (hi-IN) and Indian English (en-IN).
 * Incorporates auto-voice detection, sentence chunking, and instant streaming audio fallback
 * for browsers/systems that lack native Hindi TTS voice packs.
 */

let activeUtterance = null;
let activeAudio = null;
let cachedVoices = [];

// Initialize and cache browser voices as soon as available
function initVoices() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    } catch (e) {
      cachedVoices = [];
    }
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  initVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    initVoices();
  };
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && ('speechSynthesis' in window || typeof Audio !== 'undefined');
}

export function stopSpeaking() {
  // 1. Stop any streaming audio element
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    } catch (e) {}
  }

  // 2. Stop native browser speech synthesis
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    } catch (e) {
      console.warn("Speech synthesis cancel failed:", e);
    }
  }
}

/**
 * Find the best matching system voice for Hindi or English
 */
function findBestVoice(targetLang) {
  if (!cachedVoices || cachedVoices.length === 0) {
    initVoices();
  }
  const isHindi = targetLang.startsWith('hi');

  if (isHindi) {
    // Look for dedicated Hindi voices (Google हिन्दी, Microsoft Swara/Madhur/Kalpana/Hemant)
    const hindiVoice = cachedVoices.find(v => {
      const l = (v.lang || '').toLowerCase().replace('_', '-');
      const n = (v.name || '').toLowerCase();
      return l.startsWith('hi') || n.includes('hindi') || n.includes('हिन्दी') || n.includes('swara') || n.includes('madhur') || n.includes('kalpana') || n.includes('hemant');
    });
    if (hindiVoice) return hindiVoice;
  } else {
    // Look for Indian English (en-IN) first, then any English voice
    const indianEnVoice = cachedVoices.find(v => {
      const l = (v.lang || '').toLowerCase().replace('_', '-');
      const n = (v.name || '').toLowerCase();
      return l === 'en-in' || n.includes('india') || n.includes('heera') || n.includes('neerja') || n.includes('ravi');
    });
    if (indianEnVoice) return indianEnVoice;

    const anyEnVoice = cachedVoices.find(v => (v.lang || '').toLowerCase().startsWith('en'));
    if (anyEnVoice) return anyEnVoice;
  }

  return null;
}

/**
 * Splits long text into natural sentence chunks (up to maxChars)
 * so online TTS or browser synthesis doesn't get cut off.
 */
function splitIntoNaturalChunks(text, maxChars = 160) {
  if (!text) return [];
  // Split on Hindi danda (।), full stop, question mark, exclamation, or semicolon
  const rawSentences = text.match(/[^।?!.\n]+[।?!.\n]?/g) || [text];
  const chunks = [];
  let buffer = '';

  for (const s of rawSentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;

    if ((buffer + ' ' + trimmed).trim().length <= maxChars) {
      buffer = (buffer + ' ' + trimmed).trim();
    } else {
      if (buffer) chunks.push(buffer);
      if (trimmed.length > maxChars) {
        // Fallback: split long sentence by comma or words
        const words = trimmed.split(/\s+/);
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxChars) {
            sub = (sub + ' ' + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        buffer = sub;
      } else {
        buffer = trimmed;
      }
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
}

/**
 * High-quality streaming audio TTS fallback for Hindi or English
 */
function playAudioStreamChunks(chunks, langCode, onStart, onEnd) {
  if (!chunks || chunks.length === 0) {
    if (onEnd) onEnd();
    return false;
  }

  let index = 0;
  if (onStart) onStart();

  function playNext() {
    if (index >= chunks.length) {
      activeAudio = null;
      if (onEnd) onEnd();
      return;
    }

    const chunk = chunks[index];
    index++;

    try {
      const encoded = encodeURIComponent(chunk);
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${langCode}&client=tw-ob&q=${encoded}`;
      const audio = new Audio(url);
      activeAudio = audio;

      audio.onended = () => {
        playNext();
      };

      audio.onerror = (e) => {
        console.warn("Audio stream chunk error, falling back to next chunk or native:", e);
        playNext();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.warn("Audio autoplay blocked by browser policy, attempting native speech synthesis:", err);
          // Try native speech for remaining
          fallbackNativeSpeech(chunk, langCode, null, () => playNext());
        });
      }
    } catch (err) {
      console.warn("Failed to initialize audio stream:", err);
      fallbackNativeSpeech(chunk, langCode, null, () => playNext());
    }
  }

  playNext();
  return true;
}

/**
 * Fallback to browser SpeechSynthesis
 */
function fallbackNativeSpeech(text, langCode, onStart, onEnd) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    const targetLang = langCode.startsWith('hi') ? 'hi-IN' : 'en-IN';
    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;
    utterance.lang = targetLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    const matchedVoice = findBestVoice(targetLang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      activeUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      activeUtterance = null;
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    if (onEnd) onEnd();
    return false;
  }
}

/**
 * Main Text-to-Speech function
 * Automatically handles Hindi (hi-IN) and English (en-IN)
 */
export function speakText(text, lang = 'en', onStart = null, onEnd = null) {
  if (!text) {
    if (onEnd) onEnd();
    return false;
  }

  stopSpeaking();

  // Clean markdown asterisks, hashes, links, etc.
  const cleanText = text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/#/g, '')
    .replace(/`/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/💡|👶|⚠️|🌸|💊|📍|📞|🚨/g, '')
    .trim();

  if (!cleanText) {
    if (onEnd) onEnd();
    return false;
  }

  // Detect language: check lang parameter OR if text contains Devanagari Unicode
  const hasDevanagari = /[\u0900-\u097F]/.test(cleanText);
  const isHindi = lang === 'hi' || hasDevanagari;
  const targetLang = isHindi ? 'hi-IN' : 'en-IN';
  const langCode = isHindi ? 'hi' : 'en';

  const bestVoice = findBestVoice(targetLang);

  // If language is Hindi and we DON'T have an explicit native Hindi voice installed on this PC,
  // stream immediately using high-quality Google Hindi TTS audio for crystal-clear natural Hindi!
  if (isHindi && (!bestVoice || !bestVoice.lang.toLowerCase().startsWith('hi'))) {
    const chunks = splitIntoNaturalChunks(cleanText, 160);
    return playAudioStreamChunks(chunks, 'hi', onStart, onEnd);
  }

  // Otherwise, use native SpeechSynthesis
  try {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    activeUtterance = utterance;
    utterance.lang = targetLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      activeUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn("SpeechSynthesis error, falling back to audio stream:", e);
      activeUtterance = null;
      // Immediate fallback to audio stream on error
      const chunks = splitIntoNaturalChunks(cleanText, 160);
      playAudioStreamChunks(chunks, langCode, onStart, onEnd);
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn("SpeechSynthesis execution failed, switching to streaming audio:", err);
    const chunks = splitIntoNaturalChunks(cleanText, 160);
    return playAudioStreamChunks(chunks, langCode, onStart, onEnd);
  }
}
