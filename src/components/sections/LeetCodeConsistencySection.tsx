import { loadLeetCodeTelemetry, type LeetCodeTelemetry } from "@/lib/leetcode";
import { LeetCodeSectionClient } from "./LeetCodeSectionClient";

interface LeetCodeConsistencySectionProps {
  data?: LeetCodeTelemetry;
}

export async function LeetCodeConsistencySection({
  data,
}: LeetCodeConsistencySectionProps = {}) {
  const telemetry = data ?? (await loadLeetCodeTelemetry());
  return <LeetCodeSectionClient data={telemetry} />;
}
