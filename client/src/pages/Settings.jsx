import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Trash2,
  Settings as SettingsIcon,
  Sun,
  Moon,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../hooks/authContext';
import { useTheme } from '../hooks/themeContext';
import { api } from '../services/api';
import { showToast } from '../components/Toast';

const Settings = ({ setChats, setActiveChatId }) => {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Profile forms state
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');

  // Password forms state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Handle profile update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim()) {
      showToast('All profile fields are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await updateProfile(username, email);
      if (res.success) {
        showToast('Profile updated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle password change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('All password fields are required', 'error');
      return;
    }

    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword });
      if (res.success) {
        showToast('Password changed successfully!', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle clear all chat history
  const handleClearHistory = async () => {
    const doubleCheck = window.confirm(
      'Are you sure you want to clear ALL chat history? This action is permanent and cannot be undone.'
    );
    if (!doubleCheck) return;

    setLoading(true);
    try {
      const res = await api.chat.clearHistory();
      if (res.success) {
        setChats([]);
        setActiveChatId(null);
        showToast('All chat history cleared successfully!', 'success');
        navigate('/');
      }
    } catch (err) {
      showToast(err.message || 'Failed to clear chat history', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-mesh p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Settings Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Account Settings
            </h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Customize account details, passwords, preferences, and data privacy.
          </p>
        </div>

        {/* Theme Settings Panel */}
        <section className="glass-panel p-6 rounded-2xl border shadow-sm space-y-4">
          <h3 className="font-bold text-gray-800 dark:text-white text-base">Appearance Preferences</h3>
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-850 rounded-xl border border-gray-100 dark:border-gray-800/80">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Application Theme</span>
              <p className="text-xs text-gray-400 dark:text-gray-500">Toggle between light and dark visual aesthetics.</p>
            </div>
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-750 transition-all text-gray-700 dark:text-gray-300"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Update Profile Form */}
        <section className="glass-panel p-6 rounded-2xl border shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-150 dark:border-gray-800 pb-3">
            <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-gray-800 dark:text-white text-base">Update Profile Info</h3>
          </div>
          
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm transition-all"
              >
                Save Details
              </button>
            </div>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="glass-panel p-6 rounded-2xl border shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-150 dark:border-gray-800 pb-3">
            <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-gray-800 dark:text-white text-base">Change Password</h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold shadow-sm transition-all"
              >
                Update Password
              </button>
            </div>
          </form>
        </section>

        {/* Danger Zone */}
        <section className="glass-panel p-6 rounded-2xl border border-rose-250 dark:border-rose-950/40 shadow-sm space-y-4 bg-rose-50/20 dark:bg-rose-950/5">
          <div className="flex items-center gap-2 border-b border-rose-150 dark:border-rose-950/20 pb-3">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h3 className="font-bold text-rose-600 dark:text-rose-450 text-base">Danger Zone</h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-rose-150 dark:border-rose-950/30">
            <div className="space-y-0.5">
              <span className="text-sm font-bold text-gray-850 dark:text-gray-250">Clear Chat History</span>
              <p className="text-xs text-gray-400 dark:text-gray-550">
                Permanently purge all conversations. This action cannot be reverted.
              </p>
            </div>
            <button
              onClick={handleClearHistory}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-650 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer bg-rose-600"
            >
              <Trash2 className="w-4 h-4" />
              <span>Purge History</span>
            </button>
          </div>
        </section>

      </div>
    </div>
  );
};

export default Settings;
