import { useEffect, useState } from 'react';
import {
  Check,
  Clapperboard,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CallSheetView } from './components/CallSheetView';
import { CastListEditor } from './components/CastListEditor';
import { SceneListEditor } from './components/SceneListEditor';
import { ShootDetailsForm } from './components/ShootDetailsForm';
import { SmartPasteModal } from './components/SmartPasteModal';
import { createEmptyCallSheet, SAMPLE_CALL_SHEET } from './sampleData';
import type { CallSheet, CastMember, Scene, ShootDay, TimeFormat } from './types';
import type { ParsedSchedule } from './utils/parser';
import {
  buildShareUrl,
  loadSavedCallSheet,
  readSharedCallSheetFromUrl,
  saveCallSheet,
  SHARE_PARAM,
} from './utils/share';
import './App.css';

type MobileTab = 'sheet' | 'edit';

function getInitialState(): { sheet: CallSheet; isShared: boolean } {
  const shared = readSharedCallSheetFromUrl(window.location.search);
  if (shared) {
    return { sheet: shared, isShared: true };
  }

  const saved = loadSavedCallSheet();
  if (saved) {
    return { sheet: saved, isShared: false };
  }

  return { sheet: SAMPLE_CALL_SHEET, isShared: false };
}

export function App() {
  const [initial] = useState(getInitialState);
  const [sheet, setSheet] = useState<CallSheet>(initial.sheet);
  const [isSharedPreview, setIsSharedPreview] = useState(initial.isShared);
  const [mobileTab, setMobileTab] = useState<MobileTab>(
    initial.isShared ? 'sheet' : 'sheet',
  );
  const [timeFormat, setTimeFormat] = useState<TimeFormat>('12h');
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [fallbackShareUrl, setFallbackShareUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isSharedPreview) {
      saveCallSheet(sheet);
    }
  }, [sheet, isSharedPreview]);

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  function ensureEditableMode() {
    if (!isSharedPreview) return;
    setIsSharedPreview(false);
    const url = new URL(window.location.href);
    url.searchParams.delete(SHARE_PARAM);
    window.history.replaceState({}, '', url.toString());
  }

  function updateShoot(shoot: ShootDay) {
    ensureEditableMode();
    setSheet((prev) => ({ ...prev, shoot }));
  }

  function addScene(scene: Scene) {
    ensureEditableMode();
    setSheet((prev) => ({ ...prev, scenes: [...prev.scenes, scene] }));
  }

  function updateScene(updated: Scene) {
    ensureEditableMode();
    setSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === updated.id ? updated : s)),
    }));
  }

  function removeScene(id: string) {
    ensureEditableMode();
    setSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((s) => s.id !== id),
    }));
  }

  function addCast(member: CastMember) {
    ensureEditableMode();
    setSheet((prev) => ({ ...prev, cast: [...prev.cast, member] }));
  }

  function updateCast(updated: CastMember) {
    ensureEditableMode();
    setSheet((prev) => ({
      ...prev,
      cast: prev.cast.map((c) => (c.id === updated.id ? updated : c)),
    }));
  }

  function removeCast(id: string) {
    ensureEditableMode();
    setSheet((prev) => ({
      ...prev,
      cast: prev.cast.filter((c) => c.id !== id),
    }));
  }

  function handleApplyParsed(parsed: ParsedSchedule, replaceExisting: boolean) {
    ensureEditableMode();
    setSheet((prev) => ({
      shoot: {
        title: parsed.shootUpdates.title ?? prev.shoot.title,
        date: parsed.shootUpdates.date ?? prev.shoot.date,
        location: parsed.shootUpdates.location ?? prev.shoot.location,
        generalCallTime:
          parsed.shootUpdates.generalCallTime ?? prev.shoot.generalCallTime,
      },
      scenes: replaceExisting
        ? parsed.scenes
        : [...prev.scenes, ...parsed.scenes],
      cast: replaceExisting ? parsed.cast : [...prev.cast, ...parsed.cast],
    }));
    setMobileTab('sheet');
  }

  async function handleShare() {
    const shareUrl = buildShareUrl(sheet);
    setFallbackShareUrl(null);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback('Link copied — anyone can open it');
        return;
      }
    } catch {
      // Fallback below if clipboard permission is unavailable
    }
    setFallbackShareUrl(shareUrl);
    setShareFeedback('Share link ready below');
  }

  function handleEditSharedCopy() {
    ensureEditableMode();
    saveCallSheet(sheet);
    setMobileTab('edit');
  }

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <Clapperboard size={18} />
            </span>
            <div>
              <h1>Tiny Call Sheet</h1>
              <p className="brand-sub">Shoot schedule in time order</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsPasteOpen(true)}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Smart Paste</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleShare}
            >
              {shareFeedback ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Share2 size={15} aria-hidden="true" />
              )}
              <span>{shareFeedback ? 'Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              <Printer size={15} aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {(shareFeedback || fallbackShareUrl) && (
          <div className="share-toast" role="status" aria-live="polite">
            <span>{shareFeedback}</span>
            {fallbackShareUrl && (
              <input
                type="text"
                readOnly
                value={fallbackShareUrl}
                aria-label="Shareable call sheet URL"
                onFocus={(e) => e.currentTarget.select()}
              />
            )}
          </div>
        )}

        <nav className="mobile-tabs" aria-label="View mode">
          <button
            type="button"
            className={`mobile-tab ${mobileTab === 'sheet' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('sheet')}
          >
            Call Sheet
          </button>
          <button
            type="button"
            className={`mobile-tab ${mobileTab === 'edit' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('edit')}
          >
            Edit ({sheet.scenes.length + sheet.cast.length})
          </button>
        </nav>
      </header>

      <main className="workspace">
        <div
          className={`editor-column no-print ${mobileTab === 'edit' ? 'is-mobile-visible' : 'is-mobile-hidden'}`}
        >
          <div className="editor-utility-row">
            <span className="saved-indicator">
              {isSharedPreview ? 'Shared link mode' : 'Saved in browser'}
            </span>
            <div className="utility-buttons">
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => {
                  ensureEditableMode();
                  setSheet(SAMPLE_CALL_SHEET);
                }}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Load sample
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => {
                  ensureEditableMode();
                  setSheet(createEmptyCallSheet());
                }}
              >
                <Trash2 size={13} aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <ShootDetailsForm shoot={sheet.shoot} onChange={updateShoot} />
          <SceneListEditor
            scenes={sheet.scenes}
            timeFormat={timeFormat}
            onAdd={addScene}
            onUpdate={updateScene}
            onRemove={removeScene}
          />
          <CastListEditor
            cast={sheet.cast}
            timeFormat={timeFormat}
            onAdd={addCast}
            onUpdate={updateCast}
            onRemove={removeCast}
          />
        </div>

        <div
          className={`sheet-column ${mobileTab === 'sheet' ? 'is-mobile-visible' : 'is-mobile-hidden'}`}
        >
          <CallSheetView
            sheet={sheet}
            timeFormat={timeFormat}
            onToggleTimeFormat={() =>
              setTimeFormat((prev) => (prev === '12h' ? '24h' : '12h'))
            }
            isSharedPreview={isSharedPreview}
            onEditSharedCopy={handleEditSharedCopy}
          />
        </div>
      </main>

      <SmartPasteModal
        isOpen={isPasteOpen}
        timeFormat={timeFormat}
        onClose={() => setIsPasteOpen(false)}
        onApply={handleApplyParsed}
      />
    </div>
  );
}

export default App;
