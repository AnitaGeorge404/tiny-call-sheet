import { describe, expect, it } from 'vitest';
import { parsePlainTextSchedule, SAMPLE_PASTE_TEXT } from '../utils/parser';

describe('plain-text schedule parser', () => {
  it('extracts shoot metadata, cast calls, and scenes from sample notes', () => {
    const result = parsePlainTextSchedule(SAMPLE_PASTE_TEXT);

    expect(result.shootUpdates).toEqual({
      title: 'Rooftop Chase — Day 3',
      date: '2026-12-20',
      location: 'Pier 27 Warehouse, San Francisco',
      generalCallTime: '06:30',
    });

    expect(result.cast).toHaveLength(3);
    expect(result.cast[0]).toMatchObject({
      name: 'Maya Lin',
      character: 'Detective Park',
      callTime: '07:00',
    });
    expect(result.cast[1]).toMatchObject({
      name: 'Sam Rivera',
      character: 'Barista',
      callTime: '07:45',
    });
    expect(result.cast[2]).toMatchObject({
      name: 'Jordan Lee',
      character: 'Security Guard',
      callTime: '09:00',
    });

    expect(result.scenes).toHaveLength(4);
    expect(result.scenes[0]).toMatchObject({
      sceneNumber: '1',
      time: '08:00',
    });
    expect(result.scenes[1]).toMatchObject({
      sceneNumber: '3A',
      description: 'INT. WAREHOUSE - Finding the ledger',
      time: '09:30',
    });
    expect(result.scenes[2]).toMatchObject({
      sceneNumber: '6',
      time: '11:15',
    });
    expect(result.scenes[3]).toMatchObject({
      sceneNumber: '9',
      time: '14:00',
    });
    expect(result.unrecognizedLines).toHaveLength(0);
  });

  it('tracks unrecognized lines without throwing', () => {
    const result = parsePlainTextSchedule('Bring umbrellas!\nScene 2 - Rainy street - 10:15');
    expect(result.scenes).toHaveLength(1);
    expect(result.unrecognizedLines).toEqual(['Bring umbrellas!']);
  });
});
