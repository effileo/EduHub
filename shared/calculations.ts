/**
 * Canonical Academic Calculations for Qelem (EduHub)
 * All attendance, GPA, queue, session timing and rubric calculations
 * follow the exact documented rules.
 */

/**
 * Attendance % = attended (PRESENT + LATE) / total held sessions
 * If no sessions held yet, returns 100% by default.
 */
export function calculateAttendanceRate(attendedSessions: number, totalHeldSessions: number): number {
  if (totalHeldSessions <= 0) return 100;
  const rate = (attendedSessions / totalHeldSessions) * 100;
  return Number(rate.toFixed(1));
}

/**
 * 75% Risk Detection:
 * Triggers the student dashboard Attention Card whenever attendance falls strictly below 75.0%.
 * Exactly 75.0% is compliant (borderline/edge), < 75.0% is at risk.
 */
export function isAttendanceAtRisk(attendancePercentage: number): boolean {
  return attendancePercentage < 75.0;
}

/**
 * Current GPA Calculation:
 * Weighted average of percentage scores across graded assignments, scaled to a 4.0 scale.
 */
export function calculateWeightedGPA(
  gradedSubmissions: Array<{ score: number | null; maxScore: number; weight: number }>
): number | null {
  const valid = gradedSubmissions.filter(
    (s) => s.score !== null && s.score !== undefined && s.maxScore > 0 && s.weight > 0
  );

  if (valid.length === 0) return null;

  let totalWeightedScore = 0;
  let totalWeights = 0;

  for (const item of valid) {
    const percentage = item.score! / item.maxScore;
    totalWeightedScore += percentage * item.weight;
    totalWeights += item.weight;
  }

  if (totalWeights <= 0) return null;

  const weightedPercentage = totalWeightedScore / totalWeights;
  return Number((weightedPercentage * 4.0).toFixed(2));
}

/**
 * Code Expiry in Addis Ababa timezone:
 * A session is expired if current time is strictly past the session's expiresAt timestamp.
