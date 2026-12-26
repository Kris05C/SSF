export interface SwatchStyle {
  name: string;
  hex: string;
  grainHex: string;
  description: string;
}

const FINISH_SWATCH_MAP: Array<{ match: string; style: SwatchStyle }> = [
  {
    match: "satin oil",
    style: {
      name: "Natural Satin Oil",
      hex: "#A67648",
      grainHex: "#7E532C",
      description: "Warm golden-brown natural oil accentuating open teak grain",
    },
  },
  {
    match: "honey",
    style: {
      name: "Warm Honey Teak",
      hex: "#B88142",
      grainHex: "#8B5B25",
      description: "Sunlit honey tone with soft satin hand-rubbed sheen",
    },
  },
  {
    match: "amber",
    style: {
      name: "Warm Amber Oil",
      hex: "#9B6334",
      grainHex: "#6D401D",
      description: "Rich amber warmth highlighting swirled sheesham ribbons",
    },
  },
  {
    match: "matte lacquer",
    style: {
      name: "Natural Matte Lacquer",
      hex: "#8F613B",
      grainHex: "#684223",
      description: "Low-sheen protective seal preserving raw timber character",
    },
  },
  {
    match: "walnut",
    style: {
      name: "Smoked Walnut",
      hex: "#5B3E2E",
      grainHex: "#3C261A",
      description: "Deep roasted umber stain for moody architectural interiors",
    },
  },
  {
    match: "espresso",
    style: {
      name: "Deep Espresso Stain",
      hex: "#3A251B",
      grainHex: "#22140E",
      description: "Dark espresso tone with subtle pore contrast",
    },
  },
  {
    match: "antique",
    style: {
      name: "Antique Teak",
      hex: "#7A5030",
      grainHex: "#54331A",
      description: "Aged heritage patina inspired by vintage coastal homes",
    },
  },
];

export function getFinishSwatch(finishLabel: string): SwatchStyle {
  const lower = finishLabel.toLowerCase();
  const found = FINISH_SWATCH_MAP.find((entry) => lower.includes(entry.match));
  if (found) return found.style;
  return {
    name: finishLabel,
    hex: "#8D5E38",
    grainHex: "#633F22",
    description: "Hand-finished solid timber surface",
  };
}
