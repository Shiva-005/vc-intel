"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import companiesData from "@/data/companies.json";
import type { Company } from "@/lib/types";

export function TopBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const companies = companiesData as Company[];
  const results = query.length > 1
    ? companies.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.sector.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && e.target === document.body) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      style={{
        height: 56,
        background: "var(--bg-card)",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 16,
        position: "relative",
        zIndex: 50,
      }}
    >
      {/* Search */}
      <div style={{ position: "relative", width: 360, flexShrink: 0 }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 10,
              color: "var(--text-muted)",
              pointerEvents: "none",
            }}
          />
          <input
            ref={inputRef}
            className="input"
            style={{ paddingLeft: 32, paddingRight: query ? 32 : 12 }}
            placeholder='Search companies… ("/" to focus)'
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
          {query && (
            <button
              onClick={() => { setQuery(""); setOpen(false); }}
              style={{
                position: "absolute",
                right: 8,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                padding: 2,
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && results.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              left: 0,
              right: 0,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              boxShadow: "var(--shadow-lg)",
              overflow: "hidden",
              zIndex: 100,
            }}
          >
            {results.map((company) => (
              <button
                key={company.id}
                onClick={() => {
                  router.push(`/companies/${company.id}`);
                  setQuery("");
                  setOpen(false);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 14px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.1s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div
                  className="logo-avatar"
                  style={{ width: 28, height: 28, fontSize: 12, flexShrink: 0 }}
                >
                  {company.logo}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                    {company.name}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {company.sector} · {company.stage}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ flex: 1 }} />

      <div
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          background: "var(--bg)",
          border: "1px solid var(--border)",
          borderRadius: 6,
          padding: "3px 8px",
          fontFamily: "var(--font-mono)",
        }}
      >
        /
      </div>
    </header>
  );
}
