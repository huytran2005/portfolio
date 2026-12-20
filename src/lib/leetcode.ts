import fs from "node:fs";
import path from "node:path";

export interface DifficultyCount {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

export interface LanguageStat {
  name: string;
  solved: number;
}

export interface HeatmapCell {
  dateKey: string; // YYYY-MM-DD (UTC+7)
  displayDate: string; // DD/MM/YYYY
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HeatmapWeek {
  weekIndex: number;
  monthLabel?: string;
  days: HeatmapCell[];
}

export interface RecentSubmission {
  id: string;
  title: string;
  titleSlug: string;
  timestamp: number; // Unix seconds
}

export interface LeetCodeTelemetry {
  username: string;
  profileUrl: string;
  source: "LIVE" | "SNAPSHOT" | "UNAVAILABLE";
  syncedAt: string;
  solved: DifficultyCount;
  streak: number;
  totalActiveDays: number;
  topLanguage: LanguageStat | null;
  languages: LanguageStat[];
  heatmapWeeks: HeatmapWeek[];
  recentAc: RecentSubmission[];
}

const DEFAULT_USERNAME = "lmaolmao20052022";
const ENDPOINT = "https://leetcode.com/graphql";
const SNAPSHOT_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "leetcode-snapshot.json"
);

const LEETCODE_QUERY = `
  query userProfileTelemetry($username: String!, $limit: Int!) {
    matchedUser(username: $username) {
      username
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        streak
        totalActiveDays
        submissionCalendar
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
    }
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
    }
  }
`;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function getLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

/**
 * Formats a UTC+7 shifted Date (where UTC getters represent ICT calendar date).
 */
function formatIctDateParts(ictDate: Date): {
  dateKey: string;
  displayDate: string;
  monthIndex: number;
} {
  const y = ictDate.getUTCFullYear();
  const m = ictDate.getUTCMonth() + 1;
  const d = ictDate.getUTCDate();
  const mm = String(m).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return {
    dateKey: `${y}-${mm}-${dd}`,
    displayDate: `${dd}/${mm}/${y}`,
    monthIndex: m - 1,
  };
}

function build52WeekHeatmap(
  rawCalendarJson: string | undefined,
  anchorIso: string
): HeatmapWeek[] {
  const dayCounts = new Map<string, number>();

  if (rawCalendarJson) {
    try {
      const parsed = JSON.parse(rawCalendarJson) as Record<string, number>;
      for (const [tsStr, cnt] of Object.entries(parsed)) {
        const unixSec = Number(tsStr);
        const count = Number(cnt);
        if (!Number.isFinite(unixSec) || !Number.isFinite(count)) continue;
        // Shift to UTC+7 (Vietnam time)
        const ictDate = new Date((unixSec + 7 * 3600) * 1000);
        const { dateKey } = formatIctDateParts(ictDate);
        dayCounts.set(dateKey, (dayCounts.get(dateKey) ?? 0) + count);
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  const anchorMs = Date.parse(anchorIso) || Date.now();
  const ictAnchor = new Date(anchorMs + 7 * 3600 * 1000);
  ictAnchor.setUTCHours(0, 0, 0, 0);

  // Align grid to 52 full weeks ending on the Saturday of anchor week
  const endDayOfWeek = ictAnchor.getUTCDay(); // 0=Sun..6=Sat
  const endSaturday = new Date(ictAnchor);
  endSaturday.setUTCDate(ictAnchor.getUTCDate() + (6 - endDayOfWeek));

  const startSunday = new Date(endSaturday);
  startSunday.setUTCDate(endSaturday.getUTCDate() - (52 * 7 - 1));

  const weeks: HeatmapWeek[] = [];
  let lastLabeledMonth = -1;

  for (let w = 0; w < 52; w += 1) {
    const days: HeatmapCell[] = [];
    let monthLabel: string | undefined;

    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(startSunday);
      cellDate.setUTCDate(startSunday.getUTCDate() + w * 7 + d);
      const { dateKey, displayDate, monthIndex } = formatIctDateParts(cellDate);
      const count = dayCounts.get(dateKey) ?? 0;

      if (d === 0 && monthIndex !== lastLabeledMonth) {
        monthLabel = MONTH_NAMES[monthIndex];
        lastLabeledMonth = monthIndex;
      }

      days.push({
        dateKey,
        displayDate,
        count,
        level: getLevel(count),
      });
    }

    weeks.push({ weekIndex: w, monthLabel, days });
  }

  return weeks;
}

interface RawPayload {
  username?: string;
  syncedAt?: string;
  matchedUser?: {
    username?: string;
    submitStatsGlobal?: {
      acSubmissionNum?: Array<{ difficulty?: string; count?: number }>;
    };
    userCalendar?: {
      streak?: number;
      totalActiveDays?: number;
      submissionCalendar?: string;
    };
    languageProblemCount?: Array<{
      languageName?: string;
      problemsSolved?: number;
    }>;
  };
  recentAcSubmissionList?: Array<{
    id?: string;
    title?: string;
    titleSlug?: string;
    timestamp?: string | number;
  }>;
}

function normalizeTelemetry(
  payload: RawPayload,
  username: string,
  source: "LIVE" | "SNAPSHOT",
  syncedAt: string
): LeetCodeTelemetry | null {
  const user = payload.matchedUser;
  if (!user) return null;

  const acNums = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const getDiffCount = (diff: string) =>
    acNums.find((x) => x.difficulty === diff)?.count ?? 0;

  const languages: LanguageStat[] = (user.languageProblemCount ?? [])
    .filter((l) => l.languageName && typeof l.problemsSolved === "number")
    .map((l) => ({
      name: String(l.languageName),
      solved: Number(l.problemsSolved),
    }))
    .sort((a, b) => b.solved - a.solved);

  const recentAc: RecentSubmission[] = (payload.recentAcSubmissionList ?? [])
    .filter((item) => item.title && item.titleSlug && item.timestamp)
    .slice(0, 5)
    .map((item) => ({
      id: String(item.id ?? item.titleSlug),
      title: String(item.title),
      titleSlug: String(item.titleSlug),
      timestamp: Number(item.timestamp),
    }))
    .filter((item) => Number.isFinite(item.timestamp));

  return {
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    source,
    syncedAt,
    solved: {
      all: getDiffCount("All"),
      easy: getDiffCount("Easy"),
      medium: getDiffCount("Medium"),
      hard: getDiffCount("Hard"),
    },
    streak: user.userCalendar?.streak ?? 0,
    totalActiveDays: user.userCalendar?.totalActiveDays ?? 0,
    topLanguage: languages[0] ?? null,
    languages,
    heatmapWeeks: build52WeekHeatmap(
      user.userCalendar?.submissionCalendar,
      syncedAt
    ),
    recentAc,
  };
}

/**
 * Build-time loader fetching LeetCode GraphQL telemetry during `next build`
 * (`output: "export"`), falling back gracefully to `src/data/leetcode-snapshot.json`
 * if blocked or rate-limited.
 */
export async function loadLeetCodeTelemetry(): Promise<LeetCodeTelemetry> {
  const username = process.env.LEETCODE_USERNAME || DEFAULT_USERNAME;
  const profileUrl = `https://leetcode.com/u/${username}/`;

  // 1. Attempt build-time GraphQL fetch (up to 2 attempts for CI resilience)
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://leetcode.com",
          Referer: profileUrl,
          "User-Agent": "Mozilla/5.0 (compatible; PortfolioTelemetry/1.0)",
        },
        body: JSON.stringify({
          query: LEETCODE_QUERY,
          variables: { username, limit: 5 },
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          data?: RawPayload;
          errors?: unknown;
        };
        if (json.data?.matchedUser) {
          const normalized = normalizeTelemetry(
            json.data,
            username,
            "LIVE",
            new Date().toISOString()
          );
          if (normalized) return normalized;
        }
      }
    } catch {
      // Network timeout, offline build, or LeetCode rate-limit -> retry or fall back
    }
  }

  // 2. Graceful fallback to local snapshot synced via `scripts/sync-leetcode.mjs`
  try {
    if (fs.existsSync(SNAPSHOT_PATH)) {
      const raw = fs.readFileSync(SNAPSHOT_PATH, "utf-8");
      const snapshot = JSON.parse(raw) as RawPayload;
      if (snapshot.username === username && snapshot.matchedUser) {
        const normalized = normalizeTelemetry(
          snapshot,
          username,
          "SNAPSHOT",
          snapshot.syncedAt || new Date().toISOString()
        );
        if (normalized) return normalized;
      }
    }
  } catch {
    // Ignore invalid snapshot file
  }

  // 3. Clean unavailable state (zero fabricated metrics)
  return {
    username,
    profileUrl,
    source: "UNAVAILABLE",
    syncedAt: "",
    solved: { all: 0, easy: 0, medium: 0, hard: 0 },
    streak: 0,
    totalActiveDays: 0,
    topLanguage: null,
    languages: [],
    heatmapWeeks: [],
    recentAc: [],
  };
}
