import type React from 'react';

/**
 * Sticks to the top below the iPhone's status bar, on a solid background, so the back link never scrolls away
 * or slides under the clock and notch. Full width within the page's side padding.
 */
export function TopBar({ children }: { readonly children: React.ReactNode }): React.JSX.Element {
  return <nav className="sticky top-0 z-30 -mx-4 bg-page px-4 pt-[calc(env(safe-area-inset-top)+4px)] pb-1 sm:-mx-6 sm:px-6">{children}</nav>;
}
