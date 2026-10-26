"""
MaternAI AI Saheli - Multilingual Maternal Health Assistant
Supports English and Hindi with culturally sensitive maternal health guidance.
Integrates with Google Gemini API when available, with a resilient local medical knowledge base fallback.
"""
import os
from typing import Dict, Any, List

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Fallback knowledge base for offline/instant maternal guidance
KNOWLEDGE_BASE = {
    "diet": {
        "en": {
            "reply": "During pregnancy, proper nourishment supports both your health and your baby's growth! Focus on:\n\n"
                     "1. **Iron-rich foods**: Green leafy vegetables (Palak, Methi), jaggery (Gud), chana, beans, and pomegranate to prevent anemia.\n"
                     "2. **Calcium & Protein**: Milk, curd, paneer, eggs, and dals for baby's bone development.\n"
                     "3. **Hydration**: Drink 8-10 glasses of clean water daily, along with fresh coconut water and buttermilk.\n"
                     "4. **Supplements**: Do not skip your daily Iron Folic Acid (IFA) and Calcium tablets provided by your ASHA worker.",
            "tips": ["Take IFA tablet 2 hours after meals with lemon water (vitamin C boosts iron absorption)", "Avoid tea or coffee immediately after taking iron tablets"],
            "warning": False
        },
        "hi": {
            "reply": "गर्भावस्था में सही पोषण आपके और आपके शिशु के विकास के लिए बहुत आवश्यक है!\n\n"
                     "1. **आयरन युक्त भोजन**: हरी पत्तेदार सब्जियां (पालक, मेथी), गुड़, चना, दालें और अनार खाएं ताकि खून की कमी न हो।\n"
                     "2. **कैल्शियम और प्रोटीन**: दूध, दही, पनीर, अंडे और दालें शिशु की हड्डियों को मजबूत बनाते हैं।\n"
                     "3. **पानी और तरल पदार्थ**: रोजाना 8-10 गिलास साफ पानी, नारियल पानी और छाछ पिएं।\n"
                     "4. **दवाइयां**: अपनी आशा दीदी द्वारा दी गई आयरन (IFA) और कैल्शियम की गोलियां रोजाना समय पर लें।",
            "tips": ["आयरन की गोली नींबू पानी के साथ लें, इससे शरीर में खून जल्दी बनता है", "आयरन की गोली के तुरंत बाद चाय या कॉफी न पिएं"],
            "warning": False
        }
    },
    "kicks": {
        "en": {
            "reply": "Fetal movements are a wonderful sign of your baby's wellbeing! Most mothers begin feeling kicks between 18-24 weeks.\n\n"
                     "• **Daily Kick Counting**: Count kicks once or twice a day when resting on your left side.\n"
                     "• **Normal Count**: You should feel at least **10 distinct movements within 2 hours**.\n"
                     "• **If movements decrease**: Drink a glass of cold water or have a light snack, lie on your left side, and focus for 1 hour.",
            "tips": ["Lying on your left side improves blood flow to the placenta and baby", "Use the MaternAI Kick Counter to track daily movements"],
            "warning": False
        },
        "hi": {
            "reply": "शिशु की हलचल (किक) उसके स्वस्थ होने का बहुत अच्छा संकेत है! 18 से 24 सप्ताह के बीच शिशु की हलचल महसूस होने लगती है।\n\n"
                     "• **रोजाना किक गिनें**: बाईं करवट लेटकर आराम से शिशु की हलचल गिनें।\n"
                     "• **सामान्य संख्या**: **2 घंटे में कम से कम 10 बार हलचल** महसूस होनी चाहिए।\n"
                     "• **यदि हलचल कम लगे**: एक गिलास ठंडा पानी पिएं या हल्का भोजन करें और बाईं करवट लेटकर 1 घंटे ध्यान दें।",
            "tips": ["बाईं करवट सोने से शिशु तक ऑक्सीजन और रक्त का प्रवाह बेहतर होता है", "रोजाना MaternAI किक काउंटर में हलचल दर्ज करें"],
            "warning": False
        }
    },
    "danger": {
        "en": {
            "reply": "⚠️ **IMPORTANT MATERNAL DANGER SIGNS**:\n\n"
                     "If you experience any of the following, do not wait—contact your ASHA worker immediately or press the **SOS button**:\n"
                     "1. **Vaginal bleeding** or sudden watery discharge\n"
                     "2. **Severe headache** with blurred vision or dizziness\n"
                     "3. **High fever** with chills\n"
                     "4. **Severe abdominal or chest pain**\n"
                     "5. **Convulsions or fits**\n"
                     "6. **Sudden decrease or stop in baby's movement**",
            "tips": ["Keep your hospital bag and ANC card ready", "Call 108 Emergency Ambulance service in case of urgent distress"],
            "warning": True
        },
        "hi": {
            "reply": "⚠️ **गर्भावस्था के मुख्य खतरे के लक्षण**:\n\n"
                     "यदि आपको इनमें से कोई भी लक्षण दिखे, तो तुरंत अपनी आशा दीदी से संपर्क करें या **SOS बटन** दबाएं:\n"
                     "1. **योनि से रक्तस्राव (ब्लीडिंग)** या अचानक पानी का बहना\n"
                     "2. **तेज सिरदर्द**, धुंधला दिखाई देना या चक्कर आना\n"
                     "3. **तेज बुखार** या ठंड लगना\n"
                     "4. **पेट में तेज दर्द**\n"
                     "5. **दौरे या बेहोशी आना**\n"
                     "6. **शिशु की हलचल का अचानक कम या बंद हो जाना**",
            "tips": ["अपनी अस्पताल की फाइल और ममता कार्ड हमेशा तैयार रखें", "आपातकाल में तुरंत 108 एम्बुलेंस को कॉल करें"],
            "warning": True
        }
    },
    "schemes": {
        "en": {
            "reply": "Government schemes to support your pregnancy and delivery in India:\n\n"
                     "1. **Janani Suraksha Yojana (JSY)**: Financial incentive (₹1,400 in rural / ₹1,000 in urban areas) for institutional delivery at public health facilities.\n"
                     "2. **Pradhan Mantri Matru Vandana Yojana (PMMVY)**: Cash incentive of ₹5,000 in DBT installments for nutrition support on registration and ANC checkups.\n"
                     "3. **PMSMA**: Free comprehensive health checkup with ultrasound on the 9th of every month at your local PHC/CHC.",
            "tips": ["Ask your ASHA worker to link your Bank Account and Aadhaar to your RCH / MCP Card", "All ANC checkups, vaccines, and deliveries at government hospitals are completely free"],
            "warning": False
        },
        "hi": {
            "reply": "गर्भवती माताओं के लिए सरकारी कल्याणकारी योजनाएं:\n\n"
                     "1. **जननी सुरक्षा योजना (JSY)**: सरकारी अस्पताल में सुरक्षित प्रसव कराने पर ग्रामीण महिलाओं को ₹1,400 और शहरी महिलाओं को ₹1,000 की सहायता।\n"
                     "2. **प्रधानमंत्री मातृ वंदना योजना (PMMVY)**: पोषण सहायता हेतु ₹5,000 की राशि सीधे बैंक खाते में (DBT)।\n"
                     "3. **PMSMA अभियान**: हर महीने की 9 तारीख को सरकारी स्वास्थ्य केंद्र पर मुफ्त अल्ट्रासाउंड और डॉक्टर द्वारा जांच।",
            "tips": ["अपनी आशा दीदी से संपर्क करके अपना आधार और बैंक खाता आरसीएच (RCH) पोर्टल पर दर्ज कराएं", "सरकारी अस्पताल में जांच, दवाइयां और प्रसव पूरी तरह मुफ्त हैं"],
            "warning": False
        }
    }
}

async def ask_ai_saheli(message: str, language: str = "en", gestational_week: int = 20) -> Dict[str, Any]:
    lang = "hi" if language and language.startswith("hi") else "en"
    msg_lower = message.lower()

    # Detect high priority danger keywords
    danger_keywords = ["bleeding", "blood", "खून", "seizure", "convulsion", "दौरा", "faint", "behoshi", "pain in belly", "fluid leak", "पानी छूटना"]
    if any(k in msg_lower for k in danger_keywords):
        return {
            "reply": KNOWLEDGE_BASE["danger"][lang]["reply"],
            "language": lang,
            "tips": KNOWLEDGE_BASE["danger"][lang]["tips"],
            "warning_flag": True
        }

    # If Gemini API key is configured, use Gemini SDK
    if GEMINI_API_KEY:
        try:
            from google import genai
            client = genai.Client(api_key=GEMINI_API_KEY)
            prompt = (
                f"You are MaternAI Saheli, a warm, reassuring, certified maternal health AI companion for pregnant women in India. "
                f"The mother is currently at {gestational_week} weeks of pregnancy. "
                f"Language preference: {'Hindi (हिंदी)' if lang == 'hi' else 'English'}. "
                f"User Question: '{message}'\n\n"
                f"Guidelines:\n"
                f"- Be caring, simple, and culturally aware of Indian dietary traditions (dal, roti, saag, gud, milk, coconut water).\n"
                f"- Include practical health tips and mention ASHA workers where appropriate.\n"
                f"- Never prescribe restricted drugs.\n"
                f"- If any danger signs are detected, strongly advise immediate medical attention or 108 ambulance."
            )
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            if response and response.text:
                return {
                    "reply": response.text,
                    "language": lang,
                    "tips": ["Stay hydrated", "Consult your assigned ASHA worker for your next ANC visit"],
                    "warning_flag": False
                }
        except Exception as e:
            # Fall back gracefully to local knowledge base
            pass

    # Keyword routing to local curated knowledge base
    if any(k in msg_lower for k in ["diet", "food", "eat", "nutrition", "खाना", "आहार", "फल", "सब्जी", "anemia", "iron"]):
        kb_entry = KNOWLEDGE_BASE["diet"][lang]
    elif any(k in msg_lower for k in ["kick", "movement", "baby move", "किक", "हलचल", "हिलना"]):
        kb_entry = KNOWLEDGE_BASE["kicks"][lang]
    elif any(k in msg_lower for k in ["scheme", "money", "jsy", "pmmvy", "government", "सरकारी", "पैसा", "योजना"]):
        kb_entry = KNOWLEDGE_BASE["schemes"][lang]
    else:
        # General compassionate response based on trimester
        if lang == "hi":
            reply = (
                f"नमस्ते! MaternAI सहेली आपकी गर्भावस्था के {gestational_week}वें सप्ताह में आपका स्वागत करती है। "
                f"शिशु का विकास तेजी से हो रहा है। खूब पानी पिएं, पौष्टिक भोजन करें और समय पर आराम करें। "
                f"आप मुझसे आहार, शिशु की हलचल, सामान्य समस्याओं या सरकारी योजनाओं के बारे में कभी भी पूछ सकती हैं!"
            )
            tips = ["रोजाना कम से कम 2 घंटे दोपहर में और 8 घंटे रात में आराम करें", "नियमित रूप से अपनी आशा दीदी से जांच कराते रहें"]
        else:
            reply = (
                f"Hello! MaternAI Saheli welcomes you at week {gestational_week} of your pregnancy journey. "
                f"Your baby is growing beautifully. Remember to stay hydrated, eat small frequent balanced meals, and get plenty of rest. "
                f"Feel free to ask me anything about your diet, baby kicks, morning sickness, or government maternal benefits!"
            )
            tips = ["Rest on your left side for better placental circulation", "Keep track of your upcoming ANC checkups"]

        kb_entry = {
            "reply": reply,
            "tips": tips,
            "warning": False
        }

    return {
        "reply": kb_entry["reply"],
        "language": lang,
        "tips": kb_entry.get("tips", []),
        "warning_flag": kb_entry.get("warning", False)
    }
