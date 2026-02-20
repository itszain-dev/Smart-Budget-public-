import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaExchangeAlt, 
  FaWallet, 
  FaBullseye, 
  FaCog
} from 'react-icons/fa';
import { clsx } from 'clsx';
import dataPrefetcher from '../../utils/dataPrefetch';

const MobileNav = () => {
  const navItems = [
    { path: '/', icon: FaTachometerAlt, label: 'Home' },
    { path: '/transactions', icon: FaExchangeAlt, label: 'Transactions' },
    { path: '/budgets', icon: FaWallet, label: 'Budgets' },
    { path: '/goals', icon: FaBullseye, label: 'Goals' },
    { path: '/settings', icon: FaCog, label: 'Settings' }
  ];

  return (
    <nav 
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-bg-card dark:bg-dark-bg-card border-t border-border-subtle dark:border-dark-border-subtle shadow-light-lg dark:shadow-dark-lg"
      role="navigation"
      aria-label="Mobile navigation"
    >
      <div className="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onTouchStart={() => dataPrefetcher.prefetchRoute(item.path)}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center justify-center flex-1 py-2 px-3 rounded-lg transition-all duration-200 min-w-0',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-primary-dark',
                isActive
                  ? 'bg-gradient-to-t from-primary/10 to-transparent text-primary dark:text-primary-dark'
                  : 'text-text-secondary dark:text-dark-text-secondary active:bg-bg-muted dark:active:bg-dark-bg-muted'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon 
                  className={clsx(
                    'text-xl mb-1 transition-transform',
                    isActive && 'scale-110'
                  )} 
                />
                <span className={clsx(
                  'text-xs font-medium truncate w-full text-center',
                  isActive && 'font-semibold'
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-primary to-primary-dark dark:from-primary-dark dark:to-primary rounded-b-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default MobileNav;
