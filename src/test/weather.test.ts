import { describe, expect, it } from 'vitest';
import { weatherCondition, citySunTime, cityForecastDate } from '@/lib/weather';
describe('weather readings', () => {
  it('keeps forecast days on the city date, not UTC', () => expect(cityForecastDate(Date.parse('2026-11-06T21:00:00Z') / 1000, 'Asia/Riyadh')).toBe('2026-11-07'));
  it('uses rain conditions for shower codes', () => expect(weatherCondition(82).icon).toBe('rain'));
  it('uses snow conditions for snow codes', () => expect(weatherCondition(73).icon).toBe('snow'));
  it('formats sunrise in the selected city timezone', () => expect(citySunTime(Date.parse('2026-11-07T03:00:00Z') / 1000, 'Asia/Riyadh', 'en-GB')).toBe('06:00'));
  it('does not invent sunrise for polar night', () => expect(citySunTime(null, 'Europe/Oslo', 'en-GB')).toBe('Unavailable'));
});