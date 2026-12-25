import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import ServicePage from '@/components/ServicePage';
import { SERVICE_PAGES } from '@/lib/content';

// Content: /content/services/custom-software-development.json (CMS: Service pages)
const content = SERVICE_PAGES['custom-software-development'];

export const metadata: Metadata = pageMetadata({ ...content.seo, path: '/custom-software-development' });

export default function CustomSoftwareDevelopmentPage() {
  return <ServicePage c={content} path="/custom-software-development" />;
}
