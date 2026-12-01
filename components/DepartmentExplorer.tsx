'use client';

// Department list with an audience filter.
// Desktop (mouse): a photo card glides after the cursor with a soft spring and tilts with its speed.
//   Moving to another row wipes the next photo in, in the direction you moved. Other rows dim.
// Touch / small screens: each row carries its own photo thumbnail instead (no hover needed).

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import type { Audience as AudienceItem, AudienceId as Audience } from '@/lib/api/types';
import { focusStyle, sized, type ExplorerDepartment } from '@/lib/helpers';
import { LABELS } from '@/lib/settings';
import { fill } from '@/lib/text';

export default function DepartmentExplorer({
  departments: DEPARTMENTS,
  audiences: AUDIENCES,
  initial = 'all',
}: {
  departments: ExplorerDepartment[];
  audiences: AudienceItem[];
  initial?: Audience | 'all';
}) {
  const L = LABELS.departmentExplorer;
  const audienceLabel = (id: Audience) => AUDIENCES.find((a) => a.id === id)?.label ?? id;
  const [filter, setFilter] = useState<Audience | 'all'>(initial);
  const [active, setActive] = useState<string | null>(null);
  const [dirDown, setDirDown] = useState(true);
  const preview = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pos = useRef({ tx: 0, ty: 0, x: 0, y: 0, vx: 0, on: false, raf: 0 });
  const finePointer = useRef(false);
  const tick = useRef<() => void>(() => undefined);

  // Deep links such as /departments/#women pre-select the filter.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      const match = AUDIENCES.find((a) => a.id === h);
      if (match) setFilter(match.id);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [AUDIENCES]);

  useEffect(() => {
    finePointer.current = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1101px)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = pos.current;
    tick.current = () => {
      const k = reduce ? 1 : 0.14;
      const dx = (p.tx - p.x) * k;
      p.x += dx;
      p.y += (p.ty - p.y) * k;
      p.vx = p.vx * 0.8 + dx * 0.2;
      const tilt = reduce ? 0 : Math.max(-10, Math.min(10, p.vx * 0.6));
      if (preview.current) {
        preview.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${tilt}deg)`;
      }
      p.raf = p.on || Math.abs(dx) > 0.1 ? requestAnimationFrame(tick.current) : 0;
    };
    return () => cancelAnimationFrame(p.raf);
  }, []);

  const shown = DEPARTMENTS.filter((d) => filter === 'all' || d.audiences.includes(filter));

  const place = (clientX: number, clientY: number, jump = false) => {
    const box = list.current?.getBoundingClientRect();
    if (!box) return;
    const p = pos.current;
    const W = 300;
    // Sit beside the cursor, not on top of the text; flip to the left near the right edge.
    const x = clientX - box.left;
    p.tx = x + 36 + W > box.width ? x - 36 - W : x + 36;
    p.ty = clientY - box.top - 110;
    if (jump) {
      p.x = p.tx;
      p.y = p.ty;
    }
    if (!p.raf) p.raf = requestAnimationFrame(tick.current);
  };

  const onEnterList = (e: React.MouseEvent) => {
    if (!finePointer.current) return;
    pos.current.on = true;
    place(e.clientX, e.clientY, true);
  };
  const onMove = (e: React.MouseEvent) => {
    if (!finePointer.current) return;
    place(e.clientX, e.clientY);
  };
  const onLeave = () => {
    pos.current.on = false;
    setActive(null);
  };
  const enterRow = (slug: string) => {
    if (!finePointer.current) return;
    const from = shown.findIndex((d) => d.slug === active);
    const to = shown.findIndex((d) => d.slug === slug);
    setDirDown(from === -1 || to > from);
    setActive(slug);
  };

  const activeDep = DEPARTMENTS.find((d) => d.slug === active);

  return (
    <div className="explorer">
      <div className="filters" role="group" aria-label={L.filterLabel}>
        {(['all', ...AUDIENCES.map((a) => a.id)] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={`chip${filter === k ? ' on' : ''}`}
            aria-pressed={filter === k}
            onClick={() => setFilter(k)}
          >
            {k === 'all' ? L.everyone : audienceLabel(k)}
          </button>
        ))}
        <span className="count" aria-live="polite">
          {fill(shown.length === 1 ? L.countOne : L.countMany, { count: shown.length })}
        </span>
      </div>

      <div
        className={`deps${active ? ' has-active' : ''}`}
        ref={list}
        onMouseEnter={onEnterList}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {shown.map((d, i) => {
          const leads = d.leads;
          return (
            <Link
              key={`${filter}-${d.slug}`}
              href={`/departments/${d.slug}/`}
              className={`dep${active === d.slug ? ' is-active' : ''}`}
              onMouseEnter={() => enterRow(d.slug)}
              onFocus={() => setActive(null)}
              style={{ '--d': `${i * 60}ms` } as React.CSSProperties}
            >
              <span className="dep-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="dep-name">
                <span className="dep-title">{d.name}</span>
                <span className="dep-tags">
                  {d.audiences.map((a) => (
                    <span key={a} className={`tag tag-${a}`}>
                      {audienceLabel(a)}
                    </span>
                  ))}
                </span>
              </span>
              <span className="dep-sum">{d.summary}</span>
              <span className="dep-lead">
                {leads.length ? (
                  leads.map((l) => (
                    <span key={l.slug}>
                      <b>{l.name}</b>
                      {l.credential}
                    </span>
                  ))
                ) : (
                  <span>
                    <b>{d.team ? d.team.split(',')[0] : L.noDoctorTitle}</b>
                    {d.team ? L.teamText : L.noDoctorText}
                  </span>
                )}
              </span>
              <span className="dep-thumb" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sized(d.photo.src, 400)} alt="" loading="lazy" style={focusStyle(d.photo)} />
                <span className="dep-thumb-go">
                  <Icon name="arrow" size={16} />
                </span>
              </span>
              <span className="dep-go" aria-hidden="true">
                <Icon name="arrow" size={18} />
              </span>
            </Link>
          );
        })}

        <div className={`dep-preview${active ? ' show' : ''}${dirDown ? ' down' : ' up'}`} ref={preview} aria-hidden="true">
          <div className="dep-preview-card">
            {DEPARTMENTS.map((d) => (
              <span key={d.slug} className={`dep-preview-img${active === d.slug ? ' on' : ''}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sized(d.photo.src, 700)} alt="" loading="lazy" style={focusStyle(d.photo)} />
              </span>
            ))}
            <span className="dep-preview-cap">
              <b>{activeDep?.name}</b>
              <span>
                {activeDep ? fill(L.services, { count: activeDep.serviceCount }) : ''} · {L.view}
                <Icon name="arrow" size={14} />
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
