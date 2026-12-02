/**
 * queryKeys.js – Shared TanStack Query keys and cross-feature invalidation helpers.
 *
 * Ensures mutations in any feature immediately refresh dependent views
 * (tasks, calendar, dashboard, reminders, notifications, notes, activity).
 */
export const queryKeys = {
  tasks: {
    all: ['tasks'],
    list: (filters = {}) => ['tasks', 'list', filters],
    detail: (id) => ['tasks', 'detail', String(id)],
  },
  calendar: {
    all: ['calendar'],
    range: (start, end) => ['calendar', 'range', start, end],
  },
  dashboard: {
    all: ['dashboard'],
  },
  reminders: {
    all: ['reminders'],
    byTask: (taskId) => ['reminders', 'task', String(taskId)],
  },
  notifications: {
    all: ['notifications'],
  },
  notes: {
    all: ['notes'],
    list: (filters = {}) => ['notes', 'list', filters],
    detail: (id) => ['notes', 'detail', String(id)],
  },
  activity: {
    all: ['activity'],
    byTask: (taskId) => ['activity', 'task', String(taskId)],
  },
};

/**
 * Invalidate every query key affected by a Task mutation or cross-feature change.
 */
export async function invalidateTaskRelatedQueries(queryClient, taskId = null) {
  const invalidations = [
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reminders.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.notes.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.activity.all }),
  ];

  if (taskId) {
    invalidations.push(
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.detail(taskId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.reminders.byTask(taskId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.activity.byTask(taskId) }),
    );
  }

  await Promise.all(invalidations);
}
