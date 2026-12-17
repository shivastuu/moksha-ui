import { MokshaProvider } from '@moksha-ui/core/theme';
export default function RootLayout({ children }) {
  return <html lang="en"><body><MokshaProvider locale="en-GB" currency="GBP">{children}</MokshaProvider></body></html>;
}
