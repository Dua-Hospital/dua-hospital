import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import ScrubText from '@/components/ScrubText';
import DepartmentExplorer from '@/components/DepartmentExplorer';
import { ArrowLink, NumberButton, JsonLd, Label, Photo, WaButton } from '@/components/ui';
import { CtaBand, DoctorGrid, FaqList, FindUs, SectionHead } from '@/components/blocks';
import {
  getAudiences,
  getDepartments,
  getDoctors,
  getFaqs,
  getGoals,
  getPage,
  getPhoto,
  getPhotoList,
  getStandards,
  getStory,
  getTeamRoles,
  getVisitSteps,
} from '@/lib/api';
import { focusStyle, toExplorerDepartments } from '@/lib/helpers';
import { LABELS, siteText } from '@/lib/settings';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { hospitalWhatsApp } from '@/lib/site';
import { fill } from '@/lib/text';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('home');
  return pageMetadata({ ...page.seo, path: '/', absoluteTitle: true });
}

export default async function HomePage() {
  const page = await getPage('home');
  const [story, audiences, departments, doctors, faqs, goals, standards, teamRoles, visitSteps, heroPhoto, featuredPhoto, teamPhotos] =
    await Promise.all([
      getStory(),
      getAudiences(),
      getDepartments(),
      getDoctors(),
      getFaqs({ home: true }),
      getGoals(),
      getStandards(),
      getTeamRoles(),
      getVisitSteps(),
      getPhoto(page.hero.photo),
      getPhoto(page.featured.photo),
      getPhotoList(page.team.photos),
    ]);
  const { hero, featured } = page;
  const featuredDep = featured.enabled ? departments.find((d) => d.id === featured.department) : undefined;
  const missionLine = `${page.mission.prefix} ${story.mission.charAt(0).toLowerCase()}${story.mission.slice(1)}`;
  const delay = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

  return (
    <>
      {/* 1. The promise */}
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <h1 className="rise">
              {hero.titleLines.map((line, i) => (
                <span className="line" key={line}>
                  <span style={delay(0.1 + i * 0.12)}>{line}</span>
                </span>
              ))}
              <span className="line accent">
                <span style={delay(0.1 + hero.titleLines.length * 0.12)}>{hero.titleAccent}</span>
              </span>
            </h1>
            <p className="lede fade-in" style={delay(0.55)}>
              {siteText(hero.lede)}
            </p>
            <div className="ctas fade-in" style={delay(0.7)}>
              <WaButton />
              <Link className="btn btn-line" href={hero.secondaryCta.href}>
                <span>{hero.secondaryCta.label}</span>
                <Icon name="arrow" className="arr" />
              </Link>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroPhoto.src} alt={heroPhoto.alt} fetchPriority="high" style={focusStyle(heroPhoto)} />
            </div>
            {hero.facts.length ? (
              <div className="hero-facts">
                {hero.facts.map((f) => (
                  <div key={f.id}>
                    <i>
                      <Icon name={f.icon} size={19} />
                    </i>
                    <span>
                      {siteText(f.title)}
                      <small>{siteText(f.detail)}</small>
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {audiences.length ? (
        <nav className="carefor" aria-label={page.audienceLinks.label}>
          <div className="wrap carefor-in">
            {audiences.map((a) => (
              <Link key={a.id} href={`/departments/#${a.id}`}>
                <span>
                  <b>{fill(page.audienceLinks.itemTitle, { audience: a.label.toLowerCase() })}</b>
                  <span>{a.line}</span>
                </span>
                <span className="go">
                  <Icon name="arrow" size={18} />
                </span>
              </Link>
            ))}
          </div>
        </nav>
      ) : null}

      {/* 2. Why we exist */}
      <section className="mission" aria-labelledby="mission-title">
        <svg className="mission-rings" viewBox="0 0 640 640" aria-hidden="true">
          {[300, 240, 180, 120].map((r) => (
            <circle key={r} cx="320" cy="320" r={r} fill="none" stroke="rgba(255,255,255,0.09)" strokeDasharray={r === 240 ? '2 10' : undefined} />
          ))}
          <circle cx="620" cy="320" r="6" fill="#71BF44" />
        </svg>
        <div className="wrap">
          <Label>{page.mission.label}</Label>
          <h2 id="mission-title" className="sr-only-title">
            {page.mission.label}
          </h2>
          <ScrubText text={missionLine} highlight={story.missionHighlight} />
          <div className="mv">
            <div data-reveal>
              <h3>{page.mission.visionTitle}</h3>
              <p className="vision">{story.vision}</p>
            </div>
            {goals.length ? (
              <div>
                <h3 data-reveal>{page.mission.goalsTitle}</h3>
                <ul className="goals" data-stagger>
                  {goals.map((g, i) => (
                    <li key={g.id} data-reveal>
                      <span className="goal-n">{i + 1}</span>
                      <b>{g.title}</b>
                      <p>{g.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. What we serve */}
      {departments.length ? (
        <section className="sec" aria-labelledby="deps-title">
          <div className="wrap">
            <SectionHead id="deps-title" {...page.departments} />
            <DepartmentExplorer departments={toExplorerDepartments(departments)} audiences={audiences} />
          </div>
        </section>
      ) : null}

      {/* Featured: shown while it is enabled and its department is enabled */}
      {featuredDep ? (
        <section className="sec sec-tight" aria-labelledby="featured-title">
          <div className="wrap">
            <div className="feature-box">
              <Photo photo={featuredPhoto} />
              <div className="feature-copy">
                <Label>{featured.label}</Label>
                <h2 id="featured-title" data-reveal>
                  {featured.title}
                </h2>
                <p data-reveal>{featured.text}</p>
                <ul className="ticks" data-stagger>
                  {featured.points.map((p) => (
                    <li key={p.id} data-reveal>
                      <Icon name="check" size={22} />
                      <span>
                        <b>{p.strong}</b> {p.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="ctas">
                  <WaButton href={hospitalWhatsApp(featured.cta.whatsappMessage)}>{featured.cta.label}</WaButton>
                  <ArrowLink href={`/departments/${featuredDep.slug}/`}>{featured.link.label}</ArrowLink>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. How we serve */}
      {standards.length ? (
        <section className="sec" aria-labelledby="std-title">
          <div className="wrap">
            <SectionHead id="std-title" {...page.standards} />
            <div className="std" data-stagger>
              {standards.map((s) => (
                <div className="std-item" key={s.id} data-reveal>
                  <span className="std-ico">
                    <Icon name={s.icon} size={26} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. Who serves you */}
      <section className="sec team" aria-labelledby="team-title">
        <div className="wrap">
          <SectionHead id="team-title" label={page.team.label} title={page.team.title} text={page.team.text} />
          {teamPhotos.length ? (
            <div className="team-mosaic">
              {teamPhotos.map((p) => (
                <Photo key={p.id} photo={p} />
              ))}
            </div>
          ) : null}
          {teamRoles.length ? (
            <div className="roles" data-stagger>
              {teamRoles.map((r) => (
                <div key={r.id} data-reveal>
                  <b>{r.title}</b>
                  <span>{r.text}</span>
                </div>
              ))}
            </div>
          ) : null}
          {doctors.length ? (
            <>
              <div className="team-sub">
                <h3 data-reveal>{page.team.consultantsTitle}</h3>
                <ArrowLink href="/doctors/">{LABELS.buttons.findADoctor}</ArrowLink>
              </div>
              <DoctorGrid doctors={doctors} />
            </>
          ) : null}
        </div>
      </section>

      {/* The path */}
      <section className="sec" aria-labelledby="visit-title">
        <div className="wrap">
          <SectionHead id="visit-title" {...page.visit} />
          <ol className="steps" data-stagger>
            {visitSteps.map((s, i) => (
              <li className="step" key={s.id} data-reveal>
                <span className="step-n">{fill(LABELS.steps.number, { number: i + 1 })}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="msg" data-reveal>
            <div>
              <h3>{page.visit.booking.title}</h3>
              <p>{page.visit.booking.text}</p>
            </div>
            <div className="msg-actions">
              <WaButton />
              <NumberButton />
            </div>
          </div>
        </div>
      </section>

      <FindUs />

      {faqs.length ? (
        <>
          <section className="sec sec-tight" aria-labelledby="faq-title">
            <div className="wrap faq-grid">
              <div>
                <Label>{page.faqs.label}</Label>
                <h2 id="faq-title" className="faq-h" data-reveal>
                  {page.faqs.title}
                </h2>
                <p className="muted" style={{ marginTop: 16 }} data-reveal>
                  {page.faqs.more}{' '}
                  <Link className="link" href={page.faqs.moreLink.href}>
                    {page.faqs.moreLink.label}
                  </Link>
                  .
                </p>
              </div>
              <FaqList faqs={faqs} />
            </div>
          </section>
          <JsonLd data={faqJsonLd(faqs)} />
        </>
      ) : null}

      <CtaBand />
    </>
  );
}
