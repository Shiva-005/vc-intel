export interface Company {
  id: string;
  name: string;
  website: string;
  sector: string;
  stage: string;
  location: string;
  founded: number | null;
  employees: string | null;
  description: string;
  tags: string[];
  funding: string | null;
  lastRound: string | null;
  investors: string[];
  founders: string[];
  categories: string[];
  signals: string[];
  logo: string;
  logoUrl: string | null;
  // ETL metadata
  _sources?: string[];
  _enrichedAt?: string;
}

export interface EnrichmentResult {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  signals: string[];
  sources: string[];
  timestamp: string;
}

export interface Note {
  id: string;
  companyId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyList {
  id: string;
  name: string;
  description: string;
  companyIds: string[];
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: {
    sector?: string;
    stage?: string;
    sortBy?: string;
    sortDir?: string;
  };
  createdAt: string;
}
