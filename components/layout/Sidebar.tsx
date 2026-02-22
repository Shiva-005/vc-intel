"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, BookMarked, Search, Layers, Zap } from "lucide-react";

const nav = [
  { href: "/companies", icon: Building2, label: "Companies" },
  { href: "/lists", icon: Layers, label: "My Lists" },
  { href: "/saved", icon: BookMarked, label: "Saved Searches" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: "var(--bg-sidebar)",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid var(--sidebar-border)",
        padding: "0 0 16px 0",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "20px 20px 16px",
          borderBottom: "1px solid var(--sidebar-border)",
          marginBottom: 8,
        }}
      >
        <Link href="/companies" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Zap size={16} color="white" />
            </div>
            <div>
              <div
                style={{
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                }}
              >
                VC Intel
              </div>
              <div style={{ color: "var(--sidebar-text)", fontSize: 11 }}>
                Intelligence Platform
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "4px 12px" }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.25)",
            padding: "8px 8px 4px",
          }}
        >
          Navigate
        </div>
        {nav.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 8,
                marginBottom: 2,
                textDecoration: "none",
                background: isActive ? "var(--sidebar-bg-active)" : "transparent",
                color: isActive ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
                fontSize: 14,
                fontWeight: isActive ? 500 : 400,
                transition: "all 0.1s",
              }}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "12px 20px 0",
          borderTop: "1px solid var(--sidebar-border)",
        }}
      >
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
          VC Intel v0.1 · MVP
        </div>
      </div>
    </aside>
  );
}
