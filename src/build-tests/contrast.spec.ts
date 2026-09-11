// Tests for build-time code. The spec lives under src/ because the Angular
// unit-test builder only discovers specs inside the project source root.
import {
  contrastRatio,
  parseRgb,
  relativeLuminance,
  requiredRatio,
} from '../../scripts/audit/contrast.mjs';

describe('contrast', () => {
  it('puts black on white at the maximum ratio', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 1);
  });

  it('puts a colour against itself at the minimum ratio', () => {
    expect(contrastRatio([120, 120, 120], [120, 120, 120])).toBeCloseTo(1, 5);
  });

  it('computes relative luminance on the sRGB curve', () => {
    expect(relativeLuminance([255, 255, 255])).toBeCloseTo(1, 5);
    expect(relativeLuminance([0, 0, 0])).toBeCloseTo(0, 5);
  });

  it('parses rgb and rgba strings', () => {
    expect(parseRgb('rgb(11, 13, 16)')).toEqual([11, 13, 16, 1]);
    expect(parseRgb('rgba(11, 13, 16, 0.5)')).toEqual([11, 13, 16, 0.5]);
    expect(parseRgb('transparent')).toBeNull();
  });

  it('asks 3:1 of large text and 4.5:1 of everything else', () => {
    expect(requiredRatio(16, '400')).toBe(4.5);
    expect(requiredRatio(24, '400')).toBe(3);
    expect(requiredRatio(19, '700')).toBe(3);
    expect(requiredRatio(19, '400')).toBe(4.5);
  });

  it('confirms the brand tokens clear their floors on the dark ground', () => {
    const background = [11, 13, 16];

    expect(contrastRatio([237, 238, 241], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([153, 161, 172], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([214, 168, 76], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([92, 100, 112], background)).toBeGreaterThan(3);
  });

  it('confirms the brand tokens clear their floors on the light ground', () => {
    const background = [244, 242, 236];

    expect(contrastRatio([20, 24, 29], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([84, 92, 102], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([138, 106, 34], background)).toBeGreaterThan(4.5);
    expect(contrastRatio([122, 128, 137], background)).toBeGreaterThan(3);
  });
});
