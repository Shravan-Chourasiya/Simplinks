'use client';

import { X } from 'lucide-react';
import { ToastBar, Toaster, toast } from 'react-hot-toast';

export default function ToastNotifications() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--surface-color)',
          color: 'var(--foreground-color)',
          border: '1px solid var(--border-color)',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: 'var(--brand-color)',
            secondary: 'var(--surface-color)',
          },
        },
        error: {
          duration: 5000,
          iconTheme: {
            primary: 'var(--accent-color)',
            secondary: 'var(--surface-color)',
          },
        },
      }}
    >
      {(toastItem) => (
        <ToastBar toast={toastItem}>
          {({ icon, message }) => (
            <>
              {icon}
              <div className="flex-1">{message}</div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => toast.dismiss(toastItem.id)}
                className="ml-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded text-secondary-600 transition-colors hover:text-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-gray-300 dark:hover:text-accent-400"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </>
          )}
        </ToastBar>
      )}
    </Toaster>
  );
}
