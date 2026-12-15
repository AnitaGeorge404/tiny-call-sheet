import { describe, expect, it } from 'vitest';
import type { CallSheet } from '../types';
import {
  buildTimeline,
  formatShootDate,
  formatTime,
  parseTimeToMinutes,
} from '../utils/timeline';

describe('timeline utilities', () => {
  it('parses valid 24h times and handles invalid values safely', () => {
    expect(parseTimeToMinutes('06:30')).toBe(390);
    expect(parseTimeToMinutes('23:45')).toBe(1425);
    expect(parseTimeToMinutes('')).toBe(9999);
    expect(parseTimeToMinutes('25:99')).toBe(9999);
  });

  it('formats times in 12h and 24h clock modes', () => {
    expect(formatTime('00:05', '12h')).toBe('12:05 AM');
    expect(formatTime('06:30', '12h')).toBe('6:30 AM');
    expect(formatTime('12:00', '12h')).toBe('12:00 PM');
    expect(formatTime('17:45', '12h')).toBe('5:45 PM');
    expect(formatTime('06:30', '24h')).toBe('06:30');
    expect(formatTime('', '12h')).toBe('TBD');
  });

  it('formats shoot dates consistently without timezone drift', () => {
    expect(formatShootDate('2026-12-18')).toBe('Fri, Dec 18, 2026');
  });

  it('sorts general call, cast, and scenes in strict time order with deterministic ties', () => {
    const sheet: CallSheet = {
      shoot: {
        title: 'Test Shoot',
        date: '2026-12-18',
        location: 'Stage 4',
        generalCallTime: '07:00',
      },
      cast: [
        { id: 'c1', name: 'Zoe', character: 'Pilot', callTime: '09:00' },
        { id: 'c2', name: 'Alex', character: 'Lead', callTime: '07:00' },
      ],
      scenes: [
        { id: 's1', sceneNumber: '10', description: 'Finale', time: '14:00' },
        { id: 's2', sceneNumber: '2', description: 'Opening', time: '07:00' },
        { id: 's3', sceneNumber: '4A', description: 'No time yet', time: '' },
      ],
    };

    const timeline = buildTimeline(sheet);

    expect(timeline.map((item) => item.id)).toEqual([
      'general-call', // 07:00 general first
      'cast-c2', // 07:00 cast second
      'scene-s2', // 07:00 scene third
      'cast-c1', // 09:00
      'scene-s1', // 14:00
      'scene-s3', // TBD last
    ]);
  });
});
