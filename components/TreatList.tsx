'use client';

// The conditions a doctor treats, grouped (e.g. Fertility, Pregnancy). Chips filter by group.

import { useState } from 'react';
import type { ConditionGroup } from '@/lib/api/types';
import { LABELS } from '@/lib/settings';

export default function TreatList({ groups }: { groups: ConditionGroup[] }) {
  const [g, setG] = useState<string>('all');
  const L = LABELS.conditions;
  const total = groups.reduce((n, x) => n + x.conditions.length, 0);
  const shown = groups.filter((x) => g === 'all' || x.id === g);

  return (
    <div className="treat">
      <div className="filters" role="group" aria-label={L.filterLabel}>
        <button type="button" className={`chip${g === 'all' ? ' on' : ''}`} aria-pressed={g === 'all'} onClick={() => setG('all')}>
          {L.all} <span className="chip-n">{total}</span>
        </button>
        {groups.map((x) => (
          <button
            key={x.id}
            type="button"
            className={`chip${g === x.id ? ' on' : ''}`}
            aria-pressed={g === x.id}
            onClick={() => setG(x.id)}
          >
            {x.name} <span className="chip-n">{x.conditions.length}</span>
          </button>
        ))}
      </div>
      <div className="treat-grid">
        {shown.flatMap((x) =>
          x.conditions.map((c, i) => (
            <div className="treat-item" key={`${g}-${x.id}-${c.id}`} style={{ '--d': `${i * 40}ms` } as React.CSSProperties}>
              <span className="treat-group">{x.name}</span>
              <h3>{c.name}</h3>
              <p>{c.detail}</p>
            </div>
          )),
        )}
      </div>
    </div>
  );
}
