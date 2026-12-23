import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { roman } from "../islandPhotos.js";
import { play } from "../siteSound.js";

// The island's photographs in the folio, as a pile of old prints (Dec 18).
// The top print is taped in, with its plate number and caption; the next two
// show at its edges, a little askew. Clicking the top print lifts it, slides
// it off to the side and tucks it under the pile; the next one then settles
// into place, its tape and caption appearing (islandFolio.css). The corner button
// (or a click on a single print) opens the photograph large, where the
// arrows step through them all.
// Original (IslandFolio.jsx): one taped print, "Pl. I", no enlarging.

const SHOWN_UNDER = 2; // prints peeking out under the top one

export default function PhotoStack({ photos, labels }) {
  const count = photos.length;
  const many = count > 1;
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState(null);
  const [viewer, setViewer] = useState(null);
  const current = top % count;
  const enlargeRef = useRef(null);

  function next() {
    if (!many) {
      setViewer(current);
      return;
    }
    play("card", { pan: 0.35 });
    setLeaving(current);
    setTop((current + 1) % count);
  }

  function closeViewer(at) {
    setViewer(null);
    // The pile opens at the photograph last looked at.
    if (Number.isInteger(at)) setTop(at);
    enlargeRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="smp-photo-stack" data-many={many || undefined}>
      {photos.map((print, index) => {
        const depth = (index - current + count) % count;
        const isTop = depth === 0;
        const isLeaving = index === leaving;
        const printCaption = print.caption || (index === 0 ? labels.photo : "");
        // Every print keeps the same elements whether on top or not, so its
        // picture, tape and caption change gradually instead of being
        // replaced (Dec 18: the next print used to jump to the front).
        return (
          <figure
            key={print.key}
            className="smp-photo-print"
            data-depth={Math.min(depth, SHOWN_UNDER + 1)}
            data-leaving={isLeaving || undefined}
            aria-hidden={!isTop || undefined}
            onAnimationEnd={isLeaving ? () => setLeaving(null) : undefined}
          >
            <span className="smp-photo-tape smp-photo-tape--left" aria-hidden="true" />
            <span className="smp-photo-tape smp-photo-tape--right" aria-hidden="true" />
            <button
              type="button"
              className="smp-photo-mount"
              tabIndex={isTop ? undefined : -1}
              onClick={isTop ? next : undefined}
              aria-label={
                many
                  ? `${labels.nextPhoto} (${((current + 1) % count) + 1} ${labels.of} ${count})`
                  : labels.enlarge
              }
            >
              <img src={print.src} alt={isTop ? printCaption || labels.photo : ""} />
            </button>
            <figcaption>
              <span>Pl. {roman(index + 1)}</span> {printCaption}
              {many && (
                <small>
                  {index + 1} / {count}
                </small>
              )}
            </figcaption>
            {isTop && (
              <button
                ref={enlargeRef}
                type="button"
                className="smp-photo-enlarge"
                onClick={() => setViewer(current)}
                aria-label={labels.enlarge}
                title={labels.enlarge}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" />
                </svg>
              </button>
            )}
          </figure>
        );
      })}

      {viewer !== null &&
        createPortal(
          <PhotoViewer photos={photos} start={viewer} labels={labels} onClose={closeViewer} />,
          document.body,
        )}
    </div>
  );
}

// A photograph seen large, over the map. ←/→ step, Esc closes.
function PhotoViewer({ photos, start, labels, onClose }) {
  const [index, setIndex] = useState(start);
  const count = photos.length;
  const closeRef = useRef(null);
  const photo = photos[index];
  const caption = photo.caption || (index === 0 ? labels.photo : "");

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(index);
      } else if (event.key === "ArrowRight" && count > 1) {
        setIndex((i) => (i + 1) % count);
      } else if (event.key === "ArrowLeft" && count > 1) {
        setIndex((i) => (i - 1 + count) % count);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onClose]);

  return (
    <div
      className="smp-viewer"
      data-photo-viewer=""
      role="dialog"
      aria-modal="true"
      aria-label={`Pl. ${roman(index + 1)} ${caption}`}
      onClick={() => onClose(index)}
    >
      <button ref={closeRef} type="button" className="smp-viewer-close" onClick={() => onClose(index)}>
        {labels.close}
      </button>
      <figure className="smp-viewer-print" onClick={(event) => event.stopPropagation()}>
        <span className="smp-viewer-mount">
          <img key={photo.key} src={photo.src} alt={caption || labels.photo} />
        </span>
        <figcaption>
          <span>Pl. {roman(index + 1)}</span> {caption}
          {count > 1 && (
            <small>
              {index + 1} {labels.of} {count}
            </small>
          )}
        </figcaption>
      </figure>
      {count > 1 && (
        <>
          <button
            type="button"
            className="smp-viewer-step smp-viewer-step--prev"
            aria-label={labels.previous}
            onClick={(event) => {
              event.stopPropagation();
              setIndex((i) => (i - 1 + count) % count);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="smp-viewer-step smp-viewer-step--next"
            aria-label={labels.next}
            onClick={(event) => {
              event.stopPropagation();
              setIndex((i) => (i + 1) % count);
            }}
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}
