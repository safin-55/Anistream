import { useEffect } from 'react';

// Asks before a link, reload or closed tab throws work away.
// The browser's Back button cannot be stopped this way.
export function useLeaveWarning(active: boolean, message: string) {
  useEffect(() => {
    if (!active) {
      return;
    }

    const unload = (event: BeforeUnloadEvent) =>
      event.preventDefault();

    const click = (event: MouseEvent) => {
      const link =
        event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>('a[href]');

      if (
        !link ||
        link.target === '_blank' ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (!confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('beforeunload', unload);
    // Capture runs before the Next.js link handles the click.
    window.addEventListener('click', click, true);

    return () => {
      window.removeEventListener('beforeunload', unload);
      window.removeEventListener('click', click, true);
    };
  }, [active, message]);
}
