"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Trash2, Download, FileJson, FileText, X, Layers, Building2 } from "lucide-react";
import type { CompanyList, Company } from "@/lib/types";
import companiesData from "@/data/companies.json";
import { getLists, saveList, deleteList, removeCompanyFromList } from "@/lib/storage";
import { exportJson, exportCsv, formatDate } from "@/lib/utils";

export default function ListsPage() {
  const [lists, setLists] = useState<CompanyList[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const companies = companiesData as Company[];

  useEffect(() => { setLists(getLists()); }, []);

  function createList() {
    if (!newName.trim()) return;
    const list = saveList({ name: newName.trim(), description: newDesc.trim(), companyIds: [] });
    setLists((prev) => [list, ...prev]);
    setNewName("");
    setNewDesc("");
    setShowCreate(false);
  }

  function removeList(id: string) {
    if (!confirm("Delete this list?")) return;
    deleteList(id);
    setLists((prev) => prev.filter((l) => l.id !== id));
  }

  function removeCompany(listId: string, companyId: string) {
    removeCompanyFromList(listId, companyId);
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId ? { ...l, companyIds: l.companyIds.filter((id) => id !== companyId) } : l
      )
    );
  }

  function exportListJson(list: CompanyList) {
    const data = list.companyIds
      .map((id) => companies.find((c) => c.id === id))
      .filter(Boolean);
    exportJson(data, `${list.name.toLowerCase().replace(/\s+/g, "-")}.json`);
  }

  function exportListCsv(list: CompanyList) {
    const data = list.companyIds
      .map((id) => companies.find((c) => c.id === id))
      .filter(Boolean) as Company[];
    exportCsv(data as unknown as Record<string, unknown>[], `${list.name.toLowerCase().replace(/\s+/g, "-")}.csv`);
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>My Lists</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            Organize companies into curated lists
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> New List
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={() => setShowCreate(false)}
        >
          <div
            className="card"
            style={{ width: 440, padding: 24, animation: "slideUp 0.2s ease-out" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Create New List</h2>
              <button className="btn-ghost" style={{ padding: "4px" }} onClick={() => setShowCreate(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                className="input"
                placeholder="List name *"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && createList()}
              />
              <input
                className="input"
                placeholder="Description (optional)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button className="btn-primary" onClick={createList} disabled={!newName.trim()}>
                  Create List
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {lists.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: "center" }}>
          <Layers size={40} style={{ margin: "0 auto 12px", display: "block", color: "var(--text-muted)", opacity: 0.3 }} />
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No lists yet</div>
          <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 16 }}>
            Create a list to organize companies for outreach, tracking, or thesis testing.
          </div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={14} /> Create your first list
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {lists.map((list) => {
            const listCompanies = list.companyIds
              .map((id) => companies.find((c) => c.id === id))
              .filter(Boolean) as Company[];
            const isExpanded = expanded === list.id;

            return (
              <div key={list.id} className="card" style={{ overflow: "hidden" }}>
                {/* List header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    cursor: "pointer",
                  }}
                  onClick={() => setExpanded(isExpanded ? null : list.id)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 8,
                        background: "var(--brand-light)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Layers size={16} style={{ color: "var(--brand)" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{list.name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        {list.description || "No description"} · {list.companyIds.length} companies · Created {formatDate(list.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => exportListJson(list)} title="Export JSON">
                      <FileJson size={14} />
                    </button>
                    <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => exportListCsv(list)} title="Export CSV">
                      <FileText size={14} />
                    </button>
                    <button className="btn-danger" style={{ fontSize: 12 }} onClick={() => removeList(list.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Companies in list */}
                {isExpanded && (
                  <div style={{ borderTop: "1px solid var(--border-subtle)" }}>
                    {listCompanies.length === 0 ? (
                      <div style={{ padding: "20px 20px", fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
                        No companies yet. Go to a company profile and save it here.
                      </div>
                    ) : listCompanies.map((company) => (
                      <div
                        key={company.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "12px 20px",
                          borderBottom: "1px solid var(--border-subtle)",
                        }}
                      >
                        <Link
                          href={`/companies/${company.id}`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            textDecoration: "none",
                            color: "inherit",
                          }}
                        >
                          <div className="logo-avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
                            {company.logo}
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{company.name}</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{company.sector} · {company.stage}</div>
                          </div>
                        </Link>
                        <button
                          className="btn-danger"
                          style={{ fontSize: 12 }}
                          onClick={() => removeCompany(list.id, company.id)}
                        >
                          <X size={13} /> Remove
                        </button>
                      </div>
                    ))}
                    {listCompanies.length > 0 && (
                      <div style={{ padding: "10px 20px", display: "flex", gap: 8 }}>
                        <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => exportListJson(list)}>
                          <Download size={13} /> Export JSON
                        </button>
                        <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => exportListCsv(list)}>
                          <Download size={13} /> Export CSV
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
