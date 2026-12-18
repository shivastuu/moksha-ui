export const breakpoints = { medium: 600, large: 1024 } as const;
export type Breakpoint = 'small' | keyof typeof breakpoints;
export function breakpoint(width: number): Breakpoint {
  return width >= breakpoints.large ? 'large' : width >= breakpoints.medium ? 'medium' : 'small';
}
