// Faded-out drawings leave the render tree (Dec 15, performance).
//
// Hidden map drawings (island woods, landmarks, their names, river names)
// used to stay as visibility:hidden. Invisible, but the browser still laid
// out all of them on every frame of a zoom: at the overview ~5,500 of the
// ~7,000 elements in the camera are hidden this way. Once an element has
// finished fading out it is now set to display:none ("parked"); nothing on
// screen changes, as it was already invisible.
//
// Before a parked element is shown again it is put back with its hidden
// style and the style is computed once, so its fade-in transition starts
// from exactly the same values as before (a display:none element has no
// starting values, and would pop in instead of fading).

// Longer than every fade-out (the longest is visibility 0s linear 300ms).
const PARK_AFTER_MS = 400;

const parked = new WeakSet();
const hiddenAt = new WeakMap();
const timers = new WeakMap();

// Bring parked elements back, still hidden, before they are shown.
export function unpark(elements) {
  const back = elements.filter(element => parked.has(element));
  if (!back.length) return;
  for (const element of back) {
    parked.delete(element);
    element.style.removeProperty('display');
  }
  // One style computation: their hidden styles become the transitions' start.
  for (const element of back) {
    getComputedStyle(element).visibility;
    for (const child of element.querySelectorAll('*')) getComputedStyle(child).visibility;
  }
}

// Note that an element starts fading out now.
export function noteHidden(element) {
  hiddenAt.set(element, performance.now());
}

// Park, once their fade-out is over, the layer's [data-reveal] elements that
// are not visible. Elements hidden from the start are parked at the next run.
export function parkHiddenLater(layer) {
  if (!layer) return;
  clearTimeout(timers.get(layer));
  timers.set(layer, setTimeout(function park() {
    if (!layer.isConnected) return;
    const now = performance.now();
    let waiting = false;
    for (const element of layer.querySelectorAll('[data-reveal]')) {
      if (parked.has(element) || element.getAttribute('data-visible') === 'true') continue;
      if (now - (hiddenAt.get(element) ?? -Infinity) < PARK_AFTER_MS) { waiting = true; continue; }
      parked.add(element);
      element.style.setProperty('display', 'none');
    }
    if (waiting) timers.set(layer, setTimeout(park, PARK_AFTER_MS));
  }, PARK_AFTER_MS + 50));
}
