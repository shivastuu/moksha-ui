import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PrismColorPicker, describeColor } from './index';

afterEach(cleanup);

describe('PrismColorPicker (web)', () => {
  it('without WebGL, says so and still picks from the keyboard color wheel', () => {
    const onChange = vi.fn();
    render(<PrismColorPicker value="#0E7C66" onChange={onChange} />);
    expect(screen.getByText(/needs WebGL/)).toBeTruthy();
    fireEvent.change(screen.getByRole('slider', { name: /color wheel/i }), { target: { value: '100' } });
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^#[0-9A-F]{6}$/));
  });

  it('describes the light behind a color', () => {
    expect(screen.queryByRole('slider')).toBeNull();
    expect(describeColor('#0E9F7A')).toMatch(/nanometre light/);
    expect(describeColor('#E11D48')).toMatch(/red and \d+% violet light/);
    expect(describeColor('#18181B')).toMatch(/white light/);
  });
});
