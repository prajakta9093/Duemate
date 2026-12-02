/**
 * index.js – Listener registry.
 * Import and wire all domain event listeners once at startup.
 */
import { registerActivityListener } from './activityListener.js';
// TODO Phase 4: import registerReminderListener, registerNotificationListener
// TODO Phase 8: import registerGoogleSyncListener

let registered = false;

export function registerListeners() {
  if (registered) return;
  registered = true;

  registerActivityListener();
}
