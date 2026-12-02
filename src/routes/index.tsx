import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard/dashboard';
export const Route = createFileRoute('/')({
 head:()=>({meta:[{title:'Orbit, your world at a glance'},{name:'description',content:'Your personalized workspace for weather, world clocks, markets, travel tracking, and countdowns.'},{property:'og:title',content:'Orbit, your world at a glance'},{property:'og:description',content:'A personalized dashboard for everything in your orbit.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Dashboard,
});
