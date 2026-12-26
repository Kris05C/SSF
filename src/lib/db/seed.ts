import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/auth/session";

interface SeedCategory {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image_url: string;
  sort_order: number;
}

interface SeedProduct {
  sku: string;
  slug: string;
  category_slug: string;
  name: string;
  subtitle: string;
  description: string;
  timber_species: string;
  finish_options: string[];
  dimensions_cm: string;
  price_inr: number;
  compare_at_inr: number | null;
  lead_time_weeks: number;
  in_stock: number;
  is_featured: number;
  is_customizable: number;
  image_url: string;
  gallery_urls: string[];
  care_notes: string;
}

const CATEGORIES: SeedCategory[] = [
  {
    slug: "living-room",
    name: "Living Room",
    tagline: "Grounded timber silhouettes for serene gathering spaces",
    description:
      "Handcrafted solid teakwood sofas, architectural coffee tables, woven rattan lounge chairs, and low-profile media consoles proportioned for modern Indian homes.",
    image_url: "/images/hero-living.jpg",
    sort_order: 1,
  },
  {
    slug: "dining-gathering",
    name: "Dining & Gathering",
    tagline: "Heirloom tables built for generations of shared meals",
    description:
      "Full-stave solid teak and sheesham dining tables paired with hand-woven natural cane chairs and mortise-and-tenon benches.",
    image_url: "/images/collection-dining.jpg",
    sort_order: 2,
  },
  {
    slug: "bedroom-sanctuary",
    name: "Bedroom Sanctuary",
    tagline: "Calm joinery and natural cane in restful proportions",
    description:
      "King and queen platform beds, woven cane headboards, bedside tables, and tall solid-wood wardrobes crafted from kiln-seasoned timber.",
    image_url: "/images/collection-bedroom.jpg",
    sort_order: 3,
  },
  {
    slug: "study-office",
    name: "Study & Executive",
    tagline: "Architectural writing desks and library shelving",
    description:
      "Executive solid-teak desks with brushed brass hardware, saddle-leather study chairs, and bespoke wall-to-wall bookcases.",
    image_url: "/images/collection-study.jpg",
    sort_order: 4,
  },
  {
    slug: "bespoke-storage",
    name: "Bespoke Storage & Consoles",
    tagline: "Custom credenzas, mandirs, and architectural cabinetry",
    description:
      "Made-to-measure sideboards, slatted teak credenzas, crockery cabinets, and custom home mandirs built to exact architectural drawings.",
    image_url: "/images/craftsmanship-studio.jpg",
    sort_order: 5,
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    sku: "SSF-LIV-001",
    slug: "aravalli-teak-3-seater-sofa",
    category_slug: "living-room",
    name: "Aravalli Teak 3-Seater Sofa",
    subtitle: "Kiln-seasoned CP teak frame with unbleached Belgian linen upholstery",
    description:
      "Anchored by exposed mortise-and-tenon rails and gently chamfered armrests, the Aravalli Sofa pairs architectural Indian joinery with deep pocket-sprung cushions upholstered in breathable unbleached linen.",
    timber_species: "Central Provinces (CP) Teak",
    finish_options: ["Natural Satin Oil", "Warm Honey Teak", "Deep Espresso Stain"],
    dimensions_cm: "218 × 90 × 76 cm",
    price_inr: 74500,
    compare_at_inr: null,
    lead_time_weeks: 4,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/hero-living.jpg",
    gallery_urls: ["/images/hero-living.jpg", "/images/craftsmanship-studio.jpg"],
    care_notes:
      "Dust weekly with a dry microfiber cloth. Re-nourish exposed teak twice yearly using food-safe beeswax or tung oil.",
  },
  {
    sku: "SSF-LIV-002",
    slug: "narmada-sculpted-coffee-table",
    category_slug: "living-room",
    name: "Narmada Sculpted Coffee Table",
    subtitle: "Thick-slab solid sheesham top on monolithic timber plinths",
    description:
      "Carved with soft organic chamfers along a 45 mm seasoned sheesham top, the Narmada Table showcases continuous heartwood grain supported by twin recessed slab legs.",
    timber_species: "North Indian Sheesham",
    finish_options: ["Natural Matte Lacquer", "Warm Amber Oil", "Smoked Walnut"],
    dimensions_cm: "135 × 75 × 38 cm",
    price_inr: 24500,
    compare_at_inr: null,
    lead_time_weeks: 3,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/hero-living.jpg",
    gallery_urls: ["/images/hero-living.jpg", "/images/craftsmanship-studio.jpg"],
    care_notes:
      "Use coasters under hot vessels. Wipe spills promptly and avoid direct harsh sunlight for prolonged periods.",
  },
  {
    sku: "SSF-LIV-003",
    slug: "malabar-cane-lounge-chair",
    category_slug: "living-room",
    name: "Malabar Woven Cane Lounge Chair",
    subtitle: "Raked solid teak frame with double-woven natural rattan",
    description:
      "Inspired by mid-century coastal verandas, the Malabar Lounge Chair features a reclined backrest and seat hand-caned in tight herringbone rattan for airy year-round comfort.",
    timber_species: "Seasoned Burma-Grade Teak",
    finish_options: ["Natural Satin Oil", "Warm Honey Teak"],
    dimensions_cm: "68 × 74 × 76 cm",
    price_inr: 21500,
    compare_at_inr: null,
    lead_time_weeks: 3,
    in_stock: 1,
    is_featured: 0,
    is_customizable: 1,
    image_url: "/images/hero-living.jpg",
    gallery_urls: ["/images/hero-living.jpg"],
    care_notes:
      "Lightly mist the underside of natural cane once every six months in dry climates to keep fibers supple.",
  },
  {
    sku: "SSF-DIN-001",
    slug: "udaipur-8-seater-teak-dining-table",
    category_slug: "dining-gathering",
    name: "Udaipur 8-Seater Teak Dining Table",
    subtitle: "Full-length wedged mortise-and-tenon teak dining table",
    description:
      "Designed as the centerpiece of family gatherings, the Udaipur Dining Table highlights through-tenon corner joinery, tapered octagonal legs, and a silky hand-rubbed oil finish resistant to everyday dining.",
    timber_species: "Central Provinces (CP) Teak",
    finish_options: ["Natural Satin Oil", "Warm Honey Teak", "Antique Teak"],
    dimensions_cm: "240 × 105 × 76 cm",
    price_inr: 68000,
    compare_at_inr: null,
    lead_time_weeks: 5,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/collection-dining.jpg",
    gallery_urls: ["/images/collection-dining.jpg", "/images/craftsmanship-studio.jpg"],
    care_notes:
      "Clean with a damp soft cloth followed by a dry wipe. Refinish top coat effortlessly with satin wax balm every 12 months.",
  },
  {
    sku: "SSF-DIN-002",
    slug: "jaipur-cane-back-dining-chair-set",
    category_slug: "dining-gathering",
    name: "Jaipur Cane-Back Dining Chair (Pair)",
    subtitle: "Sculpted teak frame, breathable cane backrest, boucle seat pad",
    description:
      "Ergonomically curved solid teak rails embrace an airy hand-woven rattan backrest, paired with high-resilience cushioned seating upholstered in stain-resistant oatmeal boucle.",
    timber_species: "Seasoned Teak & Natural Cane",
    finish_options: ["Natural Satin Oil", "Warm Honey Teak"],
    dimensions_cm: "52 × 54 × 84 cm",
    price_inr: 23000,
    compare_at_inr: null,
    lead_time_weeks: 3,
    in_stock: 1,
    is_featured: 0,
    is_customizable: 1,
    image_url: "/images/collection-dining.jpg",
    gallery_urls: ["/images/collection-dining.jpg"],
    care_notes:
      "Spot-clean boucle fabric with mild pH-neutral upholstery foam. Vacuum cane weave gently with a soft brush attachment.",
  },
  {
    sku: "SSF-BED-001",
    slug: "sagar-cane-king-platform-bed",
    category_slug: "bedroom-sanctuary",
    name: "Sagar Woven Cane King Platform Bed",
    subtitle: "Rounded solid sheesham headboard inset with artisanal cane",
    description:
      "Our signature bedroom heirloom balances warm timber warmth with acoustic calm. Crafted with reinforced center-beam support, silent felt-lined slat rails, and optional concealed hydraulic storage.",
    timber_species: "North Indian Sheesham & Cane",
    finish_options: ["Warm Amber Oil", "Natural Matte Lacquer", "Deep Espresso Stain"],
    dimensions_cm: "212 × 192 × 112 cm",
    price_inr: 56000,
    compare_at_inr: null,
    lead_time_weeks: 4,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/collection-bedroom.jpg",
    gallery_urls: ["/images/collection-bedroom.jpg", "/images/craftsmanship-studio.jpg"],
    care_notes:
      "Assembly included across service zones. Check slat tension once after the first monsoon season.",
  },
  {
    sku: "SSF-BED-002",
    slug: "sagar-rattan-bedside-table",
    category_slug: "bedroom-sanctuary",
    name: "Sagar Rattan Bedside Table",
    subtitle: "Single-drawer solid sheesham nightstand with lower open shelf",
    description:
      "Proportioned to sit seamlessly beside the Sagar Platform Bed, offering a soft-close rattan-faced drawer with carved finger pull and generous lower book shelf.",
    timber_species: "North Indian Sheesham & Cane",
    finish_options: ["Warm Amber Oil", "Natural Matte Lacquer"],
    dimensions_cm: "52 × 42 × 56 cm",
    price_inr: 13500,
    compare_at_inr: null,
    lead_time_weeks: 2,
    in_stock: 1,
    is_featured: 0,
    is_customizable: 1,
    image_url: "/images/collection-bedroom.jpg",
    gallery_urls: ["/images/collection-bedroom.jpg"],
    care_notes:
      "Avoid placing unglazed wet ceramics directly on oiled wood surfaces.",
  },
  {
    sku: "SSF-STD-001",
    slug: "deccan-executive-teak-desk",
    category_slug: "study-office",
    name: "Deccan Executive Teak Writing Desk",
    subtitle: "Double-pedestal solid teak desk with brushed solid brass pulls",
    description:
      "Built for focused leadership and creative studios alike, the Deccan Desk integrates six dovetailed drawers, concealed rear cable routing, and hand-finished solid brass pulls.",
    timber_species: "Central Provinces (CP) Teak",
    finish_options: ["Natural Satin Oil", "Smoked Walnut", "Warm Honey Teak"],
    dimensions_cm: "165 × 80 × 76 cm",
    price_inr: 46500,
    compare_at_inr: null,
    lead_time_weeks: 4,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/collection-study.jpg",
    gallery_urls: ["/images/collection-study.jpg", "/images/craftsmanship-studio.jpg"],
    care_notes:
      "Condition brass pulls occasionally with dry flannel to preserve natural aged patina.",
  },
  {
    sku: "SSF-STD-002",
    slug: "deccan-leather-study-chair",
    category_slug: "study-office",
    name: "Deccan Teak & Saddle Leather Study Chair",
    subtitle: "Sculpted timber armrests with vegetable-tanned cognac leather",
    description:
      "Designed for multi-hour posture comfort without sacrificing architectural warmth, pairing a steam-bent teak backrest rail with supple full-grain cognac leather upholstery.",
    timber_species: "Seasoned Burma-Grade Teak",
    finish_options: ["Natural Satin Oil + Cognac Leather", "Smoked Walnut + Espresso Leather"],
    dimensions_cm: "62 × 60 × 82 cm",
    price_inr: 22500,
    compare_at_inr: null,
    lead_time_weeks: 3,
    in_stock: 1,
    is_featured: 0,
    is_customizable: 1,
    image_url: "/images/collection-study.jpg",
    gallery_urls: ["/images/collection-study.jpg"],
    care_notes:
      "Apply natural leather balm annually to keep full-grain hide nourished.",
  },
  {
    sku: "SSF-STR-001",
    slug: "kaveri-slatted-teak-credenza",
    category_slug: "bespoke-storage",
    name: "Kaveri Slatted Teak Credenza",
    subtitle: "Architectural tambour-inspired media & dining sideboard",
    description:
      "Featuring hand-milled vertical teak slats, adjustable interior shelving, soft-close brass hinges, and rear acoustic ventilation—ideal for both living rooms and formal dining spaces.",
    timber_species: "Central Provinces (CP) Teak",
    finish_options: ["Natural Satin Oil", "Warm Honey Teak", "Deep Espresso Stain"],
    dimensions_cm: "180 × 45 × 78 cm",
    price_inr: 44000,
    compare_at_inr: null,
    lead_time_weeks: 4,
    in_stock: 1,
    is_featured: 1,
    is_customizable: 1,
    image_url: "/images/craftsmanship-studio.jpg",
    gallery_urls: ["/images/craftsmanship-studio.jpg", "/images/hero-living.jpg"],
    care_notes:
      "Level adjustable brass floor glides during installation to ensure crisp door alignment.",
  },
];

export function seedUsersIfEmpty(db: DatabaseSync): void {
  const userCountRow = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (Number(userCountRow?.count ?? 0) > 0) {
    return;
  }

  const devOwnerPass = process.env.DEV_OWNER_PASSWORD || "SsfOwner#2026";
  const devManagerPass = process.env.DEV_MANAGER_PASSWORD || "SsfManager#2026";
  const devCustomerPass = process.env.DEV_CUSTOMER_PASSWORD || "SsfCustomer#2026";

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role, branch_scope)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    "Owner Account",
    "owner@shivsagarfurniture.local",
    "+91 00000 00001",
    hashPassword(devOwnerPass),
    "owner",
    "all",
  );
  insertUser.run(
    "Branch Manager Account",
    "manager@shivsagarfurniture.local",
    "+91 00000 00002",
    hashPassword(devManagerPass),
    "manager",
    "primary",
  );
  insertUser.run(
    "Aarav Customer",
    "customer@shivsagarfurniture.local",
    "+91 98201 11111",
    hashPassword(devCustomerPass),
    "customer",
    null,
  );
  insertUser.run(
    "Meera Customer",
    "customer2@shivsagarfurniture.local",
    "+91 98201 22222",
    hashPassword(devCustomerPass),
    "customer",
    null,
  );
}

export function seedBranchesAndSettingsIfEmpty(db: DatabaseSync): void {
  const branchCount = Number(db.prepare("SELECT COUNT(*) AS count FROM branches").get()?.count ?? 0);
  if (branchCount === 0) {
    const insertBranch = db.prepare(`
      INSERT INTO branches (
        slug, branch_type, name, address, city, landmark,
        phone, whatsapp_digits, business_hours, map_url,
        latitude, longitude, manager_name, manager_phone,
        verification_status, verification_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertBranch.run(
      "primary",
      "primary",
      "Shiv Sagar Furniture — Primary Showroom",
      process.env.NEXT_PUBLIC_PRIMARY_BRANCH_ADDRESS?.trim() || "",
      process.env.NEXT_PUBLIC_PRIMARY_BRANCH_CITY?.trim() || "",
      "",
      "+91 9819957018",
      "919819957018",
      "Mon–Sun: 10:30 AM – 8:30 PM",
      "",
      "",
      "",
      process.env.NEXT_PUBLIC_MANAGER_NAME?.trim() || "Chandrabhan Ramsamujh Chaurasiya",
      "+91 9819957018",
      "pending",
      "Awaiting owner address confirmation and verification approval.",
    );

    insertBranch.run(
      "secondary",
      "secondary",
      "Shiv Sagar Furniture — Secondary Branch",
      process.env.NEXT_PUBLIC_SECONDARY_BRANCH_ADDRESS?.trim() || "",
      process.env.NEXT_PUBLIC_SECONDARY_BRANCH_CITY?.trim() || "",
      "",
      "+91 7559315089",
      "917559315089",
      "Mon–Sun: 10:30 AM – 8:30 PM",
      "",
      "",
      "",
      "",
      "+91 7559315089",
      "pending",
      "Awaiting owner address confirmation and verification approval.",
    );
  }

  const settingsCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM business_settings").get()?.count ?? 0,
  );
  if (settingsCount === 0) {
    const insertSetting = db.prepare(`
      INSERT INTO business_settings (key, value) VALUES (?, ?)
    `);
    const defaults: Array<[string, string]> = [
      [
        "founder_name",
        process.env.NEXT_PUBLIC_FOUNDER_NAME?.trim() || "Chandrabhan Ramsamujh Chaurasiya",
      ],
      [
        "manager_name",
        process.env.NEXT_PUBLIC_MANAGER_NAME?.trim() || "Chandrabhan Ramsamujh Chaurasiya",
      ],
      ["gstin", process.env.NEXT_PUBLIC_BUSINESS_GSTIN?.trim() || ""],
      [
        "support_email",
        process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "concierge@shivsagarfurniture.com",
      ],
      [
        "payment_policy",
        "Full UPI, Full Card, or Cash on Delivery with 20% online advance and 80% balance payable at delivery.",
      ],
      [
        "warranty_policy",
        "Structural joinery and craftsmanship warranty terms are confirmed on your order invoice.",
      ],
    ];
    for (const [key, val] of defaults) {
      insertSetting.run(key, val);
    }
  }
}

export function seedIfEmpty(db: DatabaseSync): void {
  seedUsersIfEmpty(db);
  seedBranchesAndSettingsIfEmpty(db);

  const existingCountRow = db.prepare("SELECT COUNT(*) AS count FROM categories").get();
  const categoryCount = Number(existingCountRow?.count ?? 0);

  if (categoryCount > 0) {
    return;
  }

  db.exec("BEGIN");
  try {
    const insertCategory = db.prepare(`
      INSERT INTO categories (slug, name, tagline, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const categoryIds = new Map<string, number>();

    for (const cat of CATEGORIES) {
      const res = insertCategory.run(
        cat.slug,
        cat.name,
        cat.tagline,
        cat.description,
        cat.image_url,
        cat.sort_order,
      );
      categoryIds.set(cat.slug, Number(res.lastInsertRowid));
    }

    const insertProduct = db.prepare(`
      INSERT INTO products (
        sku, slug, category_id, name, subtitle, description,
        timber_species, finish_options, dimensions_cm,
        price_inr, compare_at_inr, lead_time_weeks,
        in_stock, is_featured, is_customizable,
        image_url, gallery_urls, care_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const prod of PRODUCTS) {
      const catId = categoryIds.get(prod.category_slug);
      if (!catId) continue;

      insertProduct.run(
        prod.sku,
        prod.slug,
        catId,
        prod.name,
        prod.subtitle,
        prod.description,
        prod.timber_species,
        JSON.stringify(prod.finish_options),
        prod.dimensions_cm,
        prod.price_inr,
        prod.compare_at_inr,
        prod.lead_time_weeks,
        prod.in_stock,
        prod.is_featured,
        prod.is_customizable,
        prod.image_url,
        JSON.stringify(prod.gallery_urls),
        prod.care_notes,
      );
    }

    db.prepare(`
      INSERT INTO inquiries (
        reference_code, inquiry_type, customer_name, customer_email, customer_phone,
        city, product_id, product_name, preferred_timber, preferred_finish,
        dimensions_note, budget_band, quantity, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "SSF-2026-1001",
      "custom",
      "Aarav Mehta (Studio Mehta Architects)",
      "aarav@studiomehta.in",
      "+91 98201 00000",
      "Mumbai",
      null,
      "Bespoke 10-Seater Live-Edge Dining Table",
      "Central Provinces (CP) Teak",
      "Natural Satin Oil",
      "300 × 110 × 76 cm",
      "₹1.5L – ₹2.5L",
      1,
      "Sample architectural trade inquiry seeded during platform setup for workflow verification.",
      "reviewed",
    );

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
