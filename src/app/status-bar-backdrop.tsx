import type React from 'react';

/**
 * The installed app draws under a see-through status bar (black-translucent). This solid strip, exactly the
 * status bar's height, keeps scrolled content from showing behind the clock. Zero height in a normal browser tab.
 */
export function StatusBarBackdrop(): React.JSX.Element {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[env(safe-area-inset-top)] bg-page" />;
}
