import React from 'react';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col justify-center bg-[var(--bg-primary)] px-4 py-8 pt-safe pb-safe text-[var(--text-primary)]">
      <div className="mx-auto w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
