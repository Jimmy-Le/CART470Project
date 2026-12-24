import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import ImagePickerModal from "./ImagePickerModal";
import { rowId } from "./rowId.js";
import { adminLayer, imageFilesOf, uploadImage } from "./uploadImage.js";
import { PHOTO_LANGUAGES, emptyCaption, photoSrc, roman } from "../islandPhotos.js";

// An island's images, opened from the image cell of its row (IslandRow.jsx).
// Dec 18:
// - Photographs: as many as wanted, shown in the island's folio on the map
//   as a pile of prints, in this order (the first on top). Each has a short
//   caption per language. They are added from the image library or uploaded
//   straight from the computer (also by dropping files on the list), moved
//   by dragging or with the arrows, and removed.
// - Decoration: the small drawing beside the story.
// Changes stay on the row, like the other fields, until the row is saved.
// Original: a table of four single images (Island Image, Island SVG,
// Decoration, Main Image), each chosen from the library only; Island Image
// was only the row's thumbnail and Island SVG was never used.
export default function ImageHub({ island, onUpdate, onClose }) {
  const id = rowId(island);
  const photos = island.images ?? [];
  const [picker, setPicker] = useState(null); // "photos" | "decoration" | null
  const [uploads, setUploads] = useState([]);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [fileOver, setFileOver] = useState(false);
  const fileInputRef = useRef(null);
  // The list as last set here, so uploads finishing one after the other each
  // add to the newest list, not to the one they started from.
  const latest = useRef(photos);
  latest.current = photos;

  const title = island.FR?.name || island.EN?.name || island.identifier || "Island";

  function setPhotos(list) {
    latest.current = list;
    onUpdate(id, "images", list);
  }
  function addPhotos(ids) {
    const have = new Set(latest.current.map((photo) => photo.driveFileId));
    const added = ids
      .filter((driveFileId) => !have.has(driveFileId))
      .map((driveFileId) => ({ driveFileId, caption: emptyCaption() }));
    if (added.length) setPhotos([...latest.current, ...added]);
  }
  function move(from, to) {
    if (to < 0 || to >= photos.length || from === to) return;
    const list = [...photos];
    const [photo] = list.splice(from, 1);
    list.splice(to, 0, photo);
    setPhotos(list);
  }
  function remove(index) {
    setPhotos(photos.filter((_, i) => i !== index));
  }
  function setCaption(index, lang, text) {
    setPhotos(
      photos.map((photo, i) =>
        i === index ? { ...photo, caption: { ...emptyCaption(), ...photo.caption, [lang]: text } } : photo,
      ),
    );
  }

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
    setUploads((list) => [...list, ...pending]);
    for (const item of pending) {
      setUploads((list) => list.map((u) => (u.key === item.key ? { ...u, state: "uploading" } : u)));
      try {
        const image = await uploadImage(item.file);
        addPhotos([image.driveFileId]);
        URL.revokeObjectURL(item.preview);
        setUploads((list) => list.filter((u) => u.key !== item.key));
      } catch (error) {
        setUploads((list) =>
          list.map((u) => (u.key === item.key ? { ...u, state: "error", message: error.message } : u)),
        );
        if (error.status === 401) break;
      }
    }
  }

  // Dragging a photograph moves it; dropping image files uploads them.
  function onListDragOver(event) {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      setFileOver(true);
    }
  }
  function onListDrop(event) {
    if (event.dataTransfer.files?.length) {
      event.preventDefault();
      setFileOver(false);
      uploadFiles(event.dataTransfer.files);
    }
  }

  return createPortal(
    <div className="adm-panel-backdrop" onClick={onClose}>
      <div
        className="adm-panel adm-photos"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-photos-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="adm-panel-head">
          <div>
            <p className="adm-kicker">Images</p>
            <h2 id="adm-photos-title">{title}</h2>
          </div>
          <div className="adm-row-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>

        <section className="adm-photos-part">
          <div className="adm-photos-part-head">
            <div>
              <h3>Photographs · {photos.length}</h3>
              <p>
                Shown in the island’s panel as a pile of prints, in this order: the first is on top.
                Drag a photograph to move it.
              </p>
            </div>
            <div className="adm-row-actions">
              <button type="button" className="adm-btn" onClick={() => setPicker("photos")}>
                Add from library
              </button>
              <button type="button" className="adm-btn" onClick={() => fileInputRef.current?.click()}>
                Upload from computer
              </button>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(event) => {
              uploadFiles(event.target.files);
              event.target.value = "";
            }}
          />

          <ol
            className="adm-photo-list"
            data-file-over={fileOver || undefined}
            onDragOver={onListDragOver}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFileOver(false);
            }}
            onDrop={onListDrop}
          >
            {photos.map((photo, index) => (
              <li
                key={photo.driveFileId}
                className="adm-photo"
                draggable
                data-dragging={dragFrom === index || undefined}
                data-drop-before={dragOver === index && dragFrom !== null && dragFrom > index ? true : undefined}
                data-drop-after={dragOver === index && dragFrom !== null && dragFrom < index ? true : undefined}
                onDragStart={(event) => {
                  setDragFrom(index);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                }}
                onDragOver={(event) => {
                  if (dragFrom === null) return;
                  event.preventDefault();
                  setDragOver(index);
                }}
                onDrop={(event) => {
                  if (dragFrom === null) return;
                  event.preventDefault();
                  event.stopPropagation();
                  move(dragFrom, index);
                  setDragFrom(null);
                  setDragOver(null);
                }}
                onDragEnd={() => {
                  setDragFrom(null);
                  setDragOver(null);
                }}
              >
                <div className="adm-photo-image">
                  <img src={photoSrc(photo.driveFileId)} alt="" loading="lazy" draggable={false} />
                  <span className="adm-photo-plate">Pl. {roman(index + 1)}</span>
                  {index === 0 && <span className="adm-photo-first">On top</span>}
                </div>
                <div className="adm-photo-captions">
                  {PHOTO_LANGUAGES.map((lang) => (
                    <label key={lang} className="adm-photo-caption">
                      <b>{lang}</b>
                      <input
                        value={photo.caption?.[lang] ?? ""}
                        placeholder="Caption"
                        onChange={(event) => setCaption(index, lang, event.target.value)}
                      />
                    </label>
                  ))}
                </div>
                <div className="adm-photo-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--small"
                    disabled={index === 0}
                    aria-label="Move earlier"
                    title="Move earlier"
                    onClick={() => move(index, index - 1)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--small"
                    disabled={index === photos.length - 1}
                    aria-label="Move later"
                    title="Move later"
                    onClick={() => move(index, index + 1)}
                  >
                    →
                  </button>
                  <button type="button" className="adm-btn adm-btn--small adm-btn--danger" onClick={() => remove(index)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}

            {uploads.map((upload) => (
              <li key={upload.key} className="adm-photo adm-photo--upload" data-state={upload.state}>
                <div className="adm-photo-image">
                  <img src={upload.preview} alt="" />
                </div>
                <p className="adm-photo-progress">
                  <b>{upload.name}</b>
                  {upload.state === "error" ? upload.message : upload.state === "uploading" ? "Uploading…" : "Waiting…"}
                </p>
                {upload.state === "error" && (
                  <div className="adm-photo-actions">
                    <button
                      type="button"
                      className="adm-btn adm-btn--small"
                      onClick={() => setUploads((list) => list.filter((u) => u.key !== upload.key))}
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </li>
            ))}

            <li className="adm-photo adm-photo--add">
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                <span>+</span>
                Drop image files here, or click to upload from your computer
              </button>
            </li>
          </ol>
        </section>

        <section className="adm-photos-part">
          <div className="adm-photos-part-head">
            <div>
              <h3>Decoration</h3>
              <p>The small drawing beside the story.</p>
            </div>
          </div>
          <div className="adm-decoration">
            <button type="button" className="adm-decoration-image" onClick={() => setPicker("decoration")}>
              {island.decorationImageID ? (
                <img src={photoSrc(island.decorationImageID)} alt="" />
              ) : (
                <span>Choose a drawing</span>
              )}
            </button>
            <div className="adm-row-actions">
              <button type="button" className="adm-btn adm-btn--small" onClick={() => setPicker("decoration")}>
                {island.decorationImageID ? "Change" : "Choose"}
              </button>
              {island.decorationImageID && (
                <button
                  type="button"
                  className="adm-btn adm-btn--small adm-btn--danger"
                  onClick={() => onUpdate(id, "decorationImageID", "")}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </section>

        <p className="adm-photos-foot">Changes are kept on the row: press Save on the row to store them.</p>

        {picker === "photos" && (
          <ImagePickerModal
            multiple
            alreadyIds={photos.map((photo) => photo.driveFileId)}
            onConfirm={(ids) => {
              addPhotos(ids);
              setPicker(null);
            }}
            onClose={() => setPicker(null)}
          />
        )}
        {picker === "decoration" && (
          <ImagePickerModal
            selectedImageId={island.decorationImageID}
            onSelect={(imageId) => {
              onUpdate(id, "decorationImageID", imageId);
              setPicker(null);
            }}
            onClose={() => setPicker(null)}
          />
        )}
      </div>
    </div>,
    adminLayer(),
  );
}
