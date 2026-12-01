'use client';

// "Who is in today", worked out from each doctor's `schedule` in Pakistan time.
// The static HTML shows the weekly timings; the browser then fills in today.
// Summer months come from settings (hours.summerMonths); wording from settings/labels.json (today).

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { duaTimings, type TodayDoctor } from '@/lib/helpers';
import { LABELS, SITE } from '@/lib/settings';
import { fill } from '@/lib/text';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function pakistanNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    month: 'numeric',
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const minutes = Number(get('hour')) * 60 + Number(get('minute'));
  const summer = SITE.hours.summerMonths.includes(Number(get('month')));
  return { day, minutes, summer };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
/** "17:00" -> "5:00 PM" */
const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

type State = 'now' | 'later' | 'done' | 'off';

export default function TodayPanel({ doctors }: { doctors: TodayDoctor[] }) {
  const [now, setNow] = useState<ReturnType<typeof pakistanNow> | null>(null);
  const L = LABELS.today;

  useEffect(() => {
    setNow(pakistanNow());
    const t = setInterval(() => setNow(pakistanNow()), 60_000);
    return () => clearInterval(t);
  }, []);

  const pill: Record<State, string> = { now: L.inNow, later: L.inToday, done: L.finished, off: L.off };

  return (
    <div className="today" data-reveal>
      <div className="today-head">
        <h3>{L.title}</h3>
        <p className="muted">
          {now ? fill(L.season, { day: DAYS[now.day], season: now.summer ? L.summer : L.winter }) : L.fallback}
        </p>
      </div>
      <ul className="today-list">
        {doctors.map((d) => {
          let state: State = 'off';
          let time = duaTimings(d).text;
          if (now) {
            const win = now.summer ? d.schedule.summer : d.schedule.winter;
            time = `${fmt(win.from)} – ${fmt(win.to)}`;
            if (!d.schedule.weekdays.includes(now.day)) state = 'off';
            else if (now.minutes < toMin(win.from)) state = 'later';
            else if (now.minutes <= toMin(win.to)) state = 'now';
            else state = 'done';
          }
          return (
            <li key={d.slug}>
              <Link href={`/doctors/${d.slug}/`}>
                <b>{d.name}</b>
                <span>{d.departmentName}</span>
              </Link>
              <span className="today-time">
                {now && state === 'off' ? L.notIn : time}
                {now ? <span className={`pill pill-${state}`}>{pill[state]}</span> : null}
              </span>
            </li>
          );
        })}
        <li>
          <span>
            <b>{L.staffTitle}</b>
            <span>{L.staffText}</span>
          </span>
          <span className="today-time">{L.staffTime}</span>
        </li>
      </ul>
      <p className="muted small">{L.note}</p>
    </div>
  );
}
