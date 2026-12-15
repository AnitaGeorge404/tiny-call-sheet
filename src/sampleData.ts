import type { CallSheet } from './types';

export const SAMPLE_CALL_SHEET: CallSheet = {
  shoot: {
    title: 'Night Diner — Day 2',
    date: '2026-12-18',
    location: 'Mel’s Classic Diner · 2165 Lombard St, SF',
    generalCallTime: '06:30',
  },
  cast: [
    {
      id: 'cast-1',
      name: 'Maya Lin',
      character: 'Detective Park',
      callTime: '07:00',
    },
    {
      id: 'cast-2',
      name: 'Sam Rivera',
      character: 'Leo (Line Cook)',
      callTime: '07:45',
    },
    {
      id: 'cast-3',
      name: 'Elena Brooks',
      character: 'Witness in Booth 4',
      callTime: '09:30',
    },
  ],
  scenes: [
    {
      id: 'scene-1',
      sceneNumber: '4A',
      description: 'EXT. DINER ALLEY — Park arrives in the rain',
      time: '08:00',
    },
    {
      id: 'scene-2',
      sceneNumber: '5',
      description: 'INT. DINER COUNTER — Leo hands over the receipt',
      time: '09:15',
    },
    {
      id: 'scene-3',
      sceneNumber: '7B',
      description: 'INT. BOOTH 4 — Tense confrontation over coffee',
      time: '10:45',
    },
    {
      id: 'scene-4',
      sceneNumber: '12',
      description: 'EXT. PARKING LOT — Tail lights vanish into fog',
      time: '13:30',
    },
  ],
};

export function createEmptyCallSheet(): CallSheet {
  const today = new Date().toISOString().slice(0, 10);
  return {
    shoot: {
      title: '',
      date: today,
      location: '',
      generalCallTime: '07:00',
    },
    scenes: [],
    cast: [],
  };
}
