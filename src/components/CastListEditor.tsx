import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { CastMember, TimeFormat } from '../types';
import { createId, formatTime, parseTimeToMinutes } from '../utils/timeline';

interface CastListEditorProps {
  cast: CastMember[];
  timeFormat: TimeFormat;
  onAdd: (member: CastMember) => void;
  onUpdate: (member: CastMember) => void;
  onRemove: (id: string) => void;
}

export function CastListEditor({
  cast,
  timeFormat,
  onAdd,
  onUpdate,
  onRemove,
}: CastListEditorProps) {
  const [name, setName] = useState('');
  const [character, setCharacter] = useState('');
  const [callTime, setCallTime] = useState('07:00');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CastMember | null>(null);

  const sortedCast = [...cast].sort(
    (a, b) => parseTimeToMinutes(a.callTime) - parseTimeToMinutes(b.callTime),
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      id: createId('cast'),
      name: name.trim(),
      character: character.trim(),
      callTime,
    });

    setName('');
    setCharacter('');
  }

  function startEdit(member: CastMember) {
    setEditingId(member.id);
    setDraft({ ...member });
  }

  function saveEdit() {
    if (!draft || !draft.name.trim()) return;
    onUpdate({
      ...draft,
      name: draft.name.trim(),
      character: draft.character.trim(),
    });
    setEditingId(null);
    setDraft(null);
  }

  return (
    <section className="editor-card" aria-labelledby="cast-heading">
      <div className="section-header">
        <h2 id="cast-heading">Cast ({cast.length})</h2>
        <span className="section-hint">Individual actor call times</span>
      </div>

      <form className="inline-add-form" onSubmit={handleSubmit}>
        <div className="add-row-pair">
          <div className="field field-grow">
            <label htmlFor="cast-name-input">Actor Name</label>
            <input
              id="cast-name-input"
              type="text"
              value={name}
              placeholder="Maya Lin"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field field-time">
            <label htmlFor="cast-time-input">Call Time</label>
            <input
              id="cast-time-input"
              type="time"
              value={callTime}
              onChange={(e) => setCallTime(e.target.value)}
            />
          </div>
        </div>

        <div className="add-row-action">
          <div className="field field-grow">
            <label htmlFor="cast-character-input">Character</label>
            <input
              id="cast-character-input"
              type="text"
              value={character}
              placeholder="Detective Park"
              onChange={(e) => setCharacter(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-add">
            <Plus size={16} aria-hidden="true" />
            Add Cast
          </button>
        </div>
      </form>

      {sortedCast.length > 0 && (
        <ul className="item-list" aria-label="Added cast">
          {sortedCast.map((member) => {
            const isEditing = editingId === member.id && draft !== null;

            if (isEditing && draft) {
              return (
                <li key={member.id} className="item-row item-row-editing">
                  <div className="edit-inline-grid">
                    <input
                      aria-label="Edit actor name"
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setDraft({ ...draft, name: e.target.value })
                      }
                    />
                    <input
                      aria-label="Edit cast call time"
                      type="time"
                      value={draft.callTime}
                      onChange={(e) =>
                        setDraft({ ...draft, callTime: e.target.value })
                      }
                    />
                    <input
                      aria-label="Edit character name"
                      className="edit-span-full"
                      type="text"
                      value={draft.character}
                      onChange={(e) =>
                        setDraft({ ...draft, character: e.target.value })
                      }
                    />
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn-confirm"
                      aria-label={`Save ${draft.name}`}
                      onClick={saveEdit}
                    >
                      <Check size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Cancel cast edit"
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
              <li key={member.id} className="item-row">
                <span className="item-time mono">
                  {formatTime(member.callTime, timeFormat)}
                </span>
                <div className="item-main">
                  <strong>{member.name}</strong>
                  <span className="item-sub">
                    {member.character || 'Role TBD'}
                  </span>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit ${member.name}`}
                    onClick={() => startEdit(member)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => onRemove(member.id)}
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
