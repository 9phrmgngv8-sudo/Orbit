import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard/dashboard';

function PhoneScreen() {
  return <Dashboard variant="phone" />;
}

export const Route = createFileRoute('/phone')({
  head: () => ({
    meta: [
      { title: 'Orbit on your phone — cities, weather, trips and timers' },
      { name: 'description', content: 'A phone-sized Orbit screen with your saved cities, live weather, trip sharing and timers, synced with your account.' },
      { property: 'og:title', content: 'Orbit on your phone' },
      { property: 'og:description', content: 'Your saved cities, weather, trips and timers in one phone screen.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: PhoneScreen,
});
