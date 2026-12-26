export interface CategoryEditorialBrief {
  slug: string;
  headline: string;
  roomClearanceTip: string;
  timberPairing: string;
  keyDimensions: Array<{ label: string; value: string }>;
  careSummary: string;
}

export const CATEGORY_EDITORIAL_BRIEFS: Record<string, CategoryEditorialBrief> = {
  "living-room": {
    slug: "living-room",
    headline: "Balanced Conversation Proportions & Sightlines",
    roomClearanceTip:
      "Leave 40–45 cm between the front of a solid-teak sofa and the coffee table for comfortable legroom, and keep 75–90 cm clear along main room walkways.",
    timberPairing:
      "CP Teak frames pair naturally with unbleached linen or boucle upholstery; Sheesham brings dramatic grain contrast to sculptural coffee tables.",
    keyDimensions: [
      { label: "3-Seater Sofa Span", value: "210 – 225 cm" },
      { label: "Coffee Table Height", value: "36 – 42 cm" },
      { label: "Sofa-to-Table Gap", value: "40 – 45 cm" },
    ],
    careSummary:
      "Position solid-wood frames away from direct afternoon window glare and condition oiled armrests every 6–12 months.",
  },
  "dining-gathering": {
    slug: "dining-gathering",
    headline: "Dining Table Lengths & Chair Pull-Out Space",
    roomClearanceTip:
      "Allow at least 90 cm from the table edge to the nearest wall or sideboard so diners can pull out cane-back chairs comfortably.",
    timberPairing:
      "Central Provinces Teak excels for daily dining due to natural oils that resist moisture; pair with breathable hand-woven cane chairs.",
    keyDimensions: [
      { label: "6-Seater Length", value: "175 – 190 cm" },
      { label: "8-Seater Length", value: "230 – 245 cm" },
      { label: "Standard Table Height", value: "75 – 76 cm" },
    ],
    careSummary:
      "Always use trivets under hot serving dishes and wipe spills promptly with a soft damp cloth followed by a dry wipe.",
  },
  "bedroom-sanctuary": {
    slug: "bedroom-sanctuary",
    headline: "Indian Mattress Sizing & Acoustic Calm",
    roomClearanceTip:
      "Standard Indian King mattresses measure 72 × 78 in (183 × 198 cm) and Queen mattresses 60 × 78 in (152 × 198 cm); keep 60–75 cm on both sides for bedside tables.",
    timberPairing:
      "North Indian Sheesham paired with double-woven rattan cane softens headboard acoustics while allowing natural airflow behind pillows.",
    keyDimensions: [
      { label: "King Platform Outer", value: "212 × 192 cm" },
      { label: "Bedside Table Height", value: "52 – 58 cm" },
      { label: "Side Clearance", value: "60 – 75 cm" },
    ],
    careSummary:
      "Inspect center-beam support and slat seating after initial installation and keep natural cane dry-dusted.",
  },
  "study-office": {
    slug: "study-office",
    headline: "Posture Ergonomics & Desk Proportions",
    roomClearanceTip:
      "A 75–76 cm desk height paired with an 80 cm top depth gives ample monitor viewing distance while leaving space for architectural drawings and notebooks.",
    timberPairing:
      "Dense CP Teak desktops finished in satin oil resist pen indentation; pair with vegetable-tanned leather seating for multi-hour comfort.",
    keyDimensions: [
      { label: "Executive Desk Width", value: "150 – 180 cm" },
      { label: "Desk Depth", value: "75 – 85 cm" },
      { label: "Chair Pull-Back Space", value: "90 – 105 cm" },
    ],
    careSummary:
      "Use a leather desk blotter under heavy equipment and wipe solid brass pulls with dry flannel to preserve natural patina.",
  },
  "bespoke-storage": {
    slug: "bespoke-storage",
    headline: "Slatted Ventilation & Wall-Niche Fit",
    roomClearanceTip:
      "A 45 cm credenza depth fits living rooms and narrow dining corridors cleanly without crowding circulation; deep crockery units typically span 50–55 cm.",
    timberPairing:
      "Slatted CP Teak doors conceal media amplifiers and routers while maintaining airflow and remote-control signal pass-through.",
    keyDimensions: [
      { label: "Slim Media Depth", value: "42 – 45 cm" },
      { label: "Dining Sideboard Span", value: "160 – 200 cm" },
      { label: "Standard Height", value: "75 – 82 cm" },
    ],
    careSummary:
      "Level floor glides on uneven stone or tile floors so double cabinet doors align crisply without binding.",
  },
};
