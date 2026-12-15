import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Scene, TimeFormat } from '../types';
import { createId, formatTime, parseTimeToMinutes } from '../utils/timeline';

interface SceneListEditorProps {
  scenes: Scene[];
  timeFormat: TimeFormat;
  onAdd: (scene: Scene) => void;
  onUpdate: (scene: Scene) => void;
  onRemove: (id: string) => void;
}

export function SceneListEditor({
  scenes,
  timeFormat,
  onAdd,
  onUpdate,
  onRemove,
}: SceneListEditorProps) {
  const [sceneNumber, setSceneNumber] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState('08:00');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Scene | null>(null);

  const sortedScenes = [...scenes].sort(
    (a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time),
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!sceneNumber.trim() && !description.trim()) return;

    onAdd({
      id: createId('scene'),
      sceneNumber: sceneNumber.trim() || String(scenes.length + 1),
      description: description.trim(),
      time,
    });

    setSceneNumber('');
    setDescription('');
  }

  function startEdit(scene: Scene) {
    setEditingId(scene.id);
    setDraft({ ...scene });
  }

  function saveEdit() {
    if (!draft) return;
    onUpdate({
      ...draft,
      sceneNumber: draft.sceneNumber.trim() || '1',
      description: draft.description.trim(),
    });
    setEditingId(null);
    setDraft(null);
  }

  return (
    <section className="editor-card" aria-labelledby="scenes-heading">
      <div className="section-header">
        <h2 id="scenes-heading">Scenes ({scenes.length})</h2>
        <span className="section-hint">Sorted automatically by time</span>
      </div>

      <form className="inline-add-form" onSubmit={handleSubmit}>
        <div className="add-row-pair">
          <div className="field field-compact">
            <label htmlFor="scene-number-input">Scene #</label>
            <input
              id="scene-number-input"
              type="text"
              value={sceneNumber}
              placeholder="4A"
              onChange={(e) => setSceneNumber(e.target.value)}
            />
          </div>

          <div className="field field-time">
            <label htmlFor="scene-time-input">Scene Time</label>
            <input
              id="scene-time-input"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        <div className="add-row-action">
          <div className="field field-grow">
            <label htmlFor="scene-desc-input">Short Description</label>
            <input
              id="scene-desc-input"
              type="text"
              value={description}
              placeholder="EXT. DINER ALLEY — Park arrives in the rain"
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-add">
            <Plus size={16} aria-hidden="true" />
            Add Scene
          </button>
        </div>
      </form>

      {sortedScenes.length > 0 && (
        <ul className="item-list" aria-label="Added scenes">
          {sortedScenes.map((scene) => {
            const isEditing = editingId === scene.id && draft !== null;

            if (isEditing && draft) {
              return (
                <li key={scene.id} className="item-row item-row-editing">
                  <div className="edit-inline-grid">
                    <input
                      aria-label="Edit scene number"
                      type="text"
                      value={draft.sceneNumber}
                      onChange={(e) =>
                        setDraft({ ...draft, sceneNumber: e.target.value })
                      }
                    />
                    <input
                      aria-label="Edit scene time"
                      type="time"
                      value={draft.time}
                      onChange={(e) =>
                        setDraft({ ...draft, time: e.target.value })
                      }
                    />
                    <input
                      aria-label="Edit scene description"
                      className="edit-span-full"
                      type="text"
                      value={draft.description}
                      onChange={(e) =>
                        setDraft({ ...draft, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn-confirm"
                      aria-label={`Save scene ${draft.sceneNumber}`}
                      onClick={saveEdit}
                    >
                      <Check size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Cancel scene edit"
                      onClick={() => {
                        setEditingId(null);
                        setDraft(null);
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </li>
              );
            }

            return (
              <li key={scene.id} className="item-row">
                <span className="item-time mono">
                  {formatTime(scene.time, timeFormat)}
                </span>
                <div className="item-main">
                  <strong>Scene {scene.sceneNumber}</strong>
                  <span className="item-sub">
                    {scene.description || 'No description'}
                  </span>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit scene ${scene.sceneNumber}`}
                    onClick={() => startEdit(scene)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    aria-label={`Remove scene ${scene.sceneNumber}`}
                    onClick={() => onRemove(scene.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
