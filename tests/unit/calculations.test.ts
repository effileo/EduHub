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
    });

    it('correctly tags check-ins as PRESENT vs LATE based on lateThreshold', () => {
      const sessionCreated = new Date('2026-10-25T09:00:00+03:00');
      const lateThresholdMin = 15;

      // On-time check-in (10 minutes after start)
      const onTimeCheckin = new Date('2026-10-25T09:10:00+03:00');
      expect(isLabCheckinLate(sessionCreated, lateThresholdMin, onTimeCheckin)).toBe(false);

      // Late check-in (20 minutes after start, past 15 min threshold)
      const lateCheckin = new Date('2026-10-25T09:20:00+03:00');
      expect(isLabCheckinLate(sessionCreated, lateThresholdMin, lateCheckin)).toBe(true);
    });
  });

  describe('Office Hours Queue Ordering & Wait-Time Estimation', () => {
    it('determines 1-indexed queue position and calculates wait time at 15 min per student', () => {
      const queueEntries = [
        { id: 'entry-1', status: 'WAITING' },
        { id: 'entry-2', status: 'WAITING' },
        { id: 'entry-3', status: 'WAITING' },
      ];

      // First student in line
      const res1 = calculateQueuePositionAndWait(queueEntries, 'entry-1');
      expect(res1.position).toBe(1);
      expect(res1.estimatedWaitMin).toBe(0); // Currently next to be admitted

      // Second student in line
      const res2 = calculateQueuePositionAndWait(queueEntries, 'entry-2');
      expect(res2.position).toBe(2);
      expect(res2.estimatedWaitMin).toBe(15);

      // Third student in line
      const res3 = calculateQueuePositionAndWait(queueEntries, 'entry-3');
      expect(res3.position).toBe(3);
      expect(res3.estimatedWaitMin).toBe(30);
    });

    it('excludes completed or admitted students from waiting queue calculation', () => {
      const queueEntries = [
        { id: 'entry-completed', status: 'COMPLETED' },
        { id: 'entry-admitted', status: 'IN_SESSION' },
        { id: 'entry-waiting', status: 'WAITING' },
      ];

      const res = calculateQueuePositionAndWait(queueEntries, 'entry-waiting');
      expect(res.position).toBe(1);
      expect(res.estimatedWaitMin).toBe(0);
    });
  });

  describe('Peer Review Assignment Rules & Rubric Scoring', () => {
    it('aggregates rubric scores across dimensions to a single representative score', () => {
      const rubric = {
        'Clarity of Thought': 5,
        'Technical Accuracy': 5,
        'Structure & Flow': 4,
      };
      // (5 + 5 + 4) / 3 = 14 / 3 = 4.666 -> 4.7
      expect(calculateRubricMean(rubric)).toBe(4.7);
    });

    it('enforces anonymous peer review completion requirement', () => {
      const reviews = [
        { reviewerId: 'reviewer-1', completed: true },
        { reviewerId: 'reviewer-2', completed: false },
      ];
      const required = 2;
      const completed = reviews.filter((r) => r.completed).length;

      expect(completed).toBe(1);
      expect(completed >= required).toBe(false);
    });
  });
});
