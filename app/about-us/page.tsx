import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import ScrubText from '@/components/ScrubText';
import { ArrowLink, Label, Photo, WaButton } from '@/components/ui';
import { CtaBand, DoctorGrid, PageHero, SectionHead } from '@/components/blocks';
import { getDepartments, getGoals, getPage, getPhoto, getPhotoList, getStandards, getStory, getTeamRoles } from '@/lib/api';
import { LABELS, navLabel } from '@/lib/settings';
import { pageMetadata } from '@/lib/seo';
import { fill } from '@/lib/text';

const PATH = '/about-us/';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('about');
  return pageMetadata({ ...page.seo, path: PATH });
}

export default async function AboutPage() {
  const page = await getPage('about');
  const [story, goals, standards, teamRoles, departments, heroPhoto, teamPhotos] = await Promise.all([
    getStory(),
    getGoals(),
    getStandards(),
    getTeamRoles(),
    getDepartments(),
    getPhoto(page.hero.photo),
    getPhotoList(page.team.photos),
  ]);

  return (
    <>
      <PageHero crumbs={[{ name: navLabel(PATH, 'About Us'), path: PATH }]} label={page.hero.label} title={page.hero.title} lede={page.hero.lede} photo={heroPhoto}>
        <WaButton />
        <ArrowLink href={page.hero.secondaryCta.href}>{page.hero.secondaryCta.label}</ArrowLink>
      </PageHero>

      <section className="mission" aria-labelledby="about-mission">
        <div className="wrap">
          <Label>{page.mission.label}</Label>
          <h2 id="about-mission" className="sr-only-title">
            {page.mission.label}
          </h2>
          <ScrubText text={story.mission} highlight={story.missionHighlight} />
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

      {departments.length ? (
        <section className="sec" aria-labelledby="serve-title">
          <div className="wrap">
            <SectionHead
              id="serve-title"
              label={page.departments.label}
              title={page.departments.title}
              text={fill(departments.length === 1 ? page.departments.textOne : page.departments.textMany, { count: departments.length })}
              aside={<ArrowLink href="/departments/">{LABELS.buttons.allDepartments}</ArrowLink>}
            />
            <ul className="serve-grid" data-stagger>
              {departments.map((d) => (
                <li key={d.id} data-reveal>
                  <Link href={`/departments/${d.slug}/`}>
                    <Icon name="check" size={22} />
                    <span>
                      <b>{d.name}</b>
                      <span>{d.summary}</span>
                    </span>
                    <Icon name="arrow" size={18} className="serve-go" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {standards.length ? (
        <section className="sec sec-tint" aria-labelledby="std-title">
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

      <section className="sec" aria-labelledby="team-title">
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
            <div className="roles roles-line" data-stagger>
              {teamRoles.map((r) => (
                <div key={r.id} data-reveal>
                  <b>{r.title}</b>
                  <span>{r.text}</span>
                </div>
              ))}
            </div>
          ) : null}
          <div className="team-sub">
            <h3 data-reveal>{page.team.leadershipTitle}</h3>
            <ArrowLink href="/doctors/">{LABELS.buttons.findADoctor}</ArrowLink>
          </div>
          <DoctorGrid />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
