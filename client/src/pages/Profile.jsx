/**
 * Profile.jsx – Manage user profile, avatar upload, and password.
 */
import { useRef, useState } from 'react';
import { Camera, KeyRound, Lock, Mail, Save, Trash2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../services/api';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export default function Profile() {
  const { user, updateProfile, uploadAvatar, deleteAvatar, changePassword } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwErrors, setPwErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setNameError('');

    if (name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim() });
      toast.success('Profile updated');
    } catch (err) {
      const { message, fieldErrors } = getApiError(err, 'Failed to update profile');
      setNameError(fieldErrors.name || message);
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, GIF, or WebP image.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Avatar image must be 5 MB or smaller.');
      return;
    }

    setUploadingAvatar(true);
    try {
      await uploadAvatar(file);
      toast.success('Avatar updated');
    } catch (err) {
      const { message } = getApiError(err, 'Failed to upload avatar');
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      await deleteAvatar();
      toast.success('Avatar removed');
    } catch (err) {
      const { message } = getApiError(err, 'Failed to remove avatar');
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!currentPassword) next.currentPassword = 'Current password is required';
    if (newPassword.length < 8) next.newPassword = 'New password must be at least 8 characters';
    if (confirmPassword !== newPassword) next.confirmPassword = 'Passwords do not match';
    setPwErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully');
    } catch (err) {
      const { message, fieldErrors } = getApiError(err, 'Failed to change password');
      setPwErrors(fieldErrors);
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your identity, avatar, and account password.</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          alignItems: 'start',
        }}
      >
        {/* Profile details + Avatar */}
        <Card title="Personal Information" subtitle="How your account appears across DueMate" elevated>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              paddingBottom: '1.25rem',
              marginBottom: '1.25rem',
              borderBottom: '1px solid var(--color-border-subtle)',
              flexWrap: 'wrap',
            }}
          >
            <Avatar name={user?.name} src={user?.avatar} size="xl" />

            <div style={{ flex: 1, minWidth: 180 }}>
              <p style={{ fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
                {user?.name}
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
                JPG, PNG, GIF or WebP up to 5 MB
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleAvatarChange}
                  style={{ display: 'none' }}
                  aria-label="Upload avatar file"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  loading={uploadingAvatar}
                  leftIcon={<Camera size={14} />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Photo
                </Button>
                {user?.avatar && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={uploadingAvatar}
                    leftIcon={<Trash2 size={14} />}
                    onClick={handleRemoveAvatar}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              id="profile-name"
              label="Full Name"
              leftIcon={<User size={16} />}
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={nameError}
              required
            />

            <Input
              id="profile-email"
              label="Email Address"
              leftIcon={<Mail size={16} />}
              value={user?.email || ''}
              disabled
              hint="Email cannot be changed directly."
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
              <Button
                id="profile-save-btn"
                type="submit"
                variant="primary"
                loading={savingProfile}
                leftIcon={<Save size={16} />}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Change Password */}
        <Card title="Security" subtitle="Update your account password">
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              id="profile-current-password"
              type="password"
              label="Current Password"
              autoComplete="current-password"
              leftIcon={<Lock size={16} />}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={pwErrors.currentPassword}
              required
            />

            <Input
              id="profile-new-password"
              type="password"
              label="New Password"
              autoComplete="new-password"
              leftIcon={<KeyRound size={16} />}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={pwErrors.newPassword}
              hint="Minimum 8 characters"
              required
            />

            <Input
              id="profile-confirm-password"
              type="password"
              label="Confirm New Password"
              autoComplete="new-password"
              leftIcon={<KeyRound size={16} />}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={pwErrors.confirmPassword}
              required
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
              <Button
                id="profile-password-save-btn"
                type="submit"
                variant="secondary"
                loading={savingPassword}
                leftIcon={<KeyRound size={16} />}
              >
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
