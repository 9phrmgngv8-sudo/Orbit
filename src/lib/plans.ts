import type { WidgetKind } from './tracking';
/** Cards whose refreshes call paid services; everything else is in the free plan. */
export const plusKinds: readonly WidgetKind[] = ['price','traffic','invest','markets','local','costs'];
export const planFor = (kind: WidgetKind): 'Free' | 'Plus' => (plusKinds.includes(kind) ? 'Plus' : 'Free');
