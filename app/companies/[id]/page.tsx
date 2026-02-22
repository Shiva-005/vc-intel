"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, ExternalLink, Zap, BookmarkPlus, Plus, Trash2, Clock,
  CheckCircle, AlertCircle, Loader2, Tag, Globe, MapPin, Calendar, Users, DollarSign
} from "lucide-react";
import companiesData from "@/data/companies.json";
import type { Company, EnrichmentResult, Note, CompanyList } from "@/lib/types";
import {
  getNotes, saveNote, deleteNote, getCachedEnrichment, cacheEnrichment,
  getLists, addCompanyToList
} from "@/lib/storage";
import { formatDate } from "@/lib/utils";

function InfoChip({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)", fontSize: 13 }}>
      <Icon size={14} style={{ color: "var(--text-muted)" }} />
      {label}
    </div>
  );
}

export default function CompanyProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const companies = companiesData as Company[];
  const company = companies.find((c) => c.id === id);

  const [notes, setNotes] = useState<Note[]>([]);
  const [noteInput, setNoteInput] = useState("");
  const [enrichment, setEnrichment] = useState<EnrichmentResult | null>(null);
  const [enrichLoading, setEnrichLoading] = useState(false);
  const [enrichError, setEnrichError] = useState("");
  const [lists, setLists] = useState<CompanyList[]>([]);
  const [showListPicker, setShowListPicker] = useState(false);
  const [savedToListMsg, setSavedToListMsg] = useState("");
  const listPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!company) return;
    setNotes(getNotes(company.id));
    setEnrichment(getCachedEnrichment(company.id));
    setLists(getLists());
  }, [company]);

  // Close list picker on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (listPickerRef.current && !listPickerRef.current.contains(e.target as Node)) {
        setShowListPicker(false);
      }
    }
    if (showListPicker) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showListPicker]);

  if (!company) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
        <AlertCircle size={40} style={{ margin: "0 auto 12px", display: "block" }} />
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Company not found</div>
        <Link href="/companies" style={{ color: "var(--brand)", fontSize: 14 }}>← Back to companies</Link>
      </div>
    );
  }

  async function runEnrichment() {
    if (enrichLoading) return;
    setEnrichLoading(true);
    setEnrichError("");
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website: company!.website, companyName: company!.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enrichment failed");
      setEnrichment(data);
      cacheEnrichment(company!.id, data);
    } catch (err) {
      setEnrichError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setEnrichLoading(false);
    }
  }

  function addNote() {
    if (!noteInput.trim()) return;
    const note = saveNote(company!.id, noteInput.trim());
    setNotes((prev) => [note, ...prev]);
    setNoteInput("");
  }

  function removeNote(noteId: string) {
    deleteNote(company!.id, noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  function addToList(listId: string) {
    addCompanyToList(listId, company!.id);
    setShowListPicker(false);
    setSavedToListMsg("Added to list!");
    setTimeout(() => setSavedToListMsg(""), 2500);
  }

  const sectionTitle: React.CSSProperties = {
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "var(--text-muted)",
    marginBottom: 12,
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {/* Back */}
      <Link
        href="/companies"
        style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--text-secondary)", fontSize: 13, marginBottom: 20, textDecoration: "none" }}
      >
        <ArrowLeft size={14} /> Companies
      </Link>

      {/* ── Header card ── */}
      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
          <div className="logo-avatar" style={{ width: 56, height: 56, fontSize: 22, flexShrink: 0 }}>
            {company.logo}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>{company.name}</h1>
              <span className="badge-blue">{company.stage}</span>
              <span className="badge-gray">{company.sector}</span>
            </div>
            <p style={{ margin: "0 0 12px", color: "var(--text-secondary)", fontSize: 14 }}>{company.description}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              <InfoChip icon={Globe} label={company.website.replace(/^https?:\/\//, "")} />
              <InfoChip icon={MapPin} label={company.location} />
              <InfoChip icon={Calendar} label={`Founded ${company.founded}`} />
              <InfoChip icon={Users} label={`${company.employees} employees`} />
              <InfoChip icon={DollarSign} label={`${company.funding} raised`} />
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 8, flexShrink: 0, alignItems: "center", flexWrap: "wrap" }}>
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ textDecoration: "none", fontSize: 13, padding: "8px 14px" }}
            >
              <ExternalLink size={14} /> Website
            </a>

            {/* Save to List dropdown — uses mousedown to prevent blur-before-click race */}
            <div ref={listPickerRef} style={{ position: "relative" }}>
              <button
                className="btn-secondary"
                style={{ fontSize: 13, padding: "8px 14px" }}
                onClick={() => setShowListPicker((v) => !v)}
              >
                <BookmarkPlus size={14} /> Save to List
              </button>

              {showListPicker && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    right: 0,
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    boxShadow: "var(--shadow-lg)",
                    minWidth: 220,
                    zIndex: 100,
                    overflow: "hidden",
                  }}
                >
                  {lists.length === 0 ? (
                    <div style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-muted)" }}>
                      No lists yet.{" "}
                      <Link href="/lists" style={{ color: "var(--brand)" }}>
                        Create one →
                      </Link>
                    </div>
                  ) : (
                    lists.map((list) => (
                      <button
                        key={list.id}
                        onMouseDown={(e) => {
                          e.preventDefault(); // prevent blur from firing before click
                          addToList(list.id);
                        }}
                        style={{
                          width: "100%",
                          padding: "10px 16px",
                          background: "none",
                          border: "none",
                          borderBottom: "1px solid var(--border-subtle)",
                          cursor: "pointer",
                          textAlign: "left",
                          fontSize: 13,
                          color: "var(--text-primary)",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <div style={{ fontWeight: 500 }}>{list.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                          {list.companyIds.length} {list.companyIds.length === 1 ? "company" : "companies"}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {savedToListMsg && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--accent)" }}>
                <CheckCircle size={14} /> {savedToListMsg}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Two-column body ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16, alignItems: "start" }}>

        {/* LEFT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Enrichment card */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={sectionTitle}>AI Enrichment</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  Extract structured intelligence from website
                </div>
              </div>
              <button
                className="btn-primary"
                style={{ fontSize: 13, padding: "8px 16px" }}
                onClick={runEnrichment}
                disabled={enrichLoading}
              >
                {enrichLoading ? (
                  <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Enriching…</>
                ) : (
                  <><Zap size={14} /> {enrichment ? "Re-enrich" : "Enrich"}</>
                )}
              </button>
            </div>

            {/* Error state */}
            {enrichError && (
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "12px 16px",
                  background: "var(--danger-light)",
                  border: "1px solid rgba(220,38,38,0.2)",
                  borderRadius: 8,
                  marginBottom: 16,
                }}
              >
                <AlertCircle size={16} style={{ color: "var(--danger)", flexShrink: 0, marginTop: 1 }} />
                <div style={{ fontSize: 13, color: "var(--danger)" }}>{enrichError}</div>
              </div>
            )}

            {/* Loading skeleton */}
            {enrichLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[100, 80, 70, 70, 60].map((w, i) => (
                  <div key={i} className="skeleton" style={{ height: 18, width: `${w}%` }} />
                ))}
              </div>
            )}

            {/* Enrichment result */}
            {enrichment && !enrichLoading && (
              <div style={{ animation: "fadeIn 0.3s ease-in-out" }}>
                {/* Summary */}
                <div
                  style={{
                    padding: "14px 16px",
                    background: "var(--brand-light)",
                    border: "1px solid var(--brand-dim)",
                    borderRadius: 8,
                    marginBottom: 16,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--brand)", marginBottom: 4 }}>Summary</div>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "var(--text-primary)" }}>
                    {enrichment.summary}
                  </p>
                </div>

                {/* What They Do */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    What They Do
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                    {enrichment.whatTheyDo.map((item, i) => (
                      <li key={i} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: 13, color: "var(--text-primary)" }}>
                        <span style={{ color: "var(--brand)", fontWeight: 600, flexShrink: 0 }}>→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Keywords */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Keywords
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {enrichment.keywords.map((kw) => (
                      <span
                        key={kw}
                        style={{
                          display: "flex", alignItems: "center", gap: 4,
                          padding: "3px 10px",
                          background: "var(--bg)",
                          border: "1px solid var(--border)",
                          borderRadius: 20,
                          fontSize: 12,
                          color: "var(--text-secondary)",
                        }}
                      >
                        <Tag size={10} /> {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Signals */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Signals
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {enrichment.signals.map((sig, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "8px 12px",
                          background: "var(--accent-light)",
                          border: "1px solid rgba(5,150,105,0.15)",
                          borderRadius: 8,
                          fontSize: 13,
                          color: "var(--text-primary)",
                        }}
                      >
                        {sig}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sources & timestamp */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontSize: 11,
                    color: "var(--text-muted)",
                    borderTop: "1px solid var(--border-subtle)",
                    paddingTop: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Clock size={11} /> {formatDate(enrichment.timestamp)}
                  </div>
                  <div>
                    Sources:{" "}
                    {enrichment.sources.map((s, i) => (
                      <a key={i} href={s} target="_blank" rel="noreferrer" style={{ color: "var(--brand)", marginLeft: 4, textDecoration: "none" }}>
                        {new URL(s).pathname || "/"}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Empty / prompt state */}
            {!enrichment && !enrichLoading && !enrichError && (
              <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
                <Zap size={32} style={{ margin: "0 auto 8px", display: "block", opacity: 0.2 }} />
                <div style={{ fontSize: 13 }}>
                  Click <strong>Enrich</strong> to extract AI intelligence from {company.name}&apos;s website
                </div>
              </div>
            )}
          </div>

          {/* Signals timeline (mock) */}
          <div className="card" style={{ padding: 24 }}>
            <div style={sectionTitle}>Signals Timeline</div>
            {[
              { emoji: "📢", text: "Product launch announced on LinkedIn", time: "3 days ago" },
              { emoji: "💼", text: "5 new job postings detected", time: "1 week ago" },
              { emoji: "📰", text: "Mentioned in TechCrunch article", time: "2 weeks ago" },
              { emoji: "🏆", text: "Awarded Forbes Cloud 100 spot", time: "1 month ago" },
            ].map((item, i, arr) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 12,
                  paddingBottom: i < arr.length - 1 ? 14 : 0,
                  marginBottom: i < arr.length - 1 ? 14 : 0,
                  borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none",
                }}
              >
                <div style={{ fontSize: 18, flexShrink: 0 }}>{item.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "var(--text-primary)", marginBottom: 2 }}>{item.text}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{item.time}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
        {/* END LEFT COLUMN */}

        {/* RIGHT COLUMN — Notes */}
        <div className="card" style={{ padding: 20 }}>
          <div style={sectionTitle}>Notes</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
            <textarea
              className="input"
              style={{ minHeight: 80, resize: "vertical", fontFamily: "var(--font-sans)" }}
              placeholder="Add a note about this company…"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) addNote();
              }}
            />
            <button
              className="btn-primary"
              style={{ alignSelf: "flex-end", fontSize: 13 }}
              onClick={addNote}
              disabled={!noteInput.trim()}
            >
              <Plus size={14} /> Add Note
            </button>
          </div>

          {notes.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: "var(--text-muted)", fontSize: 13 }}>
              No notes yet. Start adding insights.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {notes.map((note) => (
                <div
                  key={note.id}
                  style={{
                    padding: 12,
                    background: "var(--bg)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 8,
                  }}
                >
                  <p style={{ margin: "0 0 6px", fontSize: 13, lineHeight: 1.5, color: "var(--text-primary)" }}>
                    {note.content}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatDate(note.createdAt)}</span>
                    <button className="btn-danger" style={{ padding: "2px 6px" }} onClick={() => removeNote(note.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* END RIGHT COLUMN */}

      </div>
    </div>
  );
}
