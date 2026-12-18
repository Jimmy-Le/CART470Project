import mongoose from "mongoose";
import Audio from "./Audio.mjs";

const connectionSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      default: "",
      trim: true,
    },

    name: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },
    linkedIsland: {
      type: String,
      default: "",
      trim: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },

  },
  {_id: true}
)

const audioSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
      trim: true,
    },
    driveFileId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);


// One photograph of the island, shown in the folio's pile of prints (Dec 18).
// caption: one short line per language, under the print.
const photoSchema = new mongoose.Schema(
  {
    driveFileId: {
      type: String,
      default: "",
    },
    caption: {
      FR: { type: String, default: "", trim: true },
      EN: { type: String, default: "", trim: true },
      IN: { type: String, default: "", trim: true },
    },
  },
  { _id: false }
);

// One recording of the island, mixed with the others in the folio's
// "Sounds of the island" card (Dec 18).
// kind: "ambient" loops quietly the whole time; "occasional" is heard now
// and then, at random. volume: 0 to 1, where the card starts it.
const soundSchema = new mongoose.Schema(
  {
    driveFileId: { type: String, default: "" },
    fileName: { type: String, default: "", trim: true },
    name: {
      FR: { type: String, default: "", trim: true },
      EN: { type: String, default: "", trim: true },
      IN: { type: String, default: "", trim: true },
    },
    kind: { type: String, enum: ["ambient", "occasional"], default: "ambient" },
    volume: { type: Number, min: 0, max: 1, default: 0.8 },
  },
  { _id: false }
);

const localizedIslandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    connections: [connectionSchema],
  },
  { _id: false }
);

const islandSchema = new mongoose.Schema(
  {
    identifier: {
      type: String,
      default: "",
    },
    mapID:{
      type: String,
      default: "",
    },
    // The island's photographs, in the order the folio shows them (Dec 18).
    images: {
      type: [photoSchema],
      default: [],
    },
    // The first photograph's Drive ID, kept in step with images[0] so older
    // records and older builds of the map still show a photo.
    // Dec 18: islandImageID (only the admin row's thumbnail) and svgImageID
    // (never read anywhere) were removed; the map draws the islands from the
    // GeoJSON. Original: islandImageID, imageID, svgImageID.
    imageID: {
      type: String,
      default: "",
    },
    decorationImageID: {
      type: String,
      default: "",
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    // The island's recordings, in order (Dec 18).
    sounds: {
      type: [soundSchema],
      default: [],
    },
    // The first recording, kept in step with sounds[0] so older records and
    // older builds still find it. Original: the island's one recording.
    audio:{
      type: audioSchema,
      default: () => ({}),
    },
    x:{
      type: Number,
      default: 0,
    },
    y: {
      type: Number,
      default: 0,
    },
    width:{
      type: Number,
      default: 200,
    },
    height:{
      type: Number,
      default: 200,
    },
    camera:{
      x: {type: Number, default: 300},
      y: {type: Number, default: 300}
    },
    label:{
      x: {type: Number, default: 300},
      y: {type: Number, default: 300},
      width: {type: Number, default: 300}
    },
    EN: {
      type: localizedIslandSchema,
      default: () => ({}),
    },
    FR: {
      type: localizedIslandSchema,
      default: () => ({}),
    },
    IN: {
      type: localizedIslandSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Island", islandSchema);