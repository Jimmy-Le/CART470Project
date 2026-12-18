// An island record's recordings (Dec 18), shared by the admin page and the
// map's folio: a list of { driveFileId, fileName, name: { FR, EN, IN },
// kind, volume }, in order.
// kind: "ambient" loops the whole time; "occasional" is heard now and then.
// A record saved before Dec 18 only has audio (its one recording); it counts
// as a single ambient recording. The database answers sounds: [] for those
// records (an empty list is the field's default), so an empty list still
// falls back on audio.

export const SOUND_LANGUAGES = ["FR", "EN", "IN"];
export const SOUND_KINDS = ["ambient", "occasional"];
export const DEFAULT_VOLUME = 0.8;

export function emptySoundName() {
  return { FR: "", EN: "", IN: "" };
}

export function newSound(driveFileId, fileName = "") {
  return { driveFileId, fileName, name: emptySoundName(), kind: "ambient", volume: DEFAULT_VOLUME };
}

function clampVolume(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : DEFAULT_VOLUME;
}

export function soundsOf(record) {
  const sounds = Array.isArray(record?.sounds)
    ? record.sounds.filter((sound) => sound?.driveFileId)
    : [];
  if (sounds.length) {
    return sounds.map((sound) => ({
      driveFileId: sound.driveFileId,
      fileName: sound.fileName ?? "",
      name: { ...emptySoundName(), ...(sound.name ?? {}) },
      kind: sound.kind === "occasional" ? "occasional" : "ambient",
      volume: clampVolume(sound.volume),
    }));
  }
  return record?.audio?.driveFileId
    ? [newSound(record.audio.driveFileId, record.audio.name ?? "")]
    : [];
}

export function soundSrc(driveFileId) {
  return `/api/audio/${driveFileId}`;
}

// The name shown for a recording: in this language, else in another one,
// else its file name without the extension ("seagulls.mp3" -> "seagulls").
export function soundName(sound, lang) {
  return (
    sound.name?.[lang] ||
    SOUND_LANGUAGES.map((code) => sound.name?.[code]).find(Boolean) ||
    (sound.fileName || "").replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ")
  );
}
