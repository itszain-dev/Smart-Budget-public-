import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaExchangeAlt, 
  FaFolder, 
  FaBullseye, 
  FaChartLine,
  FaFileDownload,
  FaCog,
  FaWallet,
  FaBars,
  FaTimes,
  FaCalculator
} from 'react-icons/fa';
import { clsx } from 'clsx';
import { preloadRoute } from '../../utils/routePreloader';
import dataPrefetcher from '../../utils/dataPrefetch';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { path: '/', icon: FaTachometerAlt, label: 'Dashboard' },
    { path: '/transactions', icon: FaExchangeAlt, label: 'Transactions' },
    { path: '/budgets', icon: FaWallet, label: 'Budgets' },
    { path: '/goals', icon: FaBullseye, label: 'Goals' },
    { path: '/categories', icon: FaFolder, label: 'Categories' },
    { path: '/analytics', icon: FaChartLine, label: 'Analytics' },
    { path: '/reports', icon: FaFileDownload, label: 'Reports' },
    { path: '/settings', icon: FaCog, label: 'Settings' }
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-border-subtle dark:border-dark-border-subtle transition-all duration-300">
        <div className="flex items-center space-x-3 h-10">
          <div className="flex items-center justify-center w-10 h-10 bg-primary dark:bg-primary-dark rounded-lg flex-shrink-0">
            <FaCalculator className="text-white w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-lg font-bold text-text-primary dark:text-dark-text-primary whitespace-nowrap">
                Smart Budget
              </h1>
              <p className="text-xs text-text-secondary dark:text-dark-text-secondary whitespace-nowrap">
                Finance Manager
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-3 relative">
          {menuItems.map((item, index) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                onMouseEnter={() => {
                  preloadRoute(item.path);
                  dataPrefetcher.prefetchRoute(item.path);
                }}
                onTouchStart={() => {
                  preloadRoute(item.path);
                  dataPrefetcher.prefetchRoute(item.path);
                }}
                className={({ isActive }) =>
                  clsx(
                    'group relative flex items-center rounded-lg transition-all duration-300 py-3 min-h-[48px]',
                    isCollapsed ? 'px-4 justify-center' : 'px-4',
                    isActive
                      ? 'bg-gradient-to-r from-primary/90 to-primary dark:from-primary-dark/90 dark:to-primary-dark text-white shadow-light-md dark:shadow-dark-md'
                      : 'text-text-secondary dark:text-dark-text-secondary hover:bg-bg-muted dark:hover:bg-dark-bg-muted hover:text-text-primary dark:hover:text-dark-text-primary'
                  )
                }
                onClick={() => setIsMobileOpen(false)}
              >
                <div className="flex items-center w-full">
                  <div className="flex items-center justify-center w-5 h-5 flex-shrink-0">
                    <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                  </div>
                  {!isCollapsed && (
                    <span className="font-medium whitespace-nowrap overflow-hidden ml-3">
                      {item.label}
                    </span>
                  )}
                </div>
                {/* Active Indicator */}
                {!isCollapsed && (
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      clsx(
                        'absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white dark:bg-white rounded-r-full transition-all duration-300',
                        isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-y-50'
                      )
                    }
                  />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Collapse Toggle (Desktop Only) */}
      {!isMobileOpen && (
        <div className="p-4 border-t border-border-subtle dark:border-dark-border-subtle hidden lg:block transition-all duration-300">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center justify-center px-4 py-3 rounded-button transition-all duration-300 text-text-secondary dark:text-dark-text-secondary hover:bg-bg-muted dark:hover:bg-dark-bg-muted"
          >
            <div className="flex items-center justify-center w-5 h-5">
              {isCollapsed ? <FaBars className="w-5 h-5" /> : <FaTimes className="w-5 h-5" />}
            </div>
          </button>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col h-full bg-bg-card dark:bg-dark-bg-card border border-border-subtle dark:border-dark-border-subtle transition-all duration-300 rounded-2xl shadow-light-md dark:shadow-dark-md',
          isCollapsed ? 'w-20' : 'w-64'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-primary dark:bg-primary-dark text-white rounded-full shadow-light-lg dark:shadow-dark-lg"
      >
        {isMobileOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
      </button>

      {/* Mobile Sidebar */}
      {isMobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsMobileOpen(false)}
          />

          {/* Sidebar */}
          <aside className="lg:hidden fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-bg-card dark:bg-dark-bg-card border-r border-border-subtle dark:border-dark-border-subtle transform transition-transform">
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;
