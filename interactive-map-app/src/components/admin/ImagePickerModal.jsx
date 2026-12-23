import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { adminLayer, imageFilesOf, uploadImage } from "./uploadImage.js";

// The image library (every image in the Drive folder), to choose from.
// Dec 18:
// - "Upload from computer" (or dropping files on the window) sends images
//   straight from the computer; they are added to the library and chosen.
// - multiple: several images can be chosen at once (the photographs), in
//   the order clicked; the numbers on them show that order. Images already
//   on the island (alreadyIds) are marked and cannot be chosen twice.
// - a search box filters by file name; images load as they scroll into view.
// - set in the admin page's style (admin.css).
// Original: one image at a time, from the library only.
export default function ImagePickerModal({
  multiple = false,
  selectedImageId,
  alreadyIds = [],
  onSelect,
  onConfirm,
  onClose,
}) {
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [dropping, setDropping] = useState(false);
  const fileInputRef = useRef(null);
  const already = useMemo(() => new Set(alreadyIds), [alreadyIds]);

  useEffect(() => {
    async function loadImages() {
      try {
        const response = await fetch("/api/images");
        if (!response.ok) throw new Error();
        const data = await response.json();
        setImages(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        setLoadError("Could not load the image library.");
      } finally {
        setIsLoading(false);
      }
    }
    loadImages();
  }, []);

  // Esc closes.
  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function choose(image) {
    if (!multiple) {
      onSelect(image.driveFileId);
      return;
    }
    if (already.has(image.driveFileId)) return;
    setChosen((list) =>
      list.includes(image.driveFileId)
        ? list.filter((id) => id !== image.driveFileId)
        : [...list, image.driveFileId],
    );
  }

  // One at a time, in the order picked; each shows its own progress.
  async function uploadFiles(fileList) {
    const files = imageFilesOf(fileList);
    if (!files.length) return;
    const pending = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      preview: URL.createObjectURL(file),
      state: "waiting",
      file,
    }));
    setUploads((list) => [...pending, ...list]);

    const done = [];
    for (const item of pending) {
      setUploads((list) => list.map((u) => (u.key === item.key ? { ...u, state: "uploading" } : u)));
      try {
        const image = await uploadImage(item.file);
        done.push(image);
        URL.revokeObjectURL(item.preview);
        setUploads((list) => list.filter((u) => u.key !== item.key));
        setImages((list) => [image, ...list]);
        if (multiple) setChosen((list) => [...list, image.driveFileId]);
      } catch (error) {
        setUploads((list) =>
          list.map((u) => (u.key === item.key ? { ...u, state: "error", message: error.message } : u)),
        );
        if (error.status === 401) break;
      }
    }
    // One image chosen from the computer is the choice.
    if (!multiple && done.length === 1 && pending.length === 1) onSelect(done[0].driveFileId);
  }

  const shown = query.trim()
    ? images.filter((image) => image.name?.toLowerCase().includes(query.trim().toLowerCase()))
    : images;

  function onDragOver(event) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDropping(true);
  }
  function onDrop(event) {
    if (!event.dataTransfer.files?.length) return;
    event.preventDefault();
    setDropping(false);
    uploadFiles(event.dataTransfer.files);
  }

  return createPortal(
    <div className="adm-panel-backdrop adm-picker-backdrop" onClick={onClose}>
      <div
        className="adm-panel adm-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-picker-title"
        data-dropping={dropping || undefined}
        onClick={(event) => event.stopPropagation()}
        onDragOver={onDragOver}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDropping(false);
        }}
        onDrop={onDrop}
      >
        <div className="adm-panel-head">
          <div>
            <p className="adm-kicker">Image library</p>
            <h2 id="adm-picker-title">{multiple ? "Add photographs" : "Choose an image"}</h2>
          </div>
          <div className="adm-row-actions">
            <button type="button" className="adm-btn" onClick={() => fileInputRef.current?.click()}>
              Upload from computer
            </button>
            <button type="button" className="adm-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          hidden
          onChange={(event) => {
            uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <div className="adm-picker-bar">
          <label className="adm-picker-search">
            <input
              type="search"
              aria-label="Search the images by file name"
              placeholder="Search by file name"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <p className="adm-picker-hint">
            {multiple
              ? "Click the photographs to add, in order. Or drop image files here."
              : "Click an image to use it. Or drop an image file here."}
          </p>
        </div>

        <div className="adm-picker-body">
          {isLoading ? (
            <p className="adm-picker-note">Loading images…</p>
          ) : loadError ? (
            <p className="adm-picker-note">{loadError}</p>
          ) : shown.length === 0 && uploads.length === 0 ? (
            <p className="adm-picker-note">
              {query ? "No image has that name." : "The library is empty. Upload an image from your computer."}
            </p>
          ) : (
            <ul className="adm-picker-grid">
              {uploads.map((upload) => (
                <li key={upload.key}>
                  <div className="adm-picker-tile" data-state={upload.state}>
                    <img src={upload.preview} alt="" />
                    <span className="adm-picker-name">{upload.name}</span>
                    <span className="adm-picker-progress">
                      {upload.state === "error" ? upload.message : upload.state === "uploading" ? "Uploading…" : "Waiting…"}
                    </span>
                  </div>
                </li>
              ))}
              {shown.map((image) => {
                const order = chosen.indexOf(image.driveFileId);
                const isAlready = multiple && already.has(image.driveFileId);
                const isSelected = multiple ? order >= 0 : image.driveFileId === selectedImageId;
                return (
                  <li key={image.driveFileId}>
                    <button
                      type="button"
                      className="adm-picker-tile"
                      aria-pressed={isSelected}
                      disabled={isAlready}
                      title={isAlready ? "Already one of this island's photographs" : image.name}
                      onClick={() => choose(image)}
                    >
                      <img src={`/api/images/${image.driveFileId}`} alt="" loading="lazy" decoding="async" />
                      <span className="adm-picker-name">{image.name}</span>
                      {multiple && order >= 0 && <span className="adm-picker-order">{order + 1}</span>}
                      {isAlready && <span className="adm-picker-flag">Added</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {multiple && (
          <div className="adm-panel-foot">
            <button type="button" className="adm-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={chosen.length === 0}
              onClick={() => onConfirm(chosen)}
            >
              {chosen.length === 0
                ? "Add photographs"
                : `Add ${chosen.length} photograph${chosen.length > 1 ? "s" : ""}`}
            </button>
          </div>
        )}
      </div>
    </div>,
    adminLayer(),
  );
}
