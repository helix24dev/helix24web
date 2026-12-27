import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { serviceSchema } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import Faq from '@/components/Faq';
import LeadForm from '@/components/LeadForm';
import { PageHero, SectionHeading, CardGrid, Steps, RelatedLinks, ContactBlock } from '@/components/ServiceSections';
import type { ServicePageContent } from '@/lib/content';

// One template for every service page; the content comes from /content/services/<slug>.json (CMS: Service pages)
export default function ServicePage({ c, path }: { c: ServicePageContent; path: string }) {
  const id = path.slice(1);
  const jsonLd = serviceSchema({
    name: c.schema.name,
    description: c.seo.description,
    path,
    serviceType: c.schema.serviceType,
    areaServed: c.schema.areaServed,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: c.breadcrumb, path }]} />

      <div className="max-w-[1240px] mx-auto px-6 py-10 space-y-20">
        <PageHero
          eyebrow={c.hero.eyebrow}
          title={c.hero.title}
          highlight={c.hero.highlight}
          intro={c.hero.intro}
          primary={{ label: c.hero.primaryLabel, href: c.hero.primaryHref }}
          secondary={c.hero.secondaryLabel && c.hero.secondaryHref ? { label: c.hero.secondaryLabel, href: c.hero.secondaryHref } : undefined}
          whatsappMessage={c.hero.whatsappMessage}
        />

        <section aria-labelledby={`${id}-services`} className="space-y-10">
          <SectionHeading id={`${id}-services`} title={c.servicesSection.title} intro={c.servicesSection.intro} />
          <CardGrid items={c.services} />
        </section>

        {!!c.screens?.items?.length && (
          <section id={`${id}-screens`} aria-labelledby={`${id}-screens-title`} className="scroll-mt-28 space-y-10">
            <SectionHeading id={`${id}-screens-title`} title={c.screens.title} intro={c.screens.intro} />
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-8">
              {c.screens.items.map((s) => (
                <li key={s.title} className="space-y-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt={s.alt} width={600} height={1304} loading="lazy" className="w-full max-w-[260px] h-auto mx-auto rounded-[1.75rem] border-4 border-slate-900 shadow-lg" />
                  <div className="space-y-1 max-w-[260px] mx-auto">
                    <h3 className="text-base sm:text-lg font-bold text-white font-heading">{s.title}</h3>
                    <p className="text-sm text-purple-200 leading-relaxed">{s.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!!c.showcase?.items?.length && (
          <section aria-labelledby={`${id}-showcase-title`} className="space-y-10">
            <div id={`${id}-showcase`} className="scroll-mt-28">
              <SectionHeading id={`${id}-showcase-title`} title={c.showcase.title} intro={c.showcase.intro} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {c.showcase.items.map((item) => (
                <article key={item.title} className="glass-panel p-7 sm:p-9 border border-purple-500/20 flex flex-col gap-5">
                  <div className="space-y-3">
                    {item.label && <p className="text-xs font-mono font-bold text-purple-300">{item.label}</p>}
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white font-heading">{item.title}</h3>
                    <p className="text-sm sm:text-base text-purple-200 leading-relaxed">{item.text}</p>
                  </div>
                  <ul className="space-y-3 text-sm sm:text-base text-purple-100">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  {item.gain && (
                    <div className="mt-auto pt-5 border-t border-purple-500/20 space-y-1">
                      {item.gainTitle && <p className="text-sm font-bold text-white">{item.gainTitle}</p>}
                      <p className="text-sm sm:text-base text-purple-200 leading-relaxed">{item.gain}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {c.showcase.link?.href && (
              <Link href={c.showcase.link.href} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-300 hover:text-white transition-colors">
                <span>{c.showcase.link.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </section>
        )}

        {c.highlight?.title && (
          <section aria-labelledby={`${id}-highlight`} className="glass-panel p-8 sm:p-12 border border-purple-500/20 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h2 id={`${id}-highlight`} className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.highlight.title}</h2>
              {c.highlight.paragraphs?.map((para) => (
                <p key={para.slice(0, 24)} className="text-sm sm:text-base text-purple-200/80 leading-relaxed">{para}</p>
              ))}
              {c.highlight.link?.href && (
                <Link href={c.highlight.link.href} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-300 hover:text-white transition-colors">
                  <span>{c.highlight.link.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            {!!c.highlight.points?.length && (
              <ul className="space-y-3 text-sm sm:text-base text-purple-100">
                {c.highlight.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {!!c.steps?.length && <Steps id={`${id}-process`} title={c.stepsTitle || 'How we work'} steps={c.steps} />}

        {!!c.related?.length && <RelatedLinks id={`${id}-related`} links={c.related} />}

        {!!c.faqs?.length && <Faq id={`${id}-faq`} title={c.faqTitle} items={c.faqs} />}

        <section className="space-y-8">
          {c.contact?.title && <ContactBlock title={c.contact.title} text={c.contact.text} />}
          <LeadForm />
        </section>
      </div>
    </>
  );
}
