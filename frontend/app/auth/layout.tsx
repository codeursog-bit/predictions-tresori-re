import React from 'react';

// Ce layout s'applique à /auth/login, /auth/register, etc.
// Il ne doit pas inclure AppShell ou ProtectedRoute.

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Les styles de fond sont déjà dans body (bg-brand-bg).
  return (
    <div className="flex items-center justify-center min-h-screen">
      {children}
    </div>
  );
}