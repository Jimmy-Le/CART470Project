import { useLayoutEffect } from 'react';

// Marks #root with a class (and, given one, a data-page value) while a page
// is shown, for the page styles: `#root.has-atlas-shell ...`,
// `#root[data-page=admin] ...`. They were `#root:has(.atlas-shell) ...` and
// `#root:has([data-page=admin]) ...`: with those, adding or removing any
// element anywhere on the page made the browser restyle the whole page
// (all ~8700 elements of the map), which slowed every animation that adds
// elements, such as the compass search.
export function useRootMark(className, page) {
  useLayoutEffect(() => {
    const root = document.getElementById('root');
    if (!root || !className) return undefined;
    root.classList.add(className);
    if (page) root.dataset.page = page;
    return () => {
      root.classList.remove(className);
      if (page && root.dataset.page === page) delete root.dataset.page;
    };
  }, [className, page]);
}
