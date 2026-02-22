"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BookMarked, Plus, Trash2, Search, X, Play } from "lucide-react";
import type { SavedSearch } from "@/lib/types";
import { getSavedSearches, saveSearch, deleteSavedSearch } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

export default function SavedPage() {
  const router = useRouter();
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState("");

  useEffect(() => { setSearches(getSavedSearches()); }, []);

  function create() {
    if (!name.trim()) return;
    const s = saveSearch({ name: name.trim(), query, filters: { sector, stage } });
    setSearches((prev) => [s, ...prev]);
    setName(""); setQuery(""); setSector(""); setStage("");
    setShowCreate(false);
  }

  function remove(id: string) {
    deleteSavedSearch(id);
    setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  function runSearch(s: SavedSearch) {
    const params = new URLSearchParams();
    if (s.query) params.set("q", s.query);
    if (s.filters.sector) params.set("sector", s.filters.sector);
    if (s.filters.stage) params.set("stage", s.filters.stage);
    router.push(`/companies?${params.toString()}`);
  }

  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>Saved Searches</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            Save and re-run your most useful filters
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> Save Search
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setShowCreate(false)}
        >
          <div className="card" style={{ width: 460, padding: 24, animation: "slideUp 0.2s" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Save a Search</h2>
              <button className="btn-ghost" style={{ padding: 4 }} onClick={() => setShowCreate(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input className="input" placeholder="Search name *" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              <input className="input" placeholder="Keyword / company name" value={query} onChange={(e) => setQuery(e.target.value)} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <select className="select" value={sector} onChange={(e) => setSector(e.target.value)}>
                  <option value="">All Sectors</option>
                  {["Developer Tools", "Productivity", "Design", "AI/ML", "Fintech", "Security", "Analytics", "Communication", "Media"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select className="select" value={stage} onChange={(e) => setStage(e.target.value)}>
                  <option value="">All Stages</option>
                  {["Seed", "Series A", "Series B", "Series C", "Late Stage", "Acquired"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button className="btn-primary" onClick={create} disabled={!name.trim()}>Save Search</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {searches.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: "center" }}>
          <BookMarked size={40} style={{ margin: "0 auto 12px", display: "block", color: "var(--text-muted)", opacity: 0.3 }} />
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No saved searches</div>
          <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 16 }}>
            Save your most-used filters to quickly re-run them.
          </div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={14} /> Save your first search
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {searches.map((s) => (
            <div
              key={s.id}
              className="card"
              style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Search size={15} style={{ color: "var(--text-muted)" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{s.name}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {s.query && <span className="badge-gray">Query: {s.query}</span>}
                  {s.filters.sector && <span className="badge-blue">Sector: {s.filters.sector}</span>}
                  {s.filters.stage && <span className="badge-yellow">Stage: {s.filters.stage}</span>}
                  {!s.query && !s.filters.sector && !s.filters.stage && (
                    <span className="badge-gray">All companies</span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                  Saved {formatDate(s.createdAt)}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn-primary" style={{ fontSize: 12, padding: "7px 14px" }} onClick={() => runSearch(s)}>
                  <Play size={13} /> Run
                </button>
                <button className="btn-danger" style={{ padding: "7px 10px" }} onClick={() => remove(s.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
