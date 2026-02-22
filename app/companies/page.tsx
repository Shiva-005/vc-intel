"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, BookmarkPlus, Filter
} from "lucide-react";
import companiesData from "@/data/companies.json";
import type { Company } from "@/lib/types";

const ALL_SECTORS = Array.from(new Set((companiesData as Company[]).map((c) => c.sector))).sort();
const ALL_STAGES = Array.from(new Set((companiesData as Company[]).map((c) => c.stage))).sort();
const PAGE_SIZE = 5;

type SortKey = "name" | "sector" | "stage" | "founded" | "funding";
type SortDir = "asc" | "desc";

function SortIcon({ col, sortBy, sortDir }: { col: SortKey; sortBy: SortKey; sortDir: SortDir }) {
  if (col !== sortBy) return <ArrowUpDown size={13} style={{ opacity: 0.3 }} />;
  return sortDir === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
}

function StageBadge({ stage }: { stage: string }) {
  const cls = stage.includes("Seed") ? "badge-yellow"
    : stage.includes("Acquired") ? "badge-gray"
    : stage.includes("Late") ? "badge-green"
    : "badge-blue";
  return <span className={cls}>{stage}</span>;
}

// Inner component that uses useSearchParams (must be wrapped in Suspense)
function CompaniesTable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const companies = companiesData as Company[];

  // Initialise state from URL params so saved searches work
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sector, setSector] = useState(() => searchParams.get("sector") ?? "");
  const [stage, setStage] = useState(() => searchParams.get("stage") ?? "");
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // When URL params change (e.g. navigating back from saved search), sync state
  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setSector(searchParams.get("sector") ?? "");
    setStage(searchParams.get("stage") ?? "");
    setPage(1);
  }, [searchParams]);

  // Reset page whenever filters change
  useEffect(() => { setPage(1); }, [query, sector, stage]);

  const filtered = useMemo(() => {
    let data = companies;
    if (query) {
      const q = query.toLowerCase();
      data = data.filter((c) =>
        c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
      );
    }
    if (sector) data = data.filter((c) => c.sector === sector);
    if (stage) data = data.filter((c) => c.stage === stage);

    return [...data].sort((a, b) => {
      let av: string | number = a[sortBy as keyof Company] as string | number;
      let bv: string | number = b[sortBy as keyof Company] as string | number;
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [query, sector, stage, sortBy, sortDir, companies]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(col: SortKey) {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(col); setSortDir("asc"); }
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === paged.length) setSelected(new Set());
    else setSelected(new Set(paged.map((c) => c.id)));
  }

  function clearFilters() {
    setQuery(""); setSector(""); setStage("");
    router.replace("/companies");
  }

  const hasFilters = !!(query || sector || stage);

  const thStyle = (col: SortKey): React.CSSProperties => ({
    padding: "10px 16px",
    textAlign: "left",
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-muted)",
    cursor: "pointer",
    userSelect: "none",
    whiteSpace: "nowrap",
    letterSpacing: "0.02em",
  });

  const tdStyle: React.CSSProperties = {
    padding: "13px 16px",
    fontSize: 13,
    color: "var(--text-primary)",
    borderTop: "1px solid var(--border-subtle)",
  };

  return (
    <>
      {/* Filters bar */}
      <div className="card" style={{ padding: "16px", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
            <Search
              size={14}
              style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}
            />
            <input
              className="input"
              style={{ paddingLeft: 30 }}
              placeholder="Search companies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="select" style={{ flex: "0 0 160px" }} value={sector} onChange={(e) => setSector(e.target.value)}>
            <option value="">All Sectors</option>
            {ALL_SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" style={{ flex: "0 0 140px" }} value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">All Stages</option>
            {ALL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {hasFilters && (
            <button className="btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          {selected.size > 0 && (
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                {selected.size} selected
              </span>
              <button className="btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }}>
                <BookmarkPlus size={14} /> Add to List
              </button>
            </div>
          )}
        </div>
        {hasFilters && (
          <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            {query && <span className="badge-blue">Query: {query}</span>}
            {sector && <span className="badge-gray">Sector: {sector}</span>}
            {stage && <span className="badge-yellow">Stage: {stage}</span>}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ background: "var(--bg)" }}>
              <tr>
                <th style={{ ...thStyle("name"), width: 40, padding: "10px 16px", cursor: "default" }}>
                  <input
                    type="checkbox"
                    checked={selected.size === paged.length && paged.length > 0}
                    onChange={toggleAll}
                    style={{ cursor: "pointer" }}
                  />
                </th>
                {(["name", "sector", "stage", "founded", "funding"] as SortKey[]).map((col) => (
                  <th key={col} style={thStyle(col)} onClick={() => toggleSort(col)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      {col.charAt(0).toUpperCase() + col.slice(1)}
                      <SortIcon col={col} sortBy={sortBy} sortDir={sortDir} />
                    </div>
                  </th>
                ))}
                <th style={{ ...thStyle("name"), cursor: "default" }}>Location</th>
                <th style={{ ...thStyle("name"), cursor: "default" }}>Tags</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: "48px 16px", textAlign: "center", color: "var(--text-muted)" }}>
                    <Filter size={28} style={{ margin: "0 auto 8px", display: "block", opacity: 0.3 }} />
                    No companies match your filters.
                  </td>
                </tr>
              ) : (
                paged.map((company) => (
                  <tr
                    key={company.id}
                    className="table-row-hover"
                    onClick={() => router.push(`/companies/${company.id}`)}
                  >
                    <td style={tdStyle} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.has(company.id)}
                        onChange={() => toggleSelect(company.id)}
                        style={{ cursor: "pointer" }}
                      />
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="logo-avatar" style={{ width: 32, height: 32, flexShrink: 0 }}>
                          {company.logo}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{company.name}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {company.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={tdStyle}><span className="badge-gray">{company.sector}</span></td>
                    <td style={tdStyle}><StageBadge stage={company.stage} /></td>
                    <td style={{ ...tdStyle, fontFamily: "var(--font-mono)", fontSize: 12 }}>{company.founded}</td>
                    <td style={{ ...tdStyle, fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600 }}>{company.funding}</td>
                    <td style={{ ...tdStyle, color: "var(--text-secondary)", fontSize: 12 }}>{company.location}</td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {company.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="badge-gray" style={{ fontSize: 10 }}>{tag}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px",
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </div>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <button
              className="btn-secondary"
              style={{ padding: "6px 10px" }}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                if (idx > 0 && (arr[idx - 1] as number) !== p - 1) acc.push("ellipsis");
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "ellipsis" ? (
                  <span key={`e-${idx}`} style={{ padding: "6px 4px", fontSize: 12, color: "var(--text-muted)" }}>…</span>
                ) : (
                  <button
                    key={item}
                    className={item === page ? "btn-primary" : "btn-secondary"}
                    style={{ padding: "6px 10px", minWidth: 32, fontSize: 12 }}
                    onClick={() => setPage(item as number)}
                  >
                    {item}
                  </button>
                )
              )}
            <button
              className="btn-secondary"
              style={{ padding: "6px 10px" }}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function CompaniesPage() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>Companies</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
          {(companiesData as Company[]).length} companies in database
        </p>
      </div>
      {/* Suspense required because useSearchParams is used inside */}
      <Suspense fallback={
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 10 }} />)}
        </div>
      }>
        <CompaniesTable />
      </Suspense>
    </div>
  );
}
