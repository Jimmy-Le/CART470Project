import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import SoundPickerModal from "./SoundPickerModal";
import { rowId } from "./rowId.js";
import { adminLayer, audioFilesOf, uploadAudio } from "./uploadImage.js";
import { SOUND_LANGUAGES, newSound, soundSrc } from "../islandSounds.js";

// An island's recordings, opened from the sound cell of its row
// (IslandRow.jsx), Dec 18. They are mixed together in the folio's "Sounds of
// the island" card: "ambience" recordings loop quietly the whole time, "now
// and then" ones are heard at random moments. Each has a name per language
// (the label on its tag), a starting volume, and can be heard here.
// Added from the sound library or uploaded straight from the computer (also
// by dropping files on the list), moved by dragging or with the arrows.
// Changes stay on the row until the row is saved.
// Original: AudioCell.jsx, one recording per island, chosen from the library.
export default function SoundHub({ island, onUpdate, onClose }) {
  const id = rowId(island);
  const sounds = island.sounds ?? [];
  const [picker, setPicker] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [playing, setPlaying] = useState(null);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [fileOver, setFileOver] = useState(false);
  const fileInputRef = useRef(null);
  const playerRef = useRef(null);
  const latest = useRef(sounds);
  latest.current = sounds;

  const title = island.FR?.name || island.EN?.name || island.identifier || "Island";

  function setSounds(list) {
    latest.current = list;
    onUpdate(id, "sounds", list);
  }
  function addSounds(items) {
    const have = new Set(latest.current.map((sound) => sound.driveFileId));
    const added = items
      .filter((item) => !have.has(item.driveFileId))
      .map((item) => newSound(item.driveFileId, item.fileName));
    if (added.length) setSounds([...latest.current, ...added]);
  }
  function change(index, patch) {
    setSounds(sounds.map((sound, i) => (i === index ? { ...sound, ...patch } : sound)));
  }
  function setName(index, lang, text) {
    change(index, { name: { ...sounds[index].name, [lang]: text } });
  }
  function move(from, to) {
    if (to < 0 || to >= sounds.length || from === to) return;
    const list = [...sounds];
    const [sound] = list.splice(from, 1);
    list.splice(to, 0, sound);
    setSounds(list);
  }
  function remove(index) {
    if (playing === sounds[index].driveFileId) stop();
    setSounds(sounds.filter((_, i) => i !== index));
  }

  function listen(sound) {
    const player = playerRef.current;
    if (!player) return;
    if (playing === sound.driveFileId) {
      stop();
      return;
    }
    player.src = soundSrc(sound.driveFileId);
    player.volume = sound.volume;
    player.play().catch(() => setPlaying(null));
    setPlaying(sound.driveFileId);
  }
  function stop() {
    playerRef.current?.pause();
    setPlaying(null);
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
    setUploads((list) => [...list, ...pending]);
    for (const item of pending) {
      setUploads((list) => list.map((u) => (u.key === item.key ? { ...u, state: "uploading" } : u)));
      try {
        const sound = await uploadAudio(item.file);
        addSounds([{ driveFileId: sound.driveFileId, fileName: sound.name }]);
        setUploads((list) => list.filter((u) => u.key !== item.key));
      } catch (error) {
        setUploads((list) =>
          list.map((u) => (u.key === item.key ? { ...u, state: "error", message: error.message } : u)),
        );
        if (error.status === 401) break;
      }
    }
  }

  function close() {
    stop();
    onClose();
  }

  return createPortal(
    <div className="adm-panel-backdrop" onClick={close}>
      <div
        className="adm-panel adm-sounds"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-sounds-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="adm-panel-head">
          <div>
            <p className="adm-kicker">Sounds of the island</p>
            <h2 id="adm-sounds-title">{title}</h2>
          </div>
          <div className="adm-row-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={close}>
              Done
            </button>
          </div>
        </div>

        <section className="adm-photos-part">
          <div className="adm-photos-part-head">
            <div>
              <h3>Recordings · {sounds.length}</h3>
              <p>
                Mixed together when the island is opened. <b>Ambience</b> loops the whole time;{" "}
                <b>now and then</b> is heard at random moments. The name is written on the recording’s tag.
              </p>
            </div>
            <div className="adm-row-actions">
              <button type="button" className="adm-btn" onClick={() => setPicker(true)}>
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
            accept="audio/*"
            multiple
            hidden
            onChange={(event) => {
              uploadFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <audio ref={playerRef} onEnded={() => setPlaying(null)} hidden />

          <ol
            className="adm-sound-list"
            data-file-over={fileOver || undefined}
            onDragOver={(event) => {
              if (!event.dataTransfer.types.includes("Files")) return;
              event.preventDefault();
              setFileOver(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFileOver(false);
            }}
            onDrop={(event) => {
              if (!event.dataTransfer.files?.length) return;
              event.preventDefault();
              setFileOver(false);
              uploadFiles(event.dataTransfer.files);
            }}
          >
            {sounds.map((sound, index) => (
              <li
                key={sound.driveFileId}
                className="adm-sound"
                draggable
                data-dragging={dragFrom === index || undefined}
                data-drop-before={dragOver === index && dragFrom !== null && dragFrom > index ? true : undefined}
                data-drop-after={dragOver === index && dragFrom !== null && dragFrom < index ? true : undefined}
                onDragStart={(event) => {
                  if (event.target.closest("input, select")) {
                    event.preventDefault();
                    return;
                  }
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
                <span className="adm-sound-grip" aria-hidden="true">⋮⋮</span>
                <button
                  type="button"
                  className="adm-sound-play"
                  aria-label={playing === sound.driveFileId ? "Stop" : "Listen"}
                  title={playing === sound.driveFileId ? "Stop" : "Listen"}
                  onClick={() => listen(sound)}
                >
                  {playing === sound.driveFileId ? "■" : "▶"}
                </button>
                <div className="adm-sound-main">
                  <p className="adm-sound-file">{sound.fileName || sound.driveFileId}</p>
                  <div className="adm-sound-names">
                    {SOUND_LANGUAGES.map((lang) => (
                      <label key={lang} className="adm-photo-caption">
                        <b>{lang}</b>
                        <input
                          value={sound.name?.[lang] ?? ""}
                          placeholder="Name on the tag"
                          onChange={(event) => setName(index, lang, event.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                </div>
                <div className="adm-sound-settings">
                  <label className="adm-sound-setting">
                    <span>Heard</span>
                    <select value={sound.kind} onChange={(event) => change(index, { kind: event.target.value })}>
                      <option value="ambient">Ambience · loops</option>
                      <option value="occasional">Now and then</option>
                    </select>
                  </label>
                  <label className="adm-sound-setting">
                    <span>Volume · {Math.round(sound.volume * 100)}%</span>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      step="5"
                      value={Math.round(sound.volume * 100)}
                      onChange={(event) => {
                        const volume = Number(event.target.value) / 100;
                        change(index, { volume });
                        if (playing === sound.driveFileId && playerRef.current) playerRef.current.volume = volume;
                      }}
                    />
                  </label>
                </div>
                <div className="adm-photo-actions adm-sound-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--small"
                    disabled={index === 0}
                    aria-label="Move up"
                    title="Move up"
                    onClick={() => move(index, index - 1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--small"
                    disabled={index === sounds.length - 1}
                    aria-label="Move down"
                    title="Move down"
                    onClick={() => move(index, index + 1)}
                  >
                    ↓
                  </button>
                  <button type="button" className="adm-btn adm-btn--small adm-btn--danger" onClick={() => remove(index)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}

            {uploads.map((upload) => (
              <li key={upload.key} className="adm-sound adm-sound--upload" data-state={upload.state}>
                <span className="adm-sound-grip" aria-hidden="true" />
                <span className="adm-sound-play" aria-hidden="true">♪</span>
                <p className="adm-photo-progress">
                  <b>{upload.name}</b>
                  {upload.state === "error" ? upload.message : upload.state === "uploading" ? "Uploading…" : "Waiting…"}
                </p>
                {upload.state === "error" && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--small"
                    onClick={() => setUploads((list) => list.filter((u) => u.key !== upload.key))}
                  >
                    Dismiss
                  </button>
                )}
              </li>
            ))}

            <li className="adm-sound adm-sound--add">
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                <span>+</span> Drop audio files here, or click to upload from your computer
              </button>
            </li>
          </ol>
        </section>

        <p className="adm-photos-foot">Changes are kept on the row: press Save on the row to store them.</p>

        {picker && (
          <SoundPickerModal
            alreadyIds={sounds.map((sound) => sound.driveFileId)}
            onConfirm={(items) => {
              addSounds(items);
              setPicker(false);
            }}
            onClose={() => setPicker(false)}
          />
        )}
      </div>
    </div>,
    adminLayer(),
  );
}
