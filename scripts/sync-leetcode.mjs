import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.LEETCODE_USERNAME || "lmaolmao20052022";
const ENDPOINT = "https://leetcode.com/graphql";
const OUTPUT_PATH = path.join(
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

async function syncLeetCode() {
  console.log(`Fetching LeetCode telemetry for "${USERNAME}"...`);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: `https://leetcode.com/u/${USERNAME}/`,
      "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
    },
    body: JSON.stringify({
      query: LEETCODE_QUERY,
      variables: { username: USERNAME, limit: 5 },
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`LeetCode HTTP ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  if (json.errors && !json.data?.matchedUser) {
    throw new Error(`GraphQL error: ${JSON.stringify(json.errors)}`);
  }

  if (!json.data?.matchedUser) {
    throw new Error(`User "${USERNAME}" not found or profile unavailable.`);
  }

  const snapshot = {
    username: USERNAME,
    syncedAt: new Date().toISOString(),
    matchedUser: json.data.matchedUser,
    recentAcSubmissionList: Array.isArray(json.data.recentAcSubmissionList)
      ? json.data.recentAcSubmissionList
      : [],
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf-8");

  const acNums = snapshot.matchedUser.submitStatsGlobal?.acSubmissionNum ?? [];
  const total = acNums.find((x) => x.difficulty === "All")?.count ?? 0;
  console.log(
    `Saved snapshot to src/data/leetcode-snapshot.json | Total Solved: ${total} | Streak: ${
      snapshot.matchedUser.userCalendar?.streak ?? 0
    } | Active Days: ${
      snapshot.matchedUser.userCalendar?.totalActiveDays ?? 0
    } | Recent AC: ${snapshot.recentAcSubmissionList.length}`
  );
}

syncLeetCode().catch((err) => {
  console.error("Failed to sync LeetCode:", err.message);
  process.exit(1);
});
