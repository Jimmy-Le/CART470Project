// An island record's photographs (Dec 18), shared by the admin page and the
// map's folio: a list of { driveFileId, caption: { FR, EN, IN } }, in the
// order the folio shows them.
// A record saved before Dec 18 only has imageID (its one "Main Image"); it
// counts as a single photograph without a caption.

export const PHOTO_LANGUAGES = ["FR", "EN", "IN"];

export function emptyCaption() {
  return { FR: "", EN: "", IN: "" };
}

// The database answers images: [] for every record, also those saved
// before Dec 18 (an empty list is the field's default), so an empty list
// still falls back on imageID. Once the row is saved, imageID always matches
// the first photograph (or is empty), so the two never disagree.
export function photosOf(record) {
  const images = Array.isArray(record?.images)
    ? record.images.filter((photo) => photo?.driveFileId)
    : [];
  if (images.length) {
    return images.map((photo) => ({
      driveFileId: photo.driveFileId,
      caption: { ...emptyCaption(), ...(photo.caption ?? {}) },
    }));
  }
  return record?.imageID
    ? [{ driveFileId: record.imageID, caption: emptyCaption() }]
    : [];
}

export function photoSrc(driveFileId) {
  return `/api/images/${driveFileId}`;
}

// Plate numbers on the prints: I, II, III...
export function roman(n) {
  const table = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [value, letters] of table) {
    while (n >= value) {
      out += letters;
      n -= value;
    }
  }
  return out;
}
