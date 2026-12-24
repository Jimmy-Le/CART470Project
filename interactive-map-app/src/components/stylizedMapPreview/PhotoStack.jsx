import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { roman } from "../islandPhotos.js";
import { play } from "../siteSound.js";

// Two archival prints at a time: the current photograph and the next one.
// Pull the next print out from underneath and slide it over the first.

export default function PhotoStack({ photos, labels }) {
  const count = photos.length;
  const many = count > 1;
  const [top, setTop] = useState(0);
  const [turning, setTurning] = useState(false);
  const [viewer, setViewer] = useState(null);
  const current = top % count;
  const nextIndex = (current + 1) % count;
  const visibleIndices = many ? [current, nextIndex] : [current];
  const enlargeRef = useRef(null);

  function next() {
    if (turning) return;
    if (!many) {
      setViewer(current);
      return;
    }
    play("card", { pan: 0.35 });
    setTurning(true);
  }

  function closeViewer(at) {
    setViewer(null);
    // The pile opens at the photograph last looked at.
    if (Number.isInteger(at)) setTop(at);
    enlargeRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="smp-photo-stack" data-many={many || undefined} aria-busy={turning || undefined}>
      <span className="smp-photo-stack-tape" aria-hidden="true">
        <span className="smp-photo-tape smp-photo-tape--left" />
        <span className="smp-photo-tape smp-photo-tape--right" />
      </span>
      {visibleIndices.map((index, depth) => {
        const print = photos[index];
        const isTop = depth === 0;
        const isIncoming = depth === 1 && turning;
        const printCaption = print.caption || (index === 0 ? labels.photo : "");
        return (
          <figure
            key={print.key}
            className="smp-photo-print"
            data-depth={depth}
            data-incoming={isIncoming || undefined}
            onAnimationEnd={isIncoming ? (event) => {
              if (event.target !== event.currentTarget) return;
              setTop(nextIndex);
              setTurning(false);
            } : undefined}
          >
            <button
              type="button"
              className="smp-photo-mount"
              onClick={next}
              aria-disabled={turning || undefined}
              aria-label={
                many
                  ? `${labels.nextPhoto} (${nextIndex + 1} ${labels.of} ${count})`
                  : labels.enlarge
              }
            >
              <img src={print.src} alt={printCaption || labels.photo} />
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
                onClick={() => { if (!turning) setViewer(current); }}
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
