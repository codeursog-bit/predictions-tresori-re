
// components/ui/Toaster.tsx - TOAST NOTIFICATIONS
// ============================================================================

'use client';

import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1E293B',
          border: '1px solid #334155',
          color: '#F1F5F9',
        },
        className: 'sonner-toast',
      }}
      richColors
    />
  );
}