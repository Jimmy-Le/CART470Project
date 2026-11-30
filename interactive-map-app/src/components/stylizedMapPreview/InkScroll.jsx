import { useLayoutEffect, useRef } from "react";

export default function InkScroll() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const rail = ref.current;
    const page = rail.previousElementSibling;
    const input = rail.querySelector("input");
    let frame = 0;
    let settle;
    let previous = page.scrollTop;
    function paint() {
      frame = 0;
      const max = page.scrollHeight - page.clientHeight;
      rail.hidden = max <= 1;
      input.max = Math.max(0, max);
      input.value = page.scrollTop;
      const progress = max > 0 ? page.scrollTop / max : 0;
      const height = rail.clientHeight;
      const length = Math.min(height, Math.max(44, Math.round(height * page.clientHeight / Math.max(1, page.scrollHeight))));
      rail.style.setProperty("--ink-length", length + "px");
      const travel = height - length;
      rail.style.setProperty("--position", Math.max(0, travel) * progress + "px");
      const delta = page.scrollTop - previous;
      if (delta) {
        rail.style.setProperty("--pull", String(1 + Math.min(12, Math.abs(delta) * .4) / Math.max(1, length)));
        rail.style.setProperty("--anchor", delta > 0 ? "bottom" : "top");
        clearTimeout(settle);
        settle = setTimeout(() => rail.style.setProperty("--pull", "1"), 90);
      }
      previous = page.scrollTop;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function scrub() { page.scrollTop = Number(input.value); }
    const observer = new ResizeObserver(schedule);
    observer.observe(page);
    for (const child of page.children) observer.observe(child);
    const changes = new MutationObserver(() => {
      for (const child of page.children) observer.observe(child);
      schedule();
    });
    changes.observe(page, {childList:true, subtree:true, characterData:true});
    page.classList.add("ink-scroll-page");
    page.addEventListener("scroll", schedule, { passive:true });
    input.addEventListener("input", scrub);
    paint();
    return () => {
      observer.disconnect();
      changes.disconnect();
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      page.classList.remove("ink-scroll-page");
      page.removeEventListener("scroll", schedule);
      input.removeEventListener("input", scrub);
    };
  }, []);
  return <div ref={ref} className="ink-rail"><input type="range" aria-label="Défilement de la fiche" defaultValue="0" /><i aria-hidden="true" /></div>;
}
