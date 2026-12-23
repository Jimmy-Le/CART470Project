import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { adminLayer, audioFilesOf, uploadAudio } from "./uploadImage.js";
import { soundSrc } from "../islandSounds.js";

// The sound library (every recording in the Drive audio folder), to add
// recordings to an island (SoundHub.jsx), Dec 18. Several can be chosen at
// once, in the order clicked; each can be heard first. "Upload from
// computer" (or dropping files on the window) sends recordings straight from
// the computer; they are added to the library and chosen.
// Replaces AudioGallery.jsx for the islands: one recording at a time, from
// the library only.
export default function SoundPickerModal({ alreadyIds = [], onConfirm, onClose }) {
  const [sounds, setSounds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [dropping, setDropping] = useState(false);
  const [playing, setPlaying] = useState(null);
  const fileInputRef = useRef(null);
  const playerRef = useRef(null);
  const already = useMemo(() => new Set(alreadyIds), [alreadyIds]);

  useEffect(() => {
    async function loadSounds() {
      try {
        const response = await fetch("/api/audio");
        if (!response.ok) throw new Error();
        const data = await response.json();
        setSounds(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        setLoadError("Could not load the sound library.");
      } finally {
        setIsLoading(false);
      }
    }
    loadSounds();
  }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function listen(sound) {
    const player = playerRef.current;
    if (!player) return;
    if (playing === sound.driveFileId) {
      player.pause();
      setPlaying(null);
      return;
    }
    player.src = soundSrc(sound.driveFileId);
    player.play().catch(() => setPlaying(null));
    setPlaying(sound.driveFileId);
  }

  function choose(sound) {
    if (already.has(sound.driveFileId)) return;
    setChosen((list) =>
      list.some((item) => item.driveFileId === sound.driveFileId)
        ? list.filter((item) => item.driveFileId !== sound.driveFileId)
        : [...list, { driveFileId: sound.driveFileId, fileName: sound.name }],
    );
  }

  async function uploadFiles(fileList) {
    const files = audioFilesOf(fileList);
    if (!files.length) return;
    const pending = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      state: "waiting",
      file,
    }));
    setUploads((list) => [...pending, ...list]);
    for (const item of pending) {
      setUploads((list) => list.map((u) => (u.key === item.key ? { ...u, state: "uploading" } : u)));
      try {
        const sound = await uploadAudio(item.file);
        setUploads((list) => list.filter((u) => u.key !== item.key));
        setSounds((list) => [sound, ...list]);
        setChosen((list) => [...list, { driveFileId: sound.driveFileId, fileName: sound.name }]);
      } catch (error) {
        setUploads((list) =>
          list.map((u) => (u.key === item.key ? { ...u, state: "error", message: error.message } : u)),
        );
        if (error.status === 401) break;
      }
    }
  }

  const shown = query.trim()
    ? sounds.filter((sound) => sound.name?.toLowerCase().includes(query.trim().toLowerCase()))
    : sounds;

  return createPortal(
    <div className="adm-panel-backdrop adm-picker-backdrop" onClick={onClose}>
      <div
        className="adm-panel adm-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-sound-picker-title"
        data-dropping={dropping || undefined}
        onClick={(event) => event.stopPropagation()}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          setDropping(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDropping(false);
        }}
        onDrop={(event) => {
          if (!event.dataTransfer.files?.length) return;
          event.preventDefault();
          setDropping(false);
          uploadFiles(event.dataTransfer.files);
        }}
      >
        <div className="adm-panel-head">
          <div>
            <p className="adm-kicker">Sound library</p>
            <h2 id="adm-sound-picker-title">Add recordings</h2>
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
          accept="audio/*"
          multiple
          hidden
          onChange={(event) => {
            uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <audio ref={playerRef} onEnded={() => setPlaying(null)} hidden />

        <div className="adm-picker-bar">
          <label className="adm-picker-search">
            <input
              type="search"
              aria-label="Search the recordings by file name"
              placeholder="Search by file name"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <p className="adm-picker-hint">
            Click the recordings to add, in order; ▶ to listen first. Or drop audio files here.
          </p>
        </div>

        <div className="adm-picker-body">
          {isLoading ? (
            <p className="adm-picker-note">Loading recordings…</p>
          ) : loadError ? (
            <p className="adm-picker-note">{loadError}</p>
          ) : shown.length === 0 && uploads.length === 0 ? (
            <p className="adm-picker-note">
              {query ? "No recording has that name." : "The library is empty. Upload a recording from your computer."}
            </p>
          ) : (
            <ul className="adm-sound-library">
              {uploads.map((upload) => (
                <li key={upload.key} className="adm-sound-option" data-state={upload.state}>
                  <span className="adm-sound-play" aria-hidden="true">♪</span>
                  <span className="adm-sound-option-name">{upload.name}</span>
                  <span className="adm-sound-option-note">
                    {upload.state === "error" ? upload.message : upload.state === "uploading" ? "Uploading…" : "Waiting…"}
                  </span>
                </li>
              ))}
              {shown.map((sound) => {
                const order = chosen.findIndex((item) => item.driveFileId === sound.driveFileId);
                const isAlready = already.has(sound.driveFileId);
                return (
                  <li
                    key={sound.driveFileId}
                    className="adm-sound-option"
                    aria-selected={order >= 0}
                    data-already={isAlready || undefined}
                  >
                    <button
                      type="button"
                      className="adm-sound-play"
                      aria-label={playing === sound.driveFileId ? `Stop ${sound.name}` : `Listen to ${sound.name}`}
                      onClick={() => listen(sound)}
                    >
                      {playing === sound.driveFileId ? "■" : "▶"}
                    </button>
                    <button
                      type="button"
                      className="adm-sound-option-name"
                      disabled={isAlready}
                      onClick={() => choose(sound)}
                    >
                      {order >= 0 && <b className="adm-sound-order">{order + 1}</b>}
                      {sound.name}
                    </button>
                    {isAlready && <span className="adm-sound-option-note">Already on this island</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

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
              ? "Add recordings"
              : `Add ${chosen.length} recording${chosen.length > 1 ? "s" : ""}`}
          </button>
        </div>
      </div>
    </div>,
    adminLayer(),
  );
}
