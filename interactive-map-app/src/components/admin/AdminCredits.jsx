import { useCallback, useEffect, useState } from "react";

// Credits tab of the admin page (pages/Admin.jsx), Dec 8. Edits what the
// credits page (public/credits/) shows and saves it to the database through
// PUT /api/credits (server/routes/creditsRoutes.mjs). Every text has a French
// and an English box; names are written once. The page numbers the sections
// itself, in the order shown here.
//
// useCreditsEditor keeps the draft in pages/Admin.jsx, so unsaved changes
// stay when a session ends and the sign-in card is shown.

const t = () => ({ fr: "", en: "" });
const emptyPerson = () => ({ role: t(), name: "" });
const emptySection = () => ({
  label: t(),
  title: t(),
  note: t(),
  people: [emptyPerson()],
});

const PAGE_GROUPS = [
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

function move(list, from, to) {
  if (to < 0 || to >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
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

function TextPair({ label, value, onChange, multiline = false }) {
  const Box = multiline ? "textarea" : "input";
  return (
    <div className="adm-cr-pair">
      <span className="adm-cr-label">{label}</span>
      {["fr", "en"].map((lang) => (
        <label key={lang} className="adm-cr-box">
          <span>{lang.toUpperCase()}</span>
          <Box
            value={value[lang]}
            rows={multiline ? 2 : undefined}
            onChange={(event) =>
              onChange({ ...value, [lang]: event.target.value })
            }
          />
        </label>
      ))}
    </div>
  );
}

export default function AdminCredits({ editor }) {
  const {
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
  } = editor;

  useEffect(() => {
    if (draft == null && status === "idle") load();
  }, [draft, status, load]);

  // Warn before leaving the page with unsaved credits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (draft == null) {
    return (
      <div
        className="adm-empty"
        role={status === "error" ? "alert" : undefined}
      >
        {status === "error" ? message : "Loading credits…"}
        {status === "error" && (
          <div>
            <button type="button" className="adm-btn" onClick={load}>
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  const setPage = (key, value) =>
    setDraft((d) => ({ ...d, page: { ...d.page, [key]: value } }));
  const setSection = (i, change) =>
    setDraft((d) => ({
      ...d,
      sections: d.sections.map((s, n) => (n === i ? { ...s, ...change } : s)),
    }));
  const setPerson = (i, j, change) =>
    setDraft((d) => ({
      ...d,
      sections: d.sections.map((s, n) =>
        n === i
          ? {
              ...s,
              people: s.people.map((p, m) =>
                m === j ? { ...p, ...change } : p,
              ),
            }
          : s,
      ),
    }));

  const peopleCount = draft.sections.reduce(
    (sum, s) => sum + s.people.length,
    0,
  );
  const savedAt = meta?.updatedAt
    ? new Date(meta.updatedAt).toLocaleString()
    : "";

  return (
    <div className="adm-cr">
      <div className="adm-toolbar adm-cr-bar">
        <p className="adm-count">
          {draft.sections.length} sections · {peopleCount} people
          {savedAt &&
            ` · last saved ${savedAt}${meta.updatedBy ? ` by ${meta.updatedBy}` : ""}`}
        </p>
        <div className="adm-cr-actions">
          <a
            className="adm-btn"
            href="/credits"
            target="_blank"
            rel="noreferrer"
          >
            Open credits page ↗
          </a>
          <button
            type="button"
            className="adm-btn"
            disabled={!dirty || status === "saving"}
            onClick={() => {
              if (confirm("Discard all unsaved changes to the credits?"))
                discard();
            }}
          >
            Discard changes
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            disabled={!dirty || status === "saving"}
            onClick={() => save()}
          >
            {status === "saving" ? "Saving…" : dirty ? "Save credits" : "Saved"}
          </button>
        </div>
      </div>

      {message && (
        <p className="adm-cr-message" role="status">
          {message}
        </p>
      )}

      {conflict && (
        <div className="adm-cr-conflict" role="alert">
          <p>
            Someone else saved the credits
            {conflict.updatedBy ? ` (${conflict.updatedBy})` : ""} on{" "}
            {new Date(conflict.updatedAt).toLocaleString()}, after you opened
            this page. Your changes are still here.
          </p>
          <div>
            <button
              type="button"
              className="adm-btn"
              onClick={() => take(conflict)}
            >
              Load their version (drop mine)
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--danger"
              onClick={() => save({ force: true })}
            >
              Save mine over theirs
            </button>
          </div>
        </div>
      )}

      <p className="adm-cr-hint">
        Every text has a French and an English box. The credits page shows the
        language chosen on the map; an empty box shows the other language
        instead. Sections are numbered in this order.
      </p>

      {draft.sections.map((section, i) => (
        <section key={i} className="adm-cr-card">
          <header className="adm-cr-card-head">
            <h2>
              <span className="adm-cr-num">
                {String(i + 1).padStart(2, "0")}
              </span>
              {section.title.en || section.title.fr || "New section"}
            </h2>
            <div className="adm-row-actions">
              <button
                type="button"
                className="adm-btn adm-btn--small"
                disabled={i === 0}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    sections: move(d.sections, i, i - 1),
                  }))
                }
                aria-label={`Move section ${i + 1} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--small"
                disabled={i === draft.sections.length - 1}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    sections: move(d.sections, i, i + 1),
                  }))
                }
                aria-label={`Move section ${i + 1} down`}
              >
                ↓
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--small adm-btn--danger"
                onClick={() => {
                  if (
                    confirm(
                      `Remove section ${i + 1} and its ${section.people.length} people? (Nothing is deleted until you save.)`,
                    )
                  )
                    setDraft((d) => ({
                      ...d,
                      sections: d.sections.filter((_, n) => n !== i),
                    }));
                }}
              >
                Remove section
              </button>
            </div>
          </header>
          <TextPair
            label="Small heading"
            value={section.label}
            onChange={(v) => setSection(i, { label: v })}
          />
          <TextPair
            label="Title"
            value={section.title}
            onChange={(v) => setSection(i, { title: v })}
          />

          <table className="adm-cr-people">
            <thead>
              <tr>
                <th>Role (FR)</th>
                <th>Role (EN)</th>
                <th>Name</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {section.people.map((person, j) => (
                <tr key={j}>
                  <td>
                    <input
                      aria-label={`Role in French, person ${j + 1}`}
                      value={person.role.fr}
                      onChange={(e) =>
                        setPerson(i, j, {
                          role: { ...person.role, fr: e.target.value },
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Role in English, person ${j + 1}`}
                      value={person.role.en}
                      onChange={(e) =>
                        setPerson(i, j, {
                          role: { ...person.role, en: e.target.value },
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Name, person ${j + 1}`}
                      value={person.name}
                      onChange={(e) =>
                        setPerson(i, j, { name: e.target.value })
                      }
                    />
                  </td>
                  <td className="adm-cr-row-actions">
                    <button
                      type="button"
                      className="adm-btn adm-btn--small"
                      disabled={j === 0}
                      onClick={() =>
                        setSection(i, {
                          people: move(section.people, j, j - 1),
                        })
                      }
                      aria-label={`Move ${person.name || "person"} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--small"
                      disabled={j === section.people.length - 1}
                      onClick={() =>
                        setSection(i, {
                          people: move(section.people, j, j + 1),
                        })
                      }
                      aria-label={`Move ${person.name || "person"} down`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--small adm-btn--danger"
                      onClick={() =>
                        setSection(i, {
                          people: section.people.filter((_, m) => m !== j),
                        })
                      }
                      aria-label={`Remove ${person.name || "person"}`}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            className="adm-btn adm-btn--small"
            onClick={() =>
              setSection(i, { people: [...section.people, emptyPerson()] })
            }
          >
            Add person
          </button>
          <TextPair
            label="Note under the names (optional)"
            value={section.note}
            multiline
            onChange={(v) => setSection(i, { note: v })}
          />
        </section>
      ))}
      <button
        type="button"
        className="adm-btn"
        onClick={() =>
          setDraft((d) => ({ ...d, sections: [...d.sections, emptySection()] }))
        }
      >
        Add section
      </button>

      {PAGE_GROUPS.map(([group, fields]) => (
        <section key={group} className="adm-cr-card">
          <header className="adm-cr-card-head">
            <h2>{group}</h2>
          </header>
          {fields.map(([key, label, multiline]) => (
            <TextPair
              key={key}
              label={label}
              value={draft.page[key]}
              multiline={multiline}
              onChange={(v) => setPage(key, v)}
            />
          ))}
        </section>
      ))}

      <section className="adm-cr-card">
        <header className="adm-cr-card-head">
          <h2>Steven Gull’s lines</h2>
        </header>
        <p className="adm-cr-hint">
          Shown one after another when someone clicks the gull in the last
          section.
        </p>
        {draft.gullLines.map((line, k) => (
          <div key={k} className="adm-cr-gull">
            <TextPair
              label={`Line ${k + 1}`}
              value={line}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  gullLines: d.gullLines.map((l, n) => (n === k ? v : l)),
                }))
              }
            />
            <button
              type="button"
              className="adm-btn adm-btn--small adm-btn--danger"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  gullLines: d.gullLines.filter((_, n) => n !== k),
                }))
              }
              aria-label={`Remove line ${k + 1}`}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="adm-btn adm-btn--small"
          onClick={() =>
            setDraft((d) => ({ ...d, gullLines: [...d.gullLines, t()] }))
          }
        >
          Add line
        </button>
      </section>
    </div>
  );
}
