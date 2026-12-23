'use client';
import React, { memo } from 'react';

function AppLoader({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={
        fullScreen
          ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50/90 backdrop-blur-sm'
          : 'flex min-h-[60vh] w-full flex-col items-center justify-center py-16 px-4'
      }
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        {/* Outer soft ring */}
        <span className="absolute inset-0 rounded-full border-[3px] border-slate-200" />
        {/* Primary spinning arc */}
        <span
          className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-slate-900 border-r-amber-500 animate-spin"
          style={{ animationDuration: '0.75s' }}
        />
        {/* Inner brand pulse dot */}
        <span className="h-3 w-3 rounded-full bg-amber-500 animate-pulse" />
      </div>

      <p className="mt-4 text-sm font-semibold tracking-tight text-slate-700 m-0">{label}</p>
      <div className="mt-2 h-1 w-24 overflow-hidden rounded-full bg-slate-200">
        <div className="ui-loader-bar h-full w-1/2 rounded-full bg-gradient-to-r from-amber-400 to-slate-900" />
      </div>
    </div>
  );
}

export default memo(AppLoader);
