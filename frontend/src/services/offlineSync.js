/**
 * MaternAI Offline-First & Background Sync Engine
 * Empowers rural ASHA frontline workers to log checkups, maternal vitals,
 * and registrations even without cellular network. Automatically replays
 * and synchronizes with PHC server upon reconnection.
 */

const QUEUE_STORAGE_KEY = 'maternai_offline_queue';

export function isOnline() {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine;
}

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveOfflineQueue(queue) {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.error("Failed to save offline queue:", e);
  }
}

export function enqueueOfflineAction(actionType, payload) {
  const queue = getOfflineQueue();
  const item = {
    id: 'offline_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    actionType,
    payload,
    timestamp: new Date().toISOString()
  };
  queue.push(item);
  saveOfflineQueue(queue);
  window.dispatchEvent(new CustomEvent('maternai:offline_queue_changed', { detail: { count: queue.length } }));
  return item;
}

export function clearOfflineQueue() {
  localStorage.removeItem(QUEUE_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('maternai:offline_queue_changed', { detail: { count: 0 } }));
}

export async function processOfflineQueue(apiHandlers) {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { processed: 0, failed: 0 };

  const remaining = [];
  let processed = 0;
  let failed = 0;

  for (const item of queue) {
    try {
      const handler = apiHandlers[item.actionType];
      if (handler) {
        await handler(item.payload);
        processed++;
      } else {
        remaining.push(item);
      }
    } catch (err) {
      console.error(`Failed to sync offline item ${item.id}:`, err);
      remaining.push(item);
      failed++;
    }
  }

  saveOfflineQueue(remaining);
  window.dispatchEvent(new CustomEvent('maternai:offline_queue_changed', { detail: { count: remaining.length } }));
  return { processed, failed, remaining: remaining.length };
}

export function subscribeNetworkEvents(onStatusChange, onQueueChange) {
  const handleOnline = () => {
    if (onStatusChange) onStatusChange(true);
  };
  const handleOffline = () => {
    if (onStatusChange) onStatusChange(false);
  };
  const handleQueue = (e) => {
    if (onQueueChange) onQueueChange(e.detail?.count || getOfflineQueue().length);
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  window.addEventListener('maternai:offline_queue_changed', handleQueue);

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('maternai:offline_queue_changed', handleQueue);
  };
}
