export function parseColor(color) {
  const trimmed = color.trim();

  if (trimmed.startsWith("#")) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: 1,
      };
    }
  }

  const rgbMatch = trimmed.match(/rgba?\(([^)]+)\)/);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(",").map((p) => parseFloat(p.trim()));
    return {
      r: Math.min(Math.max(parts[0] || 0, 0), 255),
      g: Math.min(Math.max(parts[1] || 0, 0), 255),
      b: Math.min(Math.max(parts[2] || 0, 0), 255),
      a: parts[3] !== undefined ? Math.min(Math.max(parts[3], 0), 1) : 1,
    };
  }

  return { r: 0, g: 0, b: 0, a: 1 };
}

export function adjustColorLightness(color, amount) {
  const { r, g, b, a } = parseColor(color);

  // 用线性插值（shade/tint）代替 HSL 调亮度：
  // HSL 对近白色会把微小通道差异放大成高饱和度，调暗后色偏被放大（如 #fafbf6 变黄绿）；
  // 线性缩放保持色相，近白调暗仍是中性灰。
  let nr, ng, nb;
  if (amount >= 0) {
    // 调亮：向白色插值
    const t = Math.min(Math.max(amount, 0), 1);
    nr = r + (255 - r) * t;
    ng = g + (255 - g) * t;
    nb = b + (255 - b) * t;
  } else {
    // 调暗：向黑色缩放
    const t = Math.min(Math.max(1 + amount, 0), 1);
    nr = r * t;
    ng = g * t;
    nb = b * t;
  }
  nr = Math.round(nr);
  ng = Math.round(ng);
  nb = Math.round(nb);

  if (a < 1) {
    return `rgba(${nr}, ${ng}, ${nb}, ${a})`;
  }
  return `rgb(${nr}, ${ng}, ${nb})`;
}