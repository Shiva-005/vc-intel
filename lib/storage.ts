import type { Note, CompanyList, SavedSearch, EnrichmentResult } from "./types";

// ─── Notes ───────────────────────────────────────────────────────────────────

export function getNotes(companyId: string): Note[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(`notes:${companyId}`);
  return raw ? JSON.parse(raw) : [];
}

export function saveNote(companyId: string, content: string): Note {
  const notes = getNotes(companyId);
  const note: Note = {
    id: crypto.randomUUID(),
    companyId,
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(note);
  localStorage.setItem(`notes:${companyId}`, JSON.stringify(notes));
  return note;
}

export function deleteNote(companyId: string, noteId: string): void {
  const notes = getNotes(companyId).filter((n) => n.id !== noteId);
  localStorage.setItem(`notes:${companyId}`, JSON.stringify(notes));
}

// ─── Lists ────────────────────────────────────────────────────────────────────

export function getLists(): CompanyList[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("lists");
  return raw ? JSON.parse(raw) : [];
}

export function saveList(list: Omit<CompanyList, "id" | "createdAt">): CompanyList {
  const lists = getLists();
  const newList: CompanyList = {
    ...list,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  lists.unshift(newList);
  localStorage.setItem("lists", JSON.stringify(lists));
  return newList;
}

export function updateList(listId: string, updates: Partial<CompanyList>): void {
  const lists = getLists().map((l) => (l.id === listId ? { ...l, ...updates } : l));
  localStorage.setItem("lists", JSON.stringify(lists));
}

export function deleteList(listId: string): void {
  const lists = getLists().filter((l) => l.id !== listId);
  localStorage.setItem("lists", JSON.stringify(lists));
}

export function addCompanyToList(listId: string, companyId: string): void {
  const lists = getLists().map((l) => {
    if (l.id === listId && !l.companyIds.includes(companyId)) {
      return { ...l, companyIds: [...l.companyIds, companyId] };
    }
    return l;
  });
  localStorage.setItem("lists", JSON.stringify(lists));
}

export function removeCompanyFromList(listId: string, companyId: string): void {
  const lists = getLists().map((l) => {
    if (l.id === listId) {
      return { ...l, companyIds: l.companyIds.filter((id) => id !== companyId) };
    }
    return l;
  });
  localStorage.setItem("lists", JSON.stringify(lists));
}

// ─── Saved Searches ───────────────────────────────────────────────────────────

export function getSavedSearches(): SavedSearch[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("savedSearches");
  return raw ? JSON.parse(raw) : [];
}

export function saveSearch(search: Omit<SavedSearch, "id" | "createdAt">): SavedSearch {
  const searches = getSavedSearches();
  const newSearch: SavedSearch = {
    ...search,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  searches.unshift(newSearch);
  localStorage.setItem("savedSearches", JSON.stringify(searches));
  return newSearch;
}

export function deleteSavedSearch(id: string): void {
  const searches = getSavedSearches().filter((s) => s.id !== id);
  localStorage.setItem("savedSearches", JSON.stringify(searches));
}

// ─── Enrichment Cache ─────────────────────────────────────────────────────────

export function getCachedEnrichment(companyId: string): EnrichmentResult | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(`enrichment:${companyId}`);
  return raw ? JSON.parse(raw) : null;
}

export function cacheEnrichment(companyId: string, result: EnrichmentResult): void {
  localStorage.setItem(`enrichment:${companyId}`, JSON.stringify(result));
}
