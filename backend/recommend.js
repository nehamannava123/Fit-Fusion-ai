// AI Style Assistant — rule-based recommendation engine.
// Scores accessories against a chosen outfit using colour-harmony theory,
// occasion overlap, and category-pairing conventions a real stylist would use.

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return { h, s, l };
}

function isNeutral(hsl) {
  return hsl.s < 0.15 || hsl.l < 0.16 || hsl.l > 0.9;
}

// Colour-harmony score: 0-10. Rewards complementary (~150-210deg apart),
// analogous (~<40deg apart) hues, and always favours neutrals which pair
// with everything.
function colorScore(hexA, hexB) {
  const a = hexToHsl(hexA), b = hexToHsl(hexB);
  if (isNeutral(a) || isNeutral(b)) return 7.5;
  let diff = Math.abs(a.h - b.h);
  if (diff > 180) diff = 360 - diff;
  if (diff <= 40) return 8.5 - diff / 40 * 2;        // analogous
  if (diff >= 150) return 6 + (diff - 150) / 30 * 2;  // complementary
  return 3.5; // clashing mid-range
}

// Which accessory subcategories a stylist reaches for, per garment category.
const PAIRINGS = {
  dress: ["jewelry", "bag", "eyewear", "belt"],
  top: ["belt", "jewelry", "bag"],
  bottom: ["belt", "bag", "jewelry"],
  outerwear: ["scarf", "hat", "bag"],
  footwear: ["belt"],
};

function occasionOverlap(a, b) {
  return a.filter((tag) => b.includes(tag)).length;
}

function colorLabel(hex) {
  const hsl = hexToHsl(hex);
  if (isNeutral(hsl)) return "neutral tone";
  return "hue";
}

function reasonFor(garment, accessory, cScore, oScore) {
  const bits = [];
  if (accessory.color.toLowerCase() === garment.color.toLowerCase()) {
    bits.push(`it's a tonal match with the ${garment.name.toLowerCase()}`);
  } else if (cScore >= 8) {
    bits.push(`the ${accessory.color.toLowerCase()} echoes the ${garment.color.toLowerCase()} in an analogous palette`);
  } else if (cScore >= 6) {
    bits.push(`${accessory.color} plays a complementary contrast against ${garment.color.toLowerCase()}`);
  } else {
    bits.push(`${accessory.color} is a neutral that grounds the ${garment.color.toLowerCase()} of the ${garment.name.toLowerCase()}`);
  }
  if (oScore > 0) {
    const shared = garment.occasion.find((t) => accessory.occasion.includes(t));
    bits.push(`both suit ${shared} wear`);
  }
  return bits.join(", and ") + ".";
}

function recommend(outfitProducts, allProducts, limit = 5) {
  const accessories = allProducts.filter((p) => p.category === "accessory");
  const chosenIds = new Set(outfitProducts.map((p) => p.id));
  const scored = [];

  for (const acc of accessories) {
    if (chosenIds.has(acc.id)) continue;
    let best = null;
    for (const garment of outfitProducts) {
      const cScore = colorScore(garment.colorHex, acc.colorHex);
      const oScore = occasionOverlap(garment.occasion, acc.occasion);
      const pairingBonus = (PAIRINGS[garment.category] || []).includes(acc.subcategory) ? 2 : 0;
      const total = cScore + oScore * 1.5 + pairingBonus;
      if (!best || total > best.total) {
        best = { total, cScore, oScore, garment };
      }
    }
    if (best) {
      scored.push({
        ...acc,
        score: Math.round(best.total * 10) / 10,
        reason: reasonFor(best.garment, acc, best.cScore, best.oScore),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

module.exports = { recommend, colorScore };
