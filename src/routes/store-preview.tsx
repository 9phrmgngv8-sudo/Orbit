import { createFileRoute } from '@tanstack/react-router';
import { StorePreview } from '@/components/dashboard/store-preview';

export const Route = createFileRoute('/store-preview')({
  head: () => ({ meta: [
    { title: 'Orbit Plus — Store subscription preview' },
    { name: 'description', content: 'Review proposed Orbit Apple and Google subscription screens, draft pricing assumptions and store submission requirements.' },
    { property: 'og:title', content: 'Orbit Plus — Apple and Google store preview' },
    { property: 'og:description', content: 'Explore draft monthly and yearly plans and the preparation required before Orbit store release.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: StorePreview,
});