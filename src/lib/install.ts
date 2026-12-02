export type InstallPlatform = 'ios' | 'android' | 'desktop';
export function installPlatform(userAgent: string, touchPoints = 0): InstallPlatform {
  if (/iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'ios';
  return /Android/i.test(userAgent) ? 'android' : 'desktop';
}