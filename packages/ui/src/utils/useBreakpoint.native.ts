import { useWindowDimensions } from 'react-native';
import { breakpoint, type Breakpoint } from './breakpoint';

export function useBreakpoint(_server?: Breakpoint): Breakpoint {
  return breakpoint(useWindowDimensions().width);
}
