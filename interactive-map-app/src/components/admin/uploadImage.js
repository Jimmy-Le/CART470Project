// Sends one image from the computer to the image library (Google Drive,
// server/routes/imageRoutes.mjs) and answers it as the pickers list it:
// { _id, driveFileId, name }. Dec 18: used by the image picker and the
// photographs editor, so an image no longer has to be uploaded first with the
// page's "Upload image" button and then found in the library.
export class UploadError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export async function uploadImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new UploadError(`${file.name} is not an image.`, 400);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new UploadError(`${file.name} is larger than 25 MB.`, 413);
  }

  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch("/api/images", { method: "POST", body: formData });

  if (response.status === 401) {
    throw new UploadError("Your session has ended. Sign in again, then upload the image again.", 401);
  }
  if (!response.ok) {
    const answer = await response.json().catch(() => ({}));
    throw new UploadError(answer.error || `Could not upload ${file.name}.`, response.status);
  }

  const image = await response.json();
  return { _id: image.driveFileId, driveFileId: image.driveFileId, name: image.name };
}

// Only the image files of a file list (an <input type=file> or a drop).
export function imageFilesOf(fileList) {
  return Array.from(fileList ?? []).filter((file) => file.type.startsWith("image/"));
}

// Where the admin page's pop-ups are put: inside the page's .adm block, so the
// page's styles (admin.css) reach them.
export function adminLayer() {
  return document.querySelector("#root .adm") ?? document.body;
}
