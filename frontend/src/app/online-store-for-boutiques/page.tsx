import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import ServicePage from '@/components/ServicePage';
import { SERVICE_PAGES } from '@/lib/content';

// Content: /content/services/online-store-for-boutiques.json (CMS: Service pages)
const content = SERVICE_PAGES['online-store-for-boutiques'];

export const metadata: Metadata = pageMetadata({ ...content.seo, path: '/online-store-for-boutiques' });

export default function OnlineStoreForBoutiquesPage() {
  return <ServicePage c={content} path="/online-store-for-boutiques" />;
}
