import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
// at the top of App.js
import PROFILES from "./data/profiles.json";

const FALLBACK_SRC = "/images/fallback.webp";
const PROGRAMS = [
  "ALL",
  ...Array.from(new Set(PROFILES.map((p) => p.program))),
];

export default function App() {
  const [query, setQuery] = useState("");
  const [program, setProgram] = useState("ALL");
  const [selected, setSelected] = useState(null);

  // Filtered list
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROFILES.filter((p) => {
      const matchesProgram = program === "ALL" || p.program === program;
      const matchesSearch =
        q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.program.toLowerCase().includes(q);
      return matchesProgram && matchesSearch;
    });
  }, [query, program]);

  // ESC to close modal
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const withFallback = (e) => {
    if (e.target.src.endsWith(FALLBACK_SRC)) return;
    e.target.onerror = null;
    e.target.src = FALLBACK_SRC;
  };

  return (
    <div className="page">
      <header className="topbar">
        <h1>Graduates SY: 2023-2024</h1>

        <div className="controls">
          <input
            className="search"
            type="search"
            placeholder="Search by name or program…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search profiles"
          />
          <div className="filters" role="tablist" aria-label="Program filter">
            {PROGRAMS.map((p) => (
              <button
                key={p}
                className={`chip ${program === p ? "active" : ""}`}
                onClick={() => setProgram(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main>
        {visible.length === 0 ? (
          <p className="empty">No matching profiles.</p>
        ) : (
          <ul className="grid">
            {visible.map((p) => (
              <li key={p.id} className="card" onClick={() => setSelected(p)}>
                <div className="imgWrap">
                  <img
                    src={p.img}
                    alt={`${p.name} (${p.program})`}
                    loading="lazy"
                    onError={withFallback}
                  />
                </div>
                <div className="meta">
                  <strong className="name">{p.name}</strong>
                  <span className="program">{p.program}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      {selected && (
        <div
          className="modalBackdrop"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="close"
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              ×
            </button>

            <img
              className="modalImg"
              src={selected.img}
              alt={`${selected.name} large`}
              onError={withFallback}
            />
            <div className="caption">
              <h2>{selected.name}</h2>
              <p className="programTag">{selected.program}</p>
              <p className="motto">“{selected.motto}”</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
