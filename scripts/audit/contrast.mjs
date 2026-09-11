/** WCAG relative luminance and contrast, kept pure so it can be unit tested. */

/** @param {[number, number, number]} rgb Channel values 0-255. */
export function relativeLuminance([r, g, b]) {
  const channel = (value) => {
    const srgb = value / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);

  return (lighter + 0.05) / (darker + 0.05);
}

/** Parses "rgb(11, 13, 16)" or "rgba(11, 13, 16, 0.5)". */
export function parseRgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) {
    return null;
  }

  const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
  return parts.length >= 3 ? [parts[0], parts[1], parts[2], parts[3] ?? 1] : null;
}

/** Large text needs 3:1; everything else needs 4.5:1. */
export function requiredRatio(fontSizePx, fontWeight) {
  const bold = Number(fontWeight) >= 700;
  const large = fontSizePx >= 24 || (bold && fontSizePx >= 18.66);

  return large ? 3 : 4.5;
}
