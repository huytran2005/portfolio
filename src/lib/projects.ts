import fs from "node:fs";
import path from "node:path";

export interface ProjectFile {
  name: string;
  url: string;
  type: string;
  isPreviewable: boolean;
}

export interface ProjectWeek {
  week: string;
  date: string;
  work: string;
  challenges: string;
  image: string;
  files: ProjectFile[];
}

export interface ProjectRecord {
  id: string;
  num: string;
  badge: string;
  title: string;
  problem: string;
  summary: string;
  status: string;
  constructionState: "in-progress" | "completed";
  progressPercent: number;
  previewImage?: string;
  tags: string[];
  link: string;
  repoUrl?: string;
  demoUrl?: string;
  highlights: string[];
  weeksLogged: number;
  deliverablesCount: number;
  weeks: ProjectWeek[];
}

const PREVIEWABLE_FILE_TYPES = new Set([
  "PDF",
  "HTML",
  "HTM",
  "PNG",
  "JPG",
  "JPEG",
  "WEBP",
  "SVG",
  "TXT",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function isSafeUrl(url: string): boolean {
  if (!url) return false;
  return !/^\s*(javascript|vbscript|data):/i.test(url);
}

function normalizeFile(raw: unknown): ProjectFile | null {
  if (!isRecord(raw)) return null;
  const url = asString(raw.url);
  if (!isSafeUrl(url)) return null;

  const rawType = asString(raw.type);
  const inferredExt = url.split(".").pop()?.split("?")[0] ?? "FILE";
  const type = (rawType || inferredExt).toUpperCase();
  const isExternal = /^https?:\/\//i.test(url);

  return {
    name: asString(raw.name, url.split("/").pop() ?? "Deliverable"),
    url,
    type,
    isPreviewable: isExternal || PREVIEWABLE_FILE_TYPES.has(type),
  };
}

function normalizeWeek(raw: unknown): ProjectWeek | null {
  if (!isRecord(raw)) return null;
  const rawFiles = Array.isArray(raw.files) ? raw.files : [];
  const files = rawFiles
    .map(normalizeFile)
    .filter((f): f is ProjectFile => f !== null);

  const image = asString(raw.image);

  return {
    week: asString(raw.week, "WEEK"),
    date: asString(raw.date),
    work: asString(raw.work),
    challenges: asString(raw.challenges),
    image: isSafeUrl(image) ? image : "",
    files,
  };
}

function normalizeTags(rawTags: unknown): string[] {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map((t) => asString(t))
      .filter(Boolean);
  }
  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeProject(raw: unknown): ProjectRecord | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id);
  const title = asString(raw.title);
  if (!id || !title) return null;

  const summary = asString(raw.summary);
  const rawWeeks = Array.isArray(raw.weeks) ? raw.weeks : [];
  const weeks = rawWeeks
    .map(normalizeWeek)
    .filter((w): w is ProjectWeek => w !== null);

  const deliverablesCount = weeks.reduce((acc, w) => acc + w.files.length, 0);
  const rawHighlights = Array.isArray(raw.highlights)
    ? raw.highlights.map((h) => asString(h)).filter(Boolean)
    : [];

  const linkRaw = asString(raw.link);
  const link = isSafeUrl(linkRaw) ? linkRaw : "";
  const repoRaw = asString(raw.repoUrl);
  const demoRaw = asString(raw.demoUrl);

  const previewRaw = asString(raw.previewImage);
  const rawState = asString(raw.constructionState);
  const constructionState: "in-progress" | "completed" =
    rawState === "completed" ? "completed" : "in-progress";
  const progressPercent =
    typeof raw.progressPercent === "number" &&
    Number.isFinite(raw.progressPercent)
      ? Math.max(0, Math.min(100, raw.progressPercent))
      : 22;

  const fallbackProblem = summary.split(".")[0]?.trim() || summary;

  return {
    id,
    num: asString(raw.num, "01"),
    badge: asString(raw.badge, "PROJECT"),
    title,
    problem: asString(raw.problem, fallbackProblem),
    summary,
    status: asString(raw.status, `${weeks.length} Weeks Logged`),
    constructionState,
    progressPercent,
    previewImage:
      previewRaw && isSafeUrl(previewRaw) ? previewRaw : undefined,
    tags: normalizeTags(raw.tags),
    link,
    repoUrl: repoRaw && isSafeUrl(repoRaw) ? repoRaw : undefined,
    demoUrl: demoRaw && isSafeUrl(demoRaw) ? demoRaw : undefined,
    highlights: rawHighlights,
    weeksLogged: weeks.length,
    deliverablesCount,
    weeks,
  };
}

/**
 * Server-only loader reading data/projects.json directly at build time
 * so Pages CMS continues editing the single root JSON file.
 */
export function loadProjects(): ProjectRecord[] {
  const filePath = path.join(process.cwd(), "data", "projects.json");
  const rawText = fs.readFileSync(filePath, "utf-8");
  const parsed: unknown = JSON.parse(rawText);

  if (!isRecord(parsed) || !Array.isArray(parsed.projects)) {
    throw new Error("Invalid data/projects.json schema: expected { projects: [] }");
  }

  return parsed.projects
    .map(normalizeProject)
    .filter((p): p is ProjectRecord => p !== null);
}
