import express from "express";
import multer from "multer";
import { uploadAudioToDrive, listAudioFromDrive, getAssetStreamFromDrive, } from "../driveService.mjs";

const router = express.Router();
// Audio files only, up to 40 MB each (Dec 18). Original: any file, any size.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 40 * 1024 * 1024 },
  fileFilter: (req, file, done) => done(null, file.mimetype.startsWith("audio/")),
});

// GET /api/audio
router.get("/", async (req, res) => {
  try {
    const audioFiles = await listAudioFromDrive();
    res.json(audioFiles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load audio files" });
  }
});

// GET /api/audio/:id
router.get("/:id", async (req, res) => {
  try {
    const { stream, mimeType } = await getAssetStreamFromDrive(req.params.id);
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    stream.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load audio" });
  }
});

// POST /api/audio
router.post("/", (req, res, next) => {
  upload.single("audio")(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "Audio file is larger than 40 MB" });
    if (error) return next(error);
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided (or the file is not audio)" });
    }

    const driveFile = await uploadAudioToDrive(req.file);

    res.status(201).json({
      _id: driveFile.id,
      driveFileId: driveFile.id,
      name: driveFile.name,
      mimeType: driveFile.mimeType,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not upload audio" });
  }
});

export default router;