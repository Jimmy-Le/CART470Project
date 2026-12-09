import { useState } from "react";
import ImagePickerModal from "./ImagePickerModal";
import AudioGallery from "./AudioGallery";
import AudioPlayer from "./AudioPlayer";

export default function AudioCell({island, onUpdate, fieldName, label = "Choose Audio"}) {

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const selectedAudioId = island[fieldName];
  // A record's audio always has a database _id of its own, even when no file
  // was chosen, and AudioPlayer then showed an empty player. Only a chosen
  // Drive file counts (Dec 7). Original: any audio object counted.
  const hasAudio = Boolean(selectedAudioId?.driveFileId);
  // Saved rows by their _id, new ones by their temporary ID (Admin.jsx).
  const id = island._id ?? island._localId;

  return (
    <td className="border p-2">
      {hasAudio ? (
        <button type="button" onClick={() => setIsPickerOpen(true)} className="block">
          <AudioPlayer audioModelData={selectedAudioId}/>
        </button>
      ) : (
        <button type="button" onClick={() => setIsPickerOpen(true)} className="flex h-16 w-24 items-center justify-center rounded border text-xs text-gray-500">
          {label}
        </button>
      )}

      {isPickerOpen && (
        <AudioGallery
          selectedAudioId={selectedAudioId}
          onSelect={(audioId) => {
            onUpdate(id, "audio","driveFileId", audioId.driveFileId);
            onUpdate(id, "audio", "name", audioId.name)
            setIsPickerOpen(false);
          }}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </td>
  );
}