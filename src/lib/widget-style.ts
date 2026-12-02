import { z } from 'zod';
export const widgetStyleSchema = z.enum(['modern', 'retro', 'classic', 'minimal', 'editorial', 'terminal']);
export type WidgetStyle = z.infer<typeof widgetStyleSchema>;