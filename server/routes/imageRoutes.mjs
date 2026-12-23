import express from "express";
import multer from "multer";
import Image from "../models/Image.mjs";
import { uploadAssetToDrive, getAssetStreamFromDrive, listImagesFromDrive } from '../driveService.mjs';



const router = express.Router();
// Images only, up to 25 MB each (Dec 18). Original: any file, any size.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, done) => done(null, file.mimetype.startsWith("image/")),
});

// GET /api/images
// Returns image metadata for the picker
router.get("/", async (req, res) => {
  try {
    // const images = await Image.find().sort({createdAt: -1});

    const images = await listImagesFromDrive();
 
    res.json(images);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load images" });
  }
});

// GET /api/images/:id
// Returns the actual image file
router.get("/:id", async (req, res) => {
  try {
    const {stream, mimeType} = await getAssetStreamFromDrive(req.params.id);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    stream.pipe(res);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load image" });
  }
});

// Upload image
// Answers the Drive file's ID as driveFileId: the islands store that ID,
// not the database _id.
router.post("/", (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "Image is larger than 25 MB" });
    if (error) return next(error);
    next();
  });
}, async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No image provided (or the file is not an image)" });
    }

    const driveFile = await uploadAssetToDrive(req.file);

  
    const image = await Image.create({
      name: driveFile.name,
      driveFileId: driveFile.id,
      mimeType: driveFile.mimeType,
    });

    res.status(201).json(image);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not upload image" });
  }
});


export default router;