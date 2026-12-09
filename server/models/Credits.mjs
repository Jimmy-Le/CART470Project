import mongoose from "mongoose";

// The credits page (interactive-map-app/public/credits/), edited on the admin
// page (Credits tab) and read by everyone through GET /api/credits.
// One document, key "main". Every text is kept in French and English; names
// are written once. Section numbers ("01 /") are not stored: the page counts
// the sections in order.

const MAX_TEXT = 600;

const textSchema = new mongoose.Schema(
  {
    fr: { type: String, default: "", trim: true, maxlength: MAX_TEXT },
    en: { type: String, default: "", trim: true, maxlength: MAX_TEXT },
  },
  { _id: false },
);
const text = { type: textSchema, default: () => ({}) };

const personSchema = new mongoose.Schema(
  {
    role: text,
    name: { type: String, default: "", trim: true, maxlength: 120 },
  },
  { _id: false },
);

const sectionSchema = new mongoose.Schema(
  {
    label: text, // small heading, e.g. "In collaboration with"
    title: text, // large heading, e.g. "A shared beginning."
    note: text, // optional line under the names
    people: {
      type: [personSchema],
      default: [],
      validate: [(list) => list.length <= 200, "Too many people in one section."],
    },
  },
  { _id: false },
);

const PAGE_KEYS = [
  "eyebrow", "title", "intro", "follow",
  "endingLabel", "endingTitle", "endingEm", "thanks", "back",
  "footerLeft", "footerRight",
];

const creditsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    page: {
      type: new mongoose.Schema(
        Object.fromEntries(PAGE_KEYS.map((k) => [k, text])),
        { _id: false },
      ),
      default: () => ({}),
    },
    sections: {
      type: [sectionSchema],
      default: [],
      validate: [(list) => list.length <= 40, "Too many sections."],
    },
    gullLines: {
      type: [textSchema],
      default: [],
      validate: [(list) => list.length <= 30, "Too many gull lines."],
    },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true },
);

export { PAGE_KEYS };
export default mongoose.model("Credits", creditsSchema);
