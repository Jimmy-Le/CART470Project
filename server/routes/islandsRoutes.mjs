import express from "express";
import Island from "../models/Island.mjs";

const router = express.Router();

// The photographs as stored (Dec 18): a list of { driveFileId, caption }.
// A record from before Dec 18 only has imageID, which becomes its first
// photograph. imageID is then set from the first photograph, so it always
// matches it.
function photosFrom(body) {
	const list = Array.isArray(body.images) ? body.images : [];
	const images = list
		.filter((photo) => photo && typeof photo.driveFileId === "string" && photo.driveFileId)
		.map((photo) => ({
			driveFileId: photo.driveFileId,
			caption: {
				FR: photo.caption?.FR ?? "",
				EN: photo.caption?.EN ?? "",
				IN: photo.caption?.IN ?? "",
			},
		}));
	if (!images.length && !Array.isArray(body.images) && body.imageID) {
		images.push({ driveFileId: body.imageID, caption: { FR: "", EN: "", IN: "" } });
	}
	return { images, imageID: images[0]?.driveFileId ?? "" };
}

// The recordings as stored (Dec 18): a list of { driveFileId, fileName,
// name, kind, volume }. A record from before Dec 18 only has audio, which
// becomes its first recording. audio is then set from the first recording.
function soundsFrom(body) {
	const list = Array.isArray(body.sounds) ? body.sounds : [];
	const sounds = list
		.filter((sound) => sound && typeof sound.driveFileId === "string" && sound.driveFileId)
		.map((sound) => ({
			driveFileId: sound.driveFileId,
			fileName: String(sound.fileName ?? ""),
			name: {
				FR: sound.name?.FR ?? "",
				EN: sound.name?.EN ?? "",
				IN: sound.name?.IN ?? "",
			},
			kind: sound.kind === "occasional" ? "occasional" : "ambient",
			volume: Number.isFinite(Number(sound.volume)) ? Math.min(1, Math.max(0, Number(sound.volume))) : 0.8,
		}));
	if (!sounds.length && !Array.isArray(body.sounds) && body.audio?.driveFileId) {
		sounds.push({
			driveFileId: body.audio.driveFileId,
			fileName: body.audio.name ?? "",
			name: { FR: "", EN: "", IN: "" },
			kind: "ambient",
			volume: 0.8,
		});
	}
	const first = sounds[0];
	return { sounds, audio: { name: first?.fileName ?? "", driveFileId: first?.driveFileId ?? "" } };
}

// GET all islands
router.get("/", async (req, res) => {
	try {
		const islands = await Island.find().sort({ createdAt: -1 });
		res.json(islands);
	} catch (error) {
		res.status(500).json({ error: "Could not load islands" });	
	}
});

// GET one island by game ID
router.get("/:_id", async (req, res) => {
	try {
		const island = await Island.findOne({ _id: req.params._id });

		if (!island) {
			return res.status(404).json({ error: "Island not found" });
		}

		res.json(island);
	} catch (error) {
		res.status(500).json({ error: "Could not load island" });
	}
});

// CREATE an island
router.post("/", async (req, res) => {
	try {
		const { identifier, mapID, decorationImageID, enabled, EN, FR, IN, x, y, height, width, camera, label } = req.body;
		// Dec 18: images (the photographs) instead of islandImageID, imageID
		// and svgImageID.
		const { images, imageID } = photosFrom(req.body);
		// Dec 18: the recordings (sounds), with audio matching the first one.
		const { sounds, audio: firstAudio } = soundsFrom(req.body);

		const island = await Island.create({
			identifier: identifier,
			mapID: mapID,
			images,
			imageID,
			sounds,
			decorationImageID: decorationImageID ?? "",
			enabled: Boolean(enabled),
			x: x,
			y: y,
			height: height,
			width: width,
			audio: firstAudio,
			camera,
			label,
			EN,
			FR,
			IN,
		});

		res.status(201).json(island);
	} catch (error) {
		res.status(500).json({ error: "Could not create island", details:error.message });
	}
});

// UPDATE an island
router.put("/:id", async (req, res) => {

	try {
		console.log("PUT island ID:", req.params.id);
		console.log("PUT body:", req.body);

		// islandImageID and svgImageID are no longer kept (Dec 18).
		const { _id, islandImageID, svgImageID, ...rest } = req.body;
		// The photographs, checked, with imageID matching the first one; left
		// alone when the request does not send them.
		const sendsPhotos = "images" in rest || "imageID" in rest;
		let islandData = sendsPhotos ? { ...rest, ...photosFrom(rest) } : rest;
		// The same for the recordings, with audio matching the first one.
		if ("sounds" in rest || "audio" in rest) islandData = { ...islandData, ...soundsFrom(rest) };

		const updatedIsland = await Island.findByIdAndUpdate(
		req.params.id,
		{ $set: islandData },
		{ new: true, runValidators: true }
		);

		console.log("Updated island:", updatedIsland);

		if (!updatedIsland) {
		return res.status(404).json({
			error: "Island not found",
			requestedId: req.params.id,
		});
		}

		res.json(updatedIsland);
	} catch (error) {
		console.error(error);

		res.status(500).json({
		error: "Could not update island",
		details: error.message,
		});
	}
});

// DELETE an island
router.delete("/:id", async (req, res) => {
	try {
		const deletedIsland = await Island.findByIdAndDelete(req.params.id,);

		if (!deletedIsland) {
			return res.status(404).json({ error: "Island not found" });
		}

		res.json({ success: true });
	} catch (error) {
		res.status(500).json({ error: "Could not delete island" });
	}
});

export default router;