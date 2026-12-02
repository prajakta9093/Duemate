/**
 * Settings.jsx – Theme, notification preferences, default reminder offset, timezone, and integrations.
 */
import { useState } from 'react';
import { Bell, Calendar, Globe, Mail, Moon, Save, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getApiError } from '../services/api';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

function getTimezoneOptions(currentTz) {
  const set = new Set(COMMON_TIMEZONES);
  try {
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTz) set.add(browserTz);
  } catch {
    // ignore
  }
  if (currentTz) set.add(currentTz);
  return Array.from(set);
}

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  const [emailNotifications, setEmailNotifications] = useState(
    user?.preferences?.emailNotifications ?? true,
  );
  const [browserNotifications, setBrowserNotifications] = useState(
    user?.preferences?.browserNotifications ?? true,
  );
  const [timezone, setTimezone] = useState(user?.preferences?.timezone || 'UTC');
  const [defaultReminderOffsetDays, setDefaultReminderOffsetDays] = useState(
    user?.preferences?.defaultReminderOffsetDays ?? 4,
  );
  const [saving, setSaving] = useState(false);
  const [permissionState, setPermissionState] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
  );

  const handleRequestBrowserPermission = async () => {
    if (typeof Notification === 'undefined') {
      toast.error('Browser notifications are not supported in this browser.');
      return;
    }
    const result = await Notification.requestPermission();
    setPermissionState(result);
    if (result === 'granted') {
      toast.success('Browser notifications enabled');
    } else if (result === 'denied') {
      toast.error('Browser notification permission was denied.');
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    const offset = Number(defaultReminderOffsetDays);
    if (Number.isNaN(offset) || offset < 0 || offset > 90) {
      toast.error('Default reminder offset must be between 0 and 90 days.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        theme,
        preferences: {
          emailNotifications,
          browserNotifications,
          timezone,
          defaultReminderOffsetDays: offset,
        },
      });
      toast.success('Preferences saved');
    } catch (err) {
      const { message } = getApiError(err, 'Failed to save preferences');
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const timezones = getTimezoneOptions(timezone);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">
          Customize your appearance, smart reminder defaults, notifications, and integrations.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 820 }}>
        {/* Appearance */}
        <Card title="Appearance" subtitle="Saved automatically to your account">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {[
              { id: 'light', label: 'Light Mode', desc: 'Clean bright workspace', icon: <Sun size={18} /> },
              { id: 'dark', label: 'Dark Mode', desc: 'Easy on the eyes', icon: <Moon size={18} /> },
            ].map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  id={`settings-theme-${opt.id}`}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.875rem',
                    padding: '1rem',
                    borderRadius: 'var(--radius-lg)',
                    border: `2px solid ${active ? 'var(--color-brand-500)' : 'var(--color-border)'}`,
                    background: active ? 'rgba(99, 102, 241, 0.08)' : 'var(--color-bg-elevated)',
                    color: 'var(--color-text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--radius-md)',
                      background: active ? 'var(--color-brand-500)' : 'var(--color-bg-surface)',
                      color: active ? '#fff' : 'var(--color-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {opt.icon}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{opt.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{opt.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Notifications & Smart Reminder Defaults */}
        <Card title="Reminders & Notifications" subtitle="Control how and when DueMate notifies you">
          <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            {/* Email toggle */}
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.875rem 1rem',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--color-bg-elevated)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Mail size={18} style={{ color: 'var(--color-brand-500)' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                    Email Notifications
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    Receive email alerts for due reminders and overdue tasks
                  </div>
                </div>
              </div>
              <input
                id="settings-email-notifications"
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--color-brand-500)', cursor: 'pointer' }}
              />
            </label>

            {/* Browser toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.875rem 1rem',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--color-bg-elevated)',
                flexWrap: 'wrap',
              }}
            >
              <label
                htmlFor="settings-browser-notifications"
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', flex: 1 }}
              >
                <Bell size={18} style={{ color: 'var(--color-brand-500)' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                    Browser Notifications
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    Show desktop alerts when reminders are due (permission: {permissionState})
                  </div>
                </div>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {permissionState === 'default' && (
                  <Button type="button" size="sm" variant="secondary" onClick={handleRequestBrowserPermission}>
                    Allow in Browser
                  </Button>
                )}
                <input
                  id="settings-browser-notifications"
                  type="checkbox"
                  checked={browserNotifications}
                  onChange={(e) => setBrowserNotifications(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: 'var(--color-brand-500)', cursor: 'pointer' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <Input
                id="settings-reminder-offset"
                type="number"
                min={0}
                max={90}
                label="Default Reminder Offset (days before deadline)"
                value={defaultReminderOffsetDays}
                onChange={(e) => setDefaultReminderOffsetDays(e.target.value)}
                hint="Default is 4 days before a task deadline."
              />

              <Input
                id="settings-timezone"
                as="select"
                label="Timezone"
                leftIcon={<Globe size={16} />}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Input>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                id="settings-save-btn"
                type="submit"
                variant="primary"
                loading={saving}
                leftIcon={<Save size={16} />}
              >
                Save Preferences
              </Button>
            </div>
          </form>
        </Card>

        {/* Google Calendar Sync placeholder (Phase 8) */}
        <Card
          title="Google Calendar Sync"
          subtitle="Two-way sync between DueMate and Google Calendar"
          actions={<Badge variant="brand">Phase 8</Badge>}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Calendar size={20} style={{ color: 'var(--color-brand-500)' }} />
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                Google OAuth integration and bidirectional task/event synchronization arrive in Phase 8.
              </p>
            </div>
            <Button type="button" variant="secondary" disabled>
              Connect Google Calendar
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
