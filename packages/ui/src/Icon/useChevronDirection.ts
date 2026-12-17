import { useRegion } from '../locales/context';

export type ChevronDirection = 'start' | 'end' | 'down';

export function useChevronDirection(toward: ChevronDirection) {
  const rtl = useRegion().direction === 'rtl';
  if (toward === 'down') return 'down';
  return (toward === 'start') === rtl ? 'right' : 'left';
}
