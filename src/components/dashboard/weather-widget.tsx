import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Sun, CloudSun, CloudFog, CloudRain, CloudSnow, CloudLightning, Wind, Droplets, Sunrise, Sunset } from 'lucide-react';
import { weather, cityPhoto } from '@/lib/tracking.functions';
import { citySunTime, weatherCondition } from '@/lib/weather';
import { useAppearance } from '@/lib/appearance';
import type { Widget } from '@/lib/tracking';
import cityImage from '@/assets/riyadh-weather.jpg';
import { RefreshStatus } from './refresh-status';

export function WeatherSymbol({ code, size = 20 }: { code: number; size?: number }) {
  const icons = { sun: Sun, cloud: CloudSun, fog: CloudFog, rain: CloudRain, snow: CloudSnow, storm: CloudLightning };
  const Icon = icons[weatherCondition(code).icon];
  return <Icon size={size} aria-hidden="true"/>;
}
export function WeatherWidget({ widget: w }: { widget: Widget }) {
  const fetchWeather = useServerFn(weather);
  const fetchPhoto = useServerFn(cityPhoto);
  const { appearance } = useAppearance();
  const q = useQuery({ queryKey: ['weather', w.subject], queryFn: () => fetchWeather({ data: { city: w.subject } }), staleTime: 600000, refetchInterval: 600000, refetchIntervalInBackground: false });
  const isRiyadh = w.subject.trim().toLowerCase() === 'riyadh';
  const photo = useQuery({ queryKey: ['city-photo', w.subject], queryFn: () => fetchPhoto({ data: { city: w.subject } }), enabled: !isRiyadh, staleTime: 86400000, retry: 1 });
  const data = q.data;
  return <><div className="weather-body"><div><h2>{w.subject}<span className="location-dot"/></h2><p className="muted-small">{data?.place.country ?? w.detail}</p><div className="temperature">{data ? `${Math.round(data.current.temperature_2m)}°` : q.isFetching ? '…' : '—'}</div><p className="weather-condition">{data && <WeatherSymbol code={data.current.weather_code} size={17}/>} {data ? weatherCondition(data.current.weather_code).label : q.isFetching ? 'Loading conditions…' : 'Weather unavailable'}</p>{!data&&!q.isFetching&&<p className="muted-small">Couldn't load weather for “{w.subject}” right now. Try refreshing again shortly.</p>}</div>{isRiyadh ? <img src={cityImage} alt="Riyadh skyline" width={1024} height={768} className="weather-image"/> : photo.data ? <img key={photo.data.src} src={photo.data.src} onError={e => { const fallback = photo.data?.fallback; if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }} alt={`${photo.data.title} city view`} referrerPolicy="no-referrer" className="weather-image"/> : null}</div>
    <div className="weather-details"><span><Droplets size={13}/>{data?.current.relative_humidity_2m ?? '—'}%</span><span><Wind size={13}/>{data?.current.wind_speed_10m ?? '—'} km/h</span><span className="ml-auto">°C</span></div>
    {data && <><div className="weather-sun-times"><span><Sunrise size={16}/><small>Sunrise</small><b>{citySunTime(data.daily.sunrise[0], data.timezone, appearance.language)}</b></span><span><Sunset size={16}/><small>Sunset</small><b>{citySunTime(data.daily.sunset[0], data.timezone, appearance.language)}</b></span></div><div className="forecast">{data.daily.time.map((day, i) => <div key={day}><span>{i === 0 ? 'Today' : new Date(day + 'T12:00').toLocaleDateString(appearance.language, { weekday: 'short' })}</span><span title={weatherCondition(data.daily.weather_code[i] ?? 0).label}><WeatherSymbol code={data.daily.weather_code[i] ?? 0}/></span><b>{Math.round(data.daily.temperature_2m_max[i] ?? 0)}°</b><small className="text-muted-foreground">{Math.round(data.daily.temperature_2m_min[i] ?? 0)}°</small><small title="Chance of precipitation">{data.daily.precipitation_probability_max[i] ?? '—'}%</small></div>)}</div><p className="muted-small mb-3">High / low · rain chance · times in {data.timezone.replaceAll('_', ' ')}</p><div className="widget-foot"><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo · Model estimate</a><span>Updated {new Date(data.observedAt).toLocaleString(appearance.language, { timeZone: data.timezone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div></>}
    <RefreshStatus key={w.subject} fetching={q.isFetching} failed={q.isError || (!q.isPending && !data)} updatedAt={q.dataUpdatedAt} readings={data && { current: data.current, daily: data.daily, observedAt: data.observedAt }}/>
  </>;
}