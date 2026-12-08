import { useCallback, useState } from "react";

export const PAGE_GROUPS = [
  [
    "Opening",
    [
      ["eyebrow", "Small heading"],
      ["title", "Main title", true],
      ["intro", "Introduction", true],
      ["follow", "Scroll link"],
    ],
  ],
  [
    "Ending",
    [
      ["endingLabel", "Small heading"],
      ["endingTitle", "Title, first line"],
      ["endingEm", "Title, second line"],
      ["thanks", "Thank-you line"],
      ["back", "Link back to the top"],
      ["footerLeft", "Footer, left"],
      ["footerRight", "Footer, right"],
    ],
  ],
];

// Fill in anything missing, so every box has a value to edit.
function normalize(data) {
  const text = (v) => ({ fr: v?.fr ?? "", en: v?.en ?? "" });
  const page = {};
  for (const [, fields] of PAGE_GROUPS)
    for (const [key] of fields) page[key] = text(data?.page?.[key]);
  return {
    page,
    sections: (data?.sections ?? []).map((s) => ({
      label: text(s.label),
      title: text(s.title),
      note: text(s.note),
      people: (s.people ?? []).map((p) => ({
        role: text(p.role),
        name: p.name ?? "",
      })),
    })),
    gullLines: (data?.gullLines ?? []).map(text),
  };
}

export function useCreditsEditor({ onSessionEnded }) {
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(null); // normalized copy of what is in the database
  const [meta, setMeta] = useState(null); // { updatedAt, updatedBy }
  const [status, setStatus] = useState("idle"); // idle | loading | error | saving
  const [message, setMessage] = useState("");
  const [conflict, setConflict] = useState(null); // the other admin's version

  const take = useCallback((data) => {
    const clean = normalize(data);
    setDraft(clean);
    setSaved(clean);
    setMeta({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
    setConflict(null);
  }, []);

  const load = useCallback(async () => {
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/credits", { cache: "no-store" });
      if (!response.ok)
        throw new Error(`The server answered ${response.status}.`);
      take(await response.json());
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setMessage(
        `Could not load the credits from the server. ${error.message}`,
      );
    }
  }, [take]);

  const dirty =
    draft != null && JSON.stringify(draft) !== JSON.stringify(saved);

  async function save({ force = false } = {}) {
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/credits", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          baseUpdatedAt: force ? conflict?.updatedAt : meta?.updatedAt,
        }),
      });
      if (response.status === 401) {
        setStatus("idle");
        onSessionEnded();
        return;
      }
      const body = await response.json().catch(() => ({}));
      if (response.status === 409) {
        setConflict(body.current);
        setStatus("idle");
        return;
      }
      if (!response.ok)
        throw new Error(
          body.error || `The server answered ${response.status}.`,
        );
      take(body);
      setStatus("idle");
      setMessage("Saved. The credits page shows the new version now.");
    } catch (error) {
      setStatus("idle");
      setMessage(`Not saved: ${error.message} Your changes are still here.`);
    }
  }

  const discard = () => {
    setDraft(saved);
    setMessage("");
  };

  return {
    draft,
    setDraft,
    meta,
    status,
    message,
    conflict,
    dirty,
    load,
    save,
    take,
    discard,
  };
}
