import express from "express";
import Credits from "../models/Credits.mjs";
import defaults from "../creditsDefault.mjs";

// The credits page reads GET /api/credits; the admin page (Credits tab)
// saves with PUT. server.mjs puts protectWrites in front, so only a signed-in
// admin can save. There is no file fallback: if this cannot answer, the
// credits page says so instead of showing an old list (Dec 8).

const router = express.Router();

function publicShape(doc) {
  const { page, sections, gullLines, updatedAt, updatedBy } = doc;
  return { page, sections, gullLines, updatedAt, updatedBy };
}

async function current() {
  const found = await Credits.findOne({ key: "main" }).lean();
  if (found) return found;
  // First start: write the starting content once.
  try {
    return (await Credits.create({ key: "main", ...defaults })).toObject();
  } catch (error) {
    // Another request created it at the same moment.
    if (error?.code === 11000) return Credits.findOne({ key: "main" }).lean();
    throw error;
  }
}

router.get("/", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    res.json(publicShape(await current()));
  } catch (error) {
    console.error("Could not load credits:", error);
    res.status(500).json({ error: "Could not load credits" });
  }
});

// Body: { page, sections, gullLines, baseUpdatedAt }. baseUpdatedAt is the
// updatedAt the editor started from: if someone else saved since, the answer
// is 409 with their version, so nobody overwrites another admin's work.
router.put("/", async (req, res) => {
  try {
    const { page, sections, gullLines, baseUpdatedAt } = req.body ?? {};
    if (!page || typeof page !== "object" || !Array.isArray(sections) || !Array.isArray(gullLines)) {
      return res.status(400).json({ error: "Credits need page, sections and gullLines." });
    }
    const existing = await current();
    if (baseUpdatedAt && new Date(baseUpdatedAt).getTime() !== new Date(existing.updatedAt).getTime()) {
      return res.status(409).json({ error: "changed", current: publicShape(existing) });
    }
    const doc = await Credits.findOneAndUpdate(
      { key: "main" },
      { page, sections, gullLines, updatedBy: req.admin?.username ?? "" },
      { returnDocument: "after", runValidators: true },
    ).lean();
    res.json(publicShape(doc));
  } catch (error) {
    if (error?.name === "ValidationError" || error?.name === "CastError") {
      return res.status(400).json({ error: error.message });
    }
    console.error("Could not save credits:", error);
    res.status(500).json({ error: "Could not save credits" });
  }
});

export default router;
