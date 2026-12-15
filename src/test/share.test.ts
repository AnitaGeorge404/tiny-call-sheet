import { describe, expect, it } from 'vitest';
import { SAMPLE_CALL_SHEET } from '../sampleData';
import {
  buildShareUrl,
  decodeCallSheetFromToken,
  encodeCallSheetToToken,
  readSharedCallSheetFromUrl,
} from '../utils/share';

describe('share URL codec', () => {
  it('round-trips a call sheet cleanly including Unicode characters', () => {
    const sheet = {
      ...SAMPLE_CALL_SHEET,
      shoot: {
        ...SAMPLE_CALL_SHEET.shoot,
        title: 'Café Night — Take #2 🎬',
      },
    };

    const token = encodeCallSheetToToken(sheet);
    const decoded = decodeCallSheetFromToken(token);

    expect(decoded).toEqual(sheet);
  });

  it('builds and parses a full shareable URL query string', () => {
    const url = buildShareUrl(
      SAMPLE_CALL_SHEET,
      'https://anitageorge404.github.io/tiny-call-sheet/',
    );
    const parsedUrl = new URL(url);
    const decoded = readSharedCallSheetFromUrl(parsedUrl.search);

    expect(decoded).toEqual(SAMPLE_CALL_SHEET);
  });

  it('returns null on corrupted or empty tokens', () => {
    expect(decodeCallSheetFromToken('')).toBeNull();
    expect(decodeCallSheetFromToken('not-valid-compressed-payload!')).toBeNull();
    expect(readSharedCallSheetFromUrl('?s=garbage')).toBeNull();
  });
});
