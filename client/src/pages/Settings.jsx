import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaUser, FaLock, FaPalette, FaMoon, FaSun } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import authService from '../services/authService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);

    try {
      const response = await authService.updateProfile(profileData);
      updateUser(response.data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoadingPassword(true);

    try {
      await authService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary dark:text-dark-text-primary">
          Settings
        </h1>
      </div>

      {/* Profile Settings */}
      <Card>
        <div className="flex items-center mb-6">
          <FaUser className="text-primary text-xl mr-3" />
          <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary">
            Profile Settings
          </h2>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <Input
            label="Name"
            value={profileData.name}
            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
            placeholder="Your name"
            required
          />

          <Input
            label="Email"
            type="email"
            value={profileData.email}
            onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
            placeholder="your.email@example.com"
            required
          />

          <Button type="submit" variant="primary" loading={loadingProfile}>
            Update Profile
          </Button>
        </form>
      </Card>

      {/* Password Change */}
      <Card>
        <div className="flex items-center mb-6">
          <FaLock className="text-primary text-xl mr-3" />
          <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary">
            Change Password
          </h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, currentPassword: e.target.value })
            }
            placeholder="Enter current password"
            required
          />

          <Input
            label="New Password"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            placeholder="Enter new password"
            required
          />

          <Input
            label="Confirm New Password"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) =>
              setPasswordData({ ...passwordData, confirmPassword: e.target.value })
            }
            placeholder="Confirm new password"
            required
          />

          <Button type="submit" variant="primary" loading={loadingPassword}>
            Change Password
          </Button>
        </form>
      </Card>

      {/* Theme Settings */}
      <Card>
        <div className="flex items-center mb-6">
          <FaPalette className="text-primary text-xl mr-3" />
          <h2 className="text-xl font-semibold text-text-primary dark:text-dark-text-primary">
            Appearance
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary dark:text-dark-text-primary mb-3">
              Theme Preference
            </label>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className={`flex items-center space-x-2 px-4 py-3 rounded-button border-2 transition-colors ${
                  theme === 'light'
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle dark:border-dark-border-subtle bg-bg-card dark:bg-dark-bg-card text-text-primary dark:text-dark-text-primary'
                }`}
              >
                <FaSun className="text-lg" />
                <span>Light Mode</span>
              </button>

              <button
                onClick={toggleTheme}
                className={`flex items-center space-x-2 px-4 py-3 rounded-button border-2 transition-colors ${
                  theme === 'dark'
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle dark:border-dark-border-subtle bg-bg-card dark:bg-dark-bg-card text-text-primary dark:text-dark-text-primary'
                }`}
              >
                <FaMoon className="text-lg" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card>
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-danger mb-2">Danger Zone</h2>
            <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-4">
              Once you logout, you'll need to login again to access your account.
            </p>
          </div>

          <Button variant="danger" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Settings;
