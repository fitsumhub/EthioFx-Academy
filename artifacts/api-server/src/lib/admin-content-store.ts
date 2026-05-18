export type AdminContentType =
  | "module"
  | "lesson"
  | "library"
  | "signal"
  | "badge"
  | "premium_plan";

export type AdminContentStatus = "draft" | "published" | "archived";

export type AdminContentItem = {
  id: string;
  type: AdminContentType;
  name: string;
  status: AdminContentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

const store: AdminContentItem[] = [
  {
    id: "content-module-001",
    type: "module",
    name: "Forex Fundamentals",
    status: "published",
    notes: "Core onboarding module",
    createdAt: "2026-01-10T10:00:00.000Z",
    updatedAt: "2026-04-20T10:00:00.000Z",
  },
  {
    id: "content-signal-001",
    type: "signal",
    name: "London Session Sample Signal",
    status: "draft",
    notes: "Pending QA review",
    createdAt: "2026-02-01T12:00:00.000Z",
    updatedAt: "2026-04-25T14:00:00.000Z",
  },
  {
    id: "content-library-notes-001",
    type: "library",
    name: "Correlation & exposure matrix (PDF note)",
    status: "published",
    notes: "Premium-only quicksheet; linked from Risk module lesson 4.",
    createdAt: "2026-03-05T09:00:00.000Z",
    updatedAt: "2026-05-02T09:00:00.000Z",
  },
  {
    id: "content-library-notes-002",
    type: "library",
    name: "London–NY overlap playbook",
    status: "published",
    notes: "Free note; verify Amharic glossary matches mobile copy.",
    createdAt: "2026-03-06T09:00:00.000Z",
    updatedAt: "2026-05-01T11:00:00.000Z",
  },
  {
    id: "content-library-notes-003",
    type: "library",
    name: "Prop firm evaluation tips sheet",
    status: "draft",
    notes: "Legal reviewed disclaimers; awaiting final PDF export.",
    createdAt: "2026-04-10T08:00:00.000Z",
    updatedAt: "2026-04-30T16:00:00.000Z",
  },
  {
    id: "content-lesson-video-001",
    type: "lesson",
    name: "Fibonacci retracements (library video)",
    status: "published",
    notes: "Thumbnail on CDN; Vimeo backup URL mirrored in admin Videos.",
    createdAt: "2026-03-12T11:00:00.000Z",
    updatedAt: "2026-05-03T08:00:00.000Z",
  },
  {
    id: "content-lesson-video-002",
    type: "lesson",
    name: "Asian range breakout drill",
    status: "published",
    notes: "Premium; pair with technical module homework.",
    createdAt: "2026-03-18T14:00:00.000Z",
    updatedAt: "2026-05-03T07:30:00.000Z",
  },
  {
    id: "content-lesson-video-003",
    type: "lesson",
    name: "Journaling that actually helps",
    status: "published",
    notes: "Cross-link from psychology module capstone.",
    createdAt: "2026-03-22T10:00:00.000Z",
    updatedAt: "2026-05-02T18:00:00.000Z",
  },
  {
    id: "content-lesson-video-004",
    type: "lesson",
    name: "Fundamentals for FX traders (long-form)",
    status: "draft",
    notes: "Replace placeholder YouTube URL before publish.",
    createdAt: "2026-04-01T09:00:00.000Z",
    updatedAt: "2026-04-28T09:00:00.000Z",
  },
  {
    id: "content-premium-plan-001",
    type: "premium_plan",
    name: "Lifetime bundle · library + webinars",
    status: "published",
    notes: "Marketing copy synced with mobile PREMIUM_BENEFITS.",
    createdAt: "2026-01-15T09:00:00.000Z",
    updatedAt: "2026-04-15T09:00:00.000Z",
  },
];

function nextId(): string {
  return `content-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function listAdminContent(): AdminContentItem[] {
  return [...store].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createAdminContent(input: {
  type: AdminContentType;
  name: string;
  status: AdminContentStatus;
  notes?: string | null;
}): AdminContentItem {
  const now = new Date().toISOString();
  const item: AdminContentItem = {
    id: nextId(),
    type: input.type,
    name: input.name,
    status: input.status,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  };
  store.unshift(item);
  return item;
}

export function updateAdminContent(
  id: string,
  patch: Partial<Pick<AdminContentItem, "type" | "name" | "status" | "notes">>,
): AdminContentItem | null {
  const idx = store.findIndex((x) => x.id === id);
  if (idx < 0) return null;
  const prev = store[idx];
  const next: AdminContentItem = {
    ...prev,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store[idx] = next;
  return next;
}

export function deleteAdminContent(id: string): boolean {
  const idx = store.findIndex((x) => x.id === id);
  if (idx < 0) return false;
  store.splice(idx, 1);
  return true;
}
