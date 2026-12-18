import { createTheme } from '@moksha-ui/core/theme';
import { ar } from '@moksha-ui/core/locales/ar';
import { de } from '@moksha-ui/core/locales/de';
import Banking from '../../packages/ui/recipes/banking.jsx';
import Authentication from '../../packages/ui/recipes/authentication.jsx';
import Dashboard from '../../packages/ui/recipes/analytics-dashboard.jsx';
import Checkout from '../../packages/ui/recipes/store-checkout.jsx';

export const templates = {
  banking: { name: 'Banking', App: Banking, description: 'Choose a recipient, review an amount and simulate a transfer.' },
  authentication: { name: 'Authentication', App: Authentication, description: 'Try email sign-in, code verification, retry and sign-out.' },
  'analytics-dashboard': { name: 'Dashboard', App: Dashboard, description: 'Compare channels, sort orders and inspect the reporting period.' },
  'store-checkout': { name: 'Checkout', App: Checkout, description: 'Edit a cart, select shipping and review an order receipt.' },
};
export type Template = keyof typeof templates;
export const regions = [
  { locale: 'en-US', currency: 'USD' }, { locale: 'en-IN', currency: 'INR' },
  { locale: 'de-DE', currency: 'EUR', messages: de }, { locale: 'ar-AE', currency: 'AED', messages: ar },
  { locale: 'ja-JP', currency: 'JPY' },
];
export interface Settings {
  brand: string; font: string; size: number; gap: number; height: number; radius: number;
  motion: number; flat: boolean; region: number; rtl: boolean; scheme: 'light' | 'dark' | 'system'; template: Template;
}
export function studioTheme({ brand, font, size, gap, height, radius, motion, flat }: Settings) {
  const shadows = { sm: 'none', md: 'none', lg: 'none' };
  const md = { height, fontSize: size, paddingX: gap };
  return createTheme({ brandColor: brand, shadows: flat ? { light: shadows, dark: shadows } : {},
    foundations: { typography: { fontFamily: { web: font }, fontSize: { md: size }, textStyles: { body: { fontSize: size } } },
      space: { md: gap, lg: gap + 4 }, radius: { md: radius, lg: radius },
      motion: { duration: { normal: motion, fast: Math.round(motion * 0.6), slow: Math.round(motion * 1.4) } } },
    components: { button: { radius, sizes: { md } }, field: { radius, sizes: { md } } } });
}
