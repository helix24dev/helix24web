import { CheckCircle2, MapPin, Clock, Phone } from 'lucide-react';
import { serviceSchema } from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import Faq from '@/components/Faq';
import LeadForm from '@/components/LeadForm';
import { PageHero, SectionHeading, CardGrid, Steps, RelatedLinks, ContactBlock } from '@/components/ServiceSections';
import { SETTINGS, phoneHref, type LocationContent } from '@/lib/content';

// Service-area page: Helix24's only office is the registered office in Kochi (see organizationSchema),
// so these pages describe the area served and never claim a local address.
export default function LocationPage({ c }: { c: LocationContent }) {
  const jsonLd = serviceSchema({
    name: `Digital Marketing Services in ${c.city}`,
    description: c.intro,
    path: `/locations/${c.slug}`,
    serviceType: 'Digital Marketing',
    areaServed: c.schemaAreas,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: c.crumb, path: `/locations/${c.slug}` }]} />

      <div className="max-w-[1240px] mx-auto px-6 py-10 space-y-20">
        <PageHero
          eyebrow={c.eyebrow}
          title={c.title}
          highlight={c.highlight}
          intro={c.intro}
          primary={{ label: 'Get a Free Marketing Review', href: '/contact' }}
          whatsappMessage={c.whatsappMessage}
        />

        <section aria-labelledby="loc-market" className="glass-panel p-8 sm:p-12 border border-purple-500/20 space-y-4">
          <h2 id="loc-market" className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.marketTitle}</h2>
          {c.market.map((para) => (
            <p key={para.slice(0, 24)} className="text-sm sm:text-base text-purple-200 leading-relaxed max-w-3xl">{para}</p>
          ))}
        </section>

        <section aria-labelledby="loc-services" className="space-y-10">
          <SectionHeading id="loc-services" title={`Our services in ${c.city}`} />
          <CardGrid items={c.services} />
        </section>

        {c.guide?.title && (
          <section aria-labelledby="loc-guide" className="glass-panel p-8 sm:p-12 border border-purple-500/20 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h2 id="loc-guide" className="text-2xl sm:text-3xl font-extrabold text-white font-heading">{c.guide.title}</h2>
              {c.guide.paragraphs?.map((para) => (
                <p key={para.slice(0, 24)} className="text-sm sm:text-base text-purple-200/80 leading-relaxed">{para}</p>
              ))}
            </div>
            {!!c.guide.points?.length && (
              <ul className="space-y-3 text-sm sm:text-base text-purple-100">
                {c.guide.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {!!c.steps?.length && <Steps id="loc-process" title={c.stepsTitle || 'How we work'} steps={c.steps} />}

        <section aria-labelledby="loc-areas" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-panel p-8 border border-purple-500/20 space-y-4">
            <h2 id="loc-areas" className="text-xl sm:text-2xl font-extrabold text-white font-heading">Areas we serve</h2>
            <ul className="flex flex-wrap gap-2">
              {c.areas.map((area) => (
                <li key={area} className="chip px-3.5 py-1.5 text-sm">{area}</li>
              ))}
            </ul>
          </div>
          <div className="glass-panel p-8 border border-purple-500/20 space-y-3 text-sm sm:text-base text-purple-200">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">How we work with {c.city} businesses</h2>
            <p className="leading-relaxed">
              Our team works from Kochi with clients across Kerala and the GCC, on WhatsApp, phone and video calls.
            </p>
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-purple-300" /> {SETTINGS.companyName}, {SETTINGS.address.locality}, {SETTINGS.address.region} {SETTINGS.address.postalCode}</div>
              <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-purple-300" /> {SETTINGS.hours}</div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-purple-300" /> <a href={phoneHref()} className="hover:text-white">{SETTINGS.phone}</a></div>
            </div>
            <a href={SETTINGS.googleBusinessProfile} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex mt-2 px-5 py-2.5 rounded-full text-sm font-semibold">
              Read our Google reviews
            </a>
          </div>
        </section>

        <RelatedLinks
          id="loc-related"
          links={c.related?.length ? c.related : [
            { href: '/digital-marketing-seo', label: 'Digital marketing & SEO' },
            { href: '/social-media-marketing', label: 'Social media marketing' },
            { href: '/web-development', label: 'Website development' },
            { href: '/blog/local-seo-kochi-kozhikode-google-maps', label: 'How to rank on Google Maps' },
          ]}
        />

        <Faq id="loc-faq" title={`Digital marketing in ${c.city}: FAQs`} items={c.faqs} />

        <section className="space-y-8">
          <ContactBlock
            title={`Talk to us about your business in ${c.city}`}
            text="Tell us about your business and goals, and we will reply within 24 hours with a plan."
          />
          <LeadForm />
        </section>
      </div>
    </>
  );
}
