import { useState, useCallback } from 'react';

const EMOJI_OPTIONS = [
  '📱','💻','🎮','📺','🎵','📷','🎬','📚','✉️','🗓️',
  '🛒','💰','🏋️','🧘','🍕','🎨','✈️','🚗','⚽','🏀',
  '🎯','🎲','🔔','📰','🌐','📡','🎙️','🎧','🖥️','⌨️',
  '🕹️','🤖','🐦','🦁','🦊','🐸','🌺','🌊','🔥','⚡',
];

// ── AppForm ──────────────────────────────────────────────────
// Controlled form for adding / editing a tracked app.
// Props:
//   initialData  - pre-fills form when editing
//   onSubmit(data) - called with { name, emoji, limitMinutes }
//   onCancel     - closes the modal
//   loading      - disables submit button while saving

export default function AppForm({ initialData = {}, onSubmit, onCancel, loading }) {
  const [name, setName] = useState(initialData.name || '');
  const [emoji, setEmoji] = useState(initialData.emoji || '📱');
  const [limitMinutes, setLimitMinutes] = useState(
    initialData.limitMinutes !== undefined ? String(initialData.limitMinutes) : '30'
  );
  const [errors, setErrors] = useState({});

  // Validate and submit
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errs = {};
      if (!name.trim()) errs.name = 'App name is required';
      if (!limitMinutes || Number(limitMinutes) < 1) errs.limit = 'Limit must be at least 1 minute';
      if (Number(limitMinutes) > 1440) errs.limit = 'Limit cannot exceed 1440 minutes (24h)';

      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      onSubmit({ name: name.trim(), emoji, limitMinutes: Number(limitMinutes) });
    },
    [name, emoji, limitMinutes, onSubmit]
  );

  return (
    <form className="modal-form" onSubmit={handleSubmit} noValidate id="app-form">
      {/* App Name */}
      <div className="form-group">
        <label className="form-label" htmlFor="app-name-input">App Name</label>
        <input
          id="app-name-input"
          className={`form-input ${errors.name ? 'error' : ''}`}
          type="text"
          placeholder="e.g. YouTube, Instagram..."
          value={name}
          onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })); }}
          maxLength={40}
          aria-describedby={errors.name ? 'name-error' : undefined}
          autoFocus
        />
        {errors.name && <span id="name-error" className="form-error">{errors.name}</span>}
      </div>

      {/* Daily Limit */}
      <div className="form-group">
        <label className="form-label" htmlFor="limit-input">Daily Limit (minutes)</label>
        <input
          id="limit-input"
          className={`form-input ${errors.limit ? 'error' : ''}`}
          type="number"
          placeholder="30"
          value={limitMinutes}
          onChange={(e) => { setLimitMinutes(e.target.value); setErrors((p) => ({ ...p, limit: '' })); }}
          min={1}
          max={1440}
          aria-describedby={errors.limit ? 'limit-error' : undefined}
        />
        {errors.limit && <span id="limit-error" className="form-error">{errors.limit}</span>}
      </div>

      {/* Emoji Picker */}
      <div className="form-group">
        <label className="form-label">Choose an Icon</label>
        <div className="emoji-grid" role="listbox" aria-label="Emoji icon picker">
          {EMOJI_OPTIONS.map((em) => (
            <button
              key={em}
              type="button"
              className={`emoji-btn ${emoji === em ? 'selected' : ''}`}
              onClick={() => setEmoji(em)}
              aria-label={em}
              aria-selected={emoji === em}
              role="option"
            >
              {em}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          id="cancel-app-form"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          id="submit-app-form"
        >
          {loading ? (
            <>
              <span className="spinner spinner-sm" aria-hidden="true" />
              Saving...
            </>
          ) : (
            initialData.id ? '💾 Save Changes' : '➕ Add App'
          )}
        </button>
      </div>
    </form>
  );
}
