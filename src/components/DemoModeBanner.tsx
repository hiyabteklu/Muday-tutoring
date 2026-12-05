import React from 'react';

export default function DemoModeBanner() {
  return (
    <div
      role="status"
      className="sticky top-0 z-[60] border-b border-amber-300 bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100 sm:text-sm"
    >
      Preview mode · Sample data only. Sign-in is in testing; bookings, messages and payments are not live.
    </div>
  );
}
