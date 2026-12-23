// Search text and filters shared by every list page, kept in the page address.
export type ListSearch = { q?: string; f?: string; g?: string };

export function listSearch(search: Record<string, unknown>): ListSearch {
  const out: ListSearch = {};
  for (const key of ["q", "f", "g"] as const) {
    const value = search[key];
    if (typeof value === "string" && value !== "" && value !== "all") out[key] = value;
  }
  return out;
}

export function mergeSearch(prev: ListSearch, patch: ListSearch): ListSearch {
  return listSearch({ ...prev, ...patch });
}

export function matches(q: string | undefined, ...values: string[]): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  return values.some((v) => v.toLowerCase().includes(needle));
}

export function pageHead(title: string, description: string) {
  const full = `${title} · SV InfoTech Placement CRM`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
