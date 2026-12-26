import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import CaseJourney from '@/components/CaseJourney';
import { PageHero, SectionHeading, CardGrid, RelatedLinks } from '@/components/ServiceSections';
import { pageMetadata } from '@/lib/seo';
import { PROJECTS } from '@/lib/content';

// Full page for a project that has a "page" block in /content/projects.json (CMS: Case studies)
type Props = { params: { id: string } };
const find = (id: string) => PROJECTS.items.find((p) => p.id === id && p.page);

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.items.filter((p) => p.page).map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const page = find(params.id)?.page;
  return page ? pageMetadata({ ...page.seo, path: `/results/${params.id}` }) : {};
}

export default function ProjectPage({ params }: Props) {
  const project = find(params.id);
  if (!project?.page) notFound();
  const c = project.page;

  return (
    <>
      <Breadcrumbs items={[{ name: 'Our Work', path: '/results' }, { name: c.facts[0]?.value ?? project.title, path: `/results/${project.id}` }]} />

      <div className="max-w-[1240px] mx-auto px-6 py-10 space-y-20">
        <PageHero
          eyebrow={`${project.sector} · ${project.region}`}
          title={c.heading}
          highlight={c.highlight}
          intro={c.intro}
          primary={{ label: 'Talk About Your Project', href: '/contact' }}
          whatsappMessage={c.whatsappMessage}
        />

        <section aria-labelledby="project-situation" className="glass-panel p-8 sm:p-12 border border-purple-500/20 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <h2 id="project-situation" className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.situationTitle}</h2>
            {c.situation.map((para) => (
              <p key={para.slice(0, 24)} className="text-sm sm:text-base text-purple-200 leading-relaxed">{para}</p>
            ))}
          </div>
          <dl className="space-y-4 text-sm">
            {c.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-purple-300">{fact.label}</dt>
                <dd className="font-semibold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="project-built" className="space-y-10">
          <SectionHeading id="project-built" title={c.builtTitle} />
          <CaseJourney steps={project.journey} />
          <CardGrid items={c.built} />
        </section>

        <section aria-labelledby="project-work" className="glass-panel p-8 sm:p-12 border border-purple-500/20 space-y-4">
          <h2 id="project-work" className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.workTitle}</h2>
          {c.work.map((para) => (
            <p key={para.slice(0, 24)} className="text-sm sm:text-base text-purple-200 leading-relaxed max-w-3xl">{para}</p>
          ))}
        </section>

        {!!project.results?.length && (
          <section aria-labelledby="project-results" className="space-y-6">
            <SectionHeading id="project-results" title="Results" />
            <ul className="space-y-2 text-base text-white">
              {project.results.map((result) => <li key={result}>{result}</li>)}
            </ul>
          </section>
        )}

        <section className="glass-panel p-8 sm:p-12 text-center space-y-5 border border-purple-500/20">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.ctaTitle}</h2>
          <p className="text-sm sm:text-base text-purple-200 max-w-xl mx-auto leading-relaxed">{c.ctaText}</p>
          <Link href="/contact" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-95 transition-all keep-white">
            <span>Contact Us</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        <RelatedLinks
          id="project-related"
          title="Related"
          links={[
            { href: '/web-development', label: 'Websites and web apps' },
            { href: '/custom-software-development', label: 'Custom ERP & software' },
            { href: '/results', label: 'All our work' },
            { href: '/about', label: 'About Helix24' },
          ]}
        />
      </div>
    </>
  );
}
