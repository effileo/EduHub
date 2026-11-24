import { describe, it, expect } from 'vitest';
import {
  calculateAttendanceRate,
  isAttendanceAtRisk,
  calculateWeightedGPA,
  isLabSessionExpired,
  isLabCheckinLate,
  calculateQueuePositionAndWait,
  calculateRubricMean,
} from '../../shared/calculations';

describe('Academic Calculations & Invariants', () => {
  describe('Attendance Percentage & 75% Risk Detection', () => {
    it('calculates attendance percentage correctly as (attended / held) * 100', () => {
      // Alex Morgan in CS301 attended 7 out of 12 sessions
      const alexRate = calculateAttendanceRate(7, 12);
      expect(alexRate).toBe(58.3);

      // Alex Morgan in MATH205 attended 9 out of 12 sessions
      const mathRate = calculateAttendanceRate(9, 12);
      expect(mathRate).toBe(75.0);

      // Abebe Bikila attended 12 out of 12 sessions (100%)
      const abebeRate = calculateAttendanceRate(12, 12);
      expect(abebeRate).toBe(100.0);

      // Zero sessions returns 100% initial rate
      expect(calculateAttendanceRate(0, 0)).toBe(100.0);
    });

    it('triggers 75% risk alert card strictly when attendance is below 75%', () => {
      // Below 75% MUST trigger warning
      expect(isAttendanceAtRisk(58.3)).toBe(true);
      expect(isAttendanceAtRisk(74.9)).toBe(true);

      // Exactly 75.0% is compliant / border edge, does NOT trigger warning
      expect(isAttendanceAtRisk(75.0)).toBe(false);

      // Above 75% is safe
      expect(isAttendanceAtRisk(83.3)).toBe(false);
      expect(isAttendanceAtRisk(100.0)).toBe(false);
    });
  });

  describe('Current GPA Calculation', () => {
    it('calculates weighted GPA on a 4.0 scale from graded assignments', () => {
      const submissions = [
        { score: 94, maxScore: 100, weight: 20 }, // 94% * 20 = 18.8
        { score: 45, maxScore: 50, weight: 10 },  // 90% * 10 = 9.0
      ];
      // Total weighted % = (18.8 + 9.0) / 30 = 27.8 / 30 = 0.9267
      // 0.9267 * 4.0 = 3.71
      const gpa = calculateWeightedGPA(submissions);
      expect(gpa).toBe(3.71);
    });

    it('returns null when no graded submissions exist', () => {
      expect(calculateWeightedGPA([])).toBeNull();
      expect(calculateWeightedGPA([{ score: null, maxScore: 100, weight: 10 }])).toBeNull();
    });

    it('handles perfect score 4.00 correctly', () => {
      const submissions = [
        { score: 100, maxScore: 100, weight: 25 },
        { score: 50, maxScore: 50, weight: 25 },
      ];
      expect(calculateWeightedGPA(submissions)).toBe(4.0);
    });
  });

  describe('Session Expiry & Late Thresholds (Addis Ababa Time)', () => {
    it('accurately identifies active vs expired sessions', () => {
      const now = new Date('2026-10-25T11:00:00+03:00');
      const activeExpiry = new Date('2026-10-25T12:30:00+03:00');
      const pastExpiry = new Date('2026-10-25T10:45:00+03:00');

      expect(isLabSessionExpired(activeExpiry, now)).toBe(false);
      expect(isLabSessionExpired(pastExpiry, now)).toBe(true);
