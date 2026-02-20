import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileNav from './MobileNav';
import IdlePreloader from '../common/IdlePreloader';
import { predictivePreload } from '../../utils/routePreloader';
import dataPrefetcher from '../../utils/dataPrefetch';

const AppShell = () => {
  const location = useLocation();

  // Predictively preload routes and data based on current location
  useEffect(() => {
    // Small delay to avoid interfering with current page load
    const timer = setTimeout(() => {
      predictivePreload(location.pathname);
      dataPrefetcher.prefetchLikelyNext(location.pathname);
    }, 1000);

    return () => clearTimeout(timer);
  }, [location.pathname]);
  return (
    <div className="flex h-screen bg-bg-page dark:bg-dark-bg-page overflow-hidden p-3 gap-3">
      {/* Idle Route Preloader */}
      <IdlePreloader />
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden gap-3">
        {/* Topbar */}
        <Topbar />

        {/* Page Content - Mobile optimized padding */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 lg:pb-6 bg-bg-card dark:bg-dark-bg-card rounded-2xl border border-border-subtle dark:border-dark-border-subtle shadow-light-md dark:shadow-dark-md">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileNav />
      </div>
    </div>
  );
};

export default AppShell;
