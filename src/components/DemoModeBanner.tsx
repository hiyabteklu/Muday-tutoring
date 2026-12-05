import React from 'react';

export default function DemoModeBanner() {
  return (
    <div role="status" className="flex justify-center px-3 pt-3">
      <div className="ios-banner flex max-w-3xl items-center gap-2.5 rounded-[22px] px-4 py-2 text-center text-xs font-semibold">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-500" aria-hidden="true" />
        <span>Preview mode · Sample data only. Sign-in is in testing; bookings, messages and payments are not live.</span>
      </div>
    </div>
  );
}
