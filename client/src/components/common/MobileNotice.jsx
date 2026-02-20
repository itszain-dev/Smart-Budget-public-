import React from 'react';

export default function MobileNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-pink-50 dark:from-slate-900 dark:via-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-md text-center glass-card p-8 rounded-2xl shadow-xl">
        <h1 className="text-3xl font-semibold gradient-text mb-4">Smart Budget</h1>
        <p className="text-gray-700 dark:text-gray-200 text-lg">This app is optimized for desktop screens. Please open it on a larger device for the best experience.</p>
      </div>
    </div>
  );
}
