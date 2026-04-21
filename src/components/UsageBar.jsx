import { useMemo } from 'react';

// ── UsageBar ─────────────────────────────────────────────────
// Animated progress bar that changes color based on usage level:
//   0–60% → green (safe)
//   60–85% → yellow (warning)
//   85–100% → red (danger / near limit)

export default function UsageBar({ usedSeconds, limitMinutes }) {
  const limitSeconds = limitMinutes * 60;

  // useMemo: only recomputes when inputs change
  const { pct, colorClass, usedLabel, limitLabel } = useMemo(() => {
    const pct = limitSeconds > 0
      ? Math.min(100, Math.round((usedSeconds / limitSeconds) * 100))
      : 0;

    let colorClass = 'safe';
    if (pct >= 85) colorClass = 'danger';
    else if (pct >= 60) colorClass = 'warning';

    // Format seconds to "Xm Ys" display
    const fmt = (s) => {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      if (h > 0) return `${h}h ${m}m`;
      if (m > 0) return `${m}m ${sec > 0 ? sec + 's' : ''}`.trim();
      return `${sec}s`;
    };

    return {
      pct,
      colorClass,
      usedLabel: fmt(usedSeconds),
      limitLabel: `${limitMinutes}m`,
    };
  }, [usedSeconds, limitSeconds, limitMinutes]);

  return (
    <div className="usage-bar-wrap">
      <div className="usage-bar-labels">
        <span>{usedLabel} used</span>
        <span>{pct}% of {limitLabel}</span>
      </div>
      <div className="usage-bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`usage-bar-fill ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
