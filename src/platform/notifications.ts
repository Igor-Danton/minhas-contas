import type { Bill } from '../domain/types';

/**
 * Due-date reminders. In the web version (V1) there are no scheduled local notifications
 * without a server, so reminders are: warnings when the app opens + calendar export (.ics).
 * A future Android build with Capacitor can replace this module with
 * @capacitor/local-notifications without touching the screens.
 */
export interface ReminderScheduler {
  readonly kind: 'calendar-file' | 'native';
  schedule(bills: readonly Bill[]): Promise<void>;
}

export const webReminders: ReminderScheduler = {
  kind: 'calendar-file',
  async schedule() {
    // Nothing to schedule: the Lembretes screen exports the .ics file on request.
  },
};
