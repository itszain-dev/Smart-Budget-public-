import React, { useState, useEffect } from 'react';
import { FaBell, FaMoon, FaSun, FaUser, FaSignOutAlt, FaCog, FaCheckCircle, FaChartLine, FaDollarSign, FaBullseye } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notificationService';
import { getInitials, getTimeAgo } from '../../utils/helpers';
import Badge from '../common/Badge';

const Topbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Refresh every 30s
    
    return () => {
      clearInterval(interval);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getAll();
      setNotifications(response.data.slice(0, 5)); // Top 5
      setUnreadCount(response.unreadCount);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.delete(id);
      await fetchNotifications();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Delete all notifications
      await Promise.all(
        notifications.map(notif => notificationService.delete(notif._id))
      );
      await fetchNotifications();
      setShowNotifications(false); // Close the notification tab
    } catch (error) {
      console.error('Failed to delete all notifications:', error);
    }
  };

  const getNotificationIcon = (type, priority) => {
    const iconClass = "text-lg";
    
    switch(type) {
      case 'BUDGET_ALERT':
      case 'BUDGET_EXCEEDED':
        return <FaChartLine className={`${iconClass} text-amber-500`} />;
      case 'GOAL_COMPLETED':
        return <FaBullseye className={`${iconClass} text-green-500`} />;
      case 'TRANSACTION_ADDED':
        return <FaDollarSign className={`${iconClass} text-blue-500`} />;
      default:
        return <FaBell className={`${iconClass} text-blue-500`} />;
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-bg-card dark:bg-dark-bg-card border border-border-subtle dark:border-dark-border-subtle px-6 py-4 rounded-2xl shadow-light-md dark:shadow-dark-md">
      <div className="flex items-center justify-between">
        {/* Left - Welcome Message */}
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h2>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-text-secondary dark:text-dark-text-secondary hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-button transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FaSun className="text-xl" /> : <FaMoon className="text-xl" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-text-secondary dark:text-dark-text-secondary hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-button transition-all hover:scale-110"
              aria-label="Notifications"
            >
              <FaBell className="text-xl" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-danger rounded-full">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 mt-2 w-96 bg-bg-card dark:bg-dark-bg-card rounded-xl shadow-2xl border border-border-subtle dark:border-dark-border-subtle z-20 overflow-hidden">
                  {/* Header */}
                  <div className="bg-gradient-to-r from-primary to-primary-dark p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-white text-lg">
                          Notifications
                        </h3>
                        {unreadCount > 0 && (
                          <p className="text-white/80 text-xs mt-0.5">
                            {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <FaBell className="text-white text-lg" />
                      </div>
                    </div>
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-[28rem] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="w-16 h-16 bg-bg-muted dark:bg-dark-bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                          <FaBell className="text-2xl text-text-secondary dark:text-dark-text-secondary" />
                        </div>
                        <p className="text-text-secondary dark:text-dark-text-secondary font-medium">
                          No notifications
                        </p>
                        <p className="text-text-secondary dark:text-dark-text-secondary text-sm mt-1">
                          You're all caught up!
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border-subtle dark:divide-dark-border-subtle">
                        {notifications.map((notif) => (
                          <div
                            key={notif._id}
                            className={`p-4 hover:bg-bg-muted dark:hover:bg-dark-bg-muted cursor-pointer transition-all duration-200 ${
                              !notif.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                            }`}
                            onClick={() => handleMarkAsRead(notif._id)}
                          >
                            <div className="flex items-start gap-3">
                              {/* Icon */}
                              <div className="flex-shrink-0 w-10 h-10 bg-bg-muted dark:bg-dark-bg-muted rounded-full flex items-center justify-center mt-0.5">
                                {getNotificationIcon(notif.type, notif.priority)}
                              </div>
                              
                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-semibold text-text-primary dark:text-dark-text-primary leading-tight">
                                    {notif.title}
                                  </p>
                                  {!notif.read && (
                                    <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-1.5"></div>
                                  )}
                                </div>
                                
                                {/* Display category name prominently if it's a budget alert */}
                                {notif.meta && notif.meta.categoryName && (
                                  <div className="mt-1.5">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
                                      {notif.meta.categoryName}
                                    </span>
                                  </div>
                                )}
                                
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1.5 line-clamp-2">
                                  {notif.message}
                                </p>
                                
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary font-medium mt-2">
                                  {getTimeAgo(notif.createdAt)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <div className="border-t border-border-subtle dark:border-dark-border-subtle bg-bg-muted/30 dark:bg-dark-bg-muted/30 p-3">
                      <button
                        onClick={handleMarkAllAsRead}
                        className="w-full text-center text-sm font-medium text-primary dark:text-primary-dark hover:underline transition-all"
                      >
                        Mark all as read
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-2 hover:bg-bg-muted dark:hover:bg-dark-bg-muted rounded-button transition-colors"
            >
              <div className="w-8 h-8 bg-primary dark:bg-primary-dark rounded-full flex items-center justify-center text-white font-semibold">
                {getInitials(user?.name)}
              </div>
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-bg-card dark:bg-dark-bg-card rounded-card shadow-light-lg dark:shadow-dark-lg border border-border-subtle dark:border-dark-border-subtle z-20">
                  <div className="p-4 border-b border-border-subtle dark:border-dark-border-subtle">
                    <p className="font-semibold text-text-primary dark:text-dark-text-primary">
                      {user?.name}
                    </p>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                      {user?.email}
                    </p>
                  </div>
                  <div className="py-2">
                    <button
                      onClick={() => {
                        navigate('/settings');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-text-secondary dark:text-dark-text-secondary hover:bg-bg-muted dark:hover:bg-dark-bg-muted transition-colors"
                    >
                      <FaCog />
                      <span>Settings</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-danger hover:bg-bg-muted dark:hover:bg-dark-bg-muted transition-colors"
                    >
                      <FaSignOutAlt />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
