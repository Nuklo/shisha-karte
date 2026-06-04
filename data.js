/**
 * Premium Shisha-Karte - Standarddaten
 * Dieses File enthält die Standard-Sorten für den ersten Start.
 * Der Admin kann diese Daten anpassen, im LocalStorage speichern und als neue data.js exportieren.
 */

const INITIAL_SHISHA_DATA = [
  // --- STANDARD CATEGORY ---
  {
    id: "std-love66",
    name: "Love 66",
    brand: "Adalya",
    description: "Der absolute Klassiker. Süße Honigmelone gepaart mit spritziger Maracuja, saftiger Wassermelone und einer kühlen Eis-Note.",
    price: 16.90,
    category: "standard",
    tags: ["fruchtig", "süß", "ice"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "std-traubeminze",
    name: "Traube Minze",
    brand: "Al Waha",
    description: "Traditioneller Geschmack von dunkler, süßer Weintraube, verfeinert mit einer intensiven, erfrischenden Minznote.",
    price: 15.90,
    category: "standard",
    tags: ["fruchtig", "ice", "stark"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "std-doppelapfel",
    name: "Doppelapfel",
    brand: "Al Fakher",
    description: "Der legendäre Urvater aller Shisha-Sorten. Intensives Anisaroma kombiniert mit der feinen Süße roter und grüner Äpfel.",
    price: 15.90,
    category: "standard",
    tags: ["süß", "stark"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: false,
    isBeginner: false,
    isExtremeIce: false,
    inRandomizer: false
  },
  {
    id: "std-pistazie",
    name: "Pistazie",
    brand: "Holster",
    description: "Cremig, nussig und unwiderstehlich. Feine, geröstete Pistazie abgerundet mit einer süßen Vanillecreme-Note.",
    price: 16.90,
    category: "standard",
    tags: ["cremig", "süß"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: false,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },

  // --- SOCIAL SMOKE ---
  {
    id: "ss-lemonchill",
    name: "Lemon Chill",
    brand: "Social Smoke",
    description: "Sehr spritzige, naturgetreue Zitrone mit einem eiskalten Abgang. Extrem erfrischend und intensiv.",
    price: 19.90,
    category: "social-smoke",
    tags: ["fruchtig", "ice"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: true,
    inRandomizer: true
  },
  {
    id: "ss-watermelonchill",
    name: "Watermelon Chill",
    brand: "Social Smoke",
    description: "Eine süße, saftige Wassermelone kombiniert mit der berühmten kühlen Social Smoke Minznote.",
    price: 19.90,
    category: "social-smoke",
    tags: ["fruchtig", "süß", "ice"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: false,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "ss-bajablue",
    name: "Baja Blue",
    brand: "Social Smoke",
    description: "Eine faszinierende Mischung aus süßen Blaubeeren, saftiger Himbeere und einem Hauch von cremiger Vollmilchschokolade.",
    price: 19.90,
    category: "social-smoke",
    tags: ["fruchtig", "süß", "cremig"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },

  // --- SCHWARZTABAK (DARK LEAF) ---
  {
    id: "st-supernova",
    name: "Supernova",
    brand: "Darkside",
    description: "Pure, arktische Kälte. Kein Eigengeschmack, sondern ein intensiver Ice-Kick, der perfekt zum Mischen geeignet ist.",
    price: 18.90,
    category: "schwarztabak",
    tags: ["ice", "stark"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: false,
    isBeginner: false,
    isExtremeIce: true,
    inRandomizer: false
  },
  {
    id: "st-pinkman",
    name: "Pinkman",
    brand: "Musthave",
    description: "Eine absolute Geschmacksexplosion aus reifer Grapefruit, süß-saurer Erdbeere und einem sirupartigen Himbeer-Guss.",
    price: 18.90,
    category: "schwarztabak",
    tags: ["fruchtig", "süß", "stark"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: true,
    isBeginner: false,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "st-canemint",
    name: "Cane Mint",
    brand: "Tangiers",
    description: "Der stärkste Pfefferminztabak auf dem Markt. Sehr hoher Nikotingehalt und ein unvergleichlich intensiver Geschmack.",
    price: 21.90,
    category: "schwarztabak",
    tags: ["ice", "stark"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: false,
    isBeginner: false,
    isExtremeIce: true,
    inRandomizer: false
  },
  {
    id: "st-pear",
    name: "Pear",
    brand: "Darkside",
    description: "Sehr authentischer, süßer Geschmack einer saftigen Duchesse-Birne mit feiner Würze im Abgang.",
    price: 18.90,
    category: "schwarztabak",
    tags: ["fruchtig", "süß", "stark"],
    isAvailable: true,
    isRecommended: false,
    isBestseller: false,
    isBeginner: false,
    isExtremeIce: false,
    inRandomizer: true
  },

  // --- EMPFEHLUNGEN ---
  {
    id: "rec-africanqueen",
    name: "African Queen",
    brand: "O's Tobacco",
    description: "Eine fruchtige Komposition aus verschiedenen Waldbeeren kombiniert mit einer süßen, reifen Pfirsichnote.",
    price: 17.90,
    category: "empfehlungen",
    tags: ["fruchtig", "süß"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "rec-greenlean",
    name: "Green Lean",
    brand: "Nameless",
    description: "Spritzige Limette trifft auf süßen Waldmeister und eine angenehme, kühle Menthol-Brise.",
    price: 17.90,
    category: "empfehlungen",
    tags: ["fruchtig", "ice"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: false,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "rec-ladykiller",
    name: "Lady Killer",
    brand: "Adalya",
    description: "Süßer Pfirsich, saftige Mango und eine feine Honigmelone, vollendet mit frischer Minze.",
    price: 16.90,
    category: "empfehlungen",
    tags: ["fruchtig", "süß", "ice"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: true,
    isBeginner: true,
    isExtremeIce: false,
    inRandomizer: true
  },

  // --- PREMIUM MIXES ---
  {
    id: "mix-goldsensation",
    name: "Gold Sensation",
    brand: "Lounge Signature",
    description: "Unsere Hausmischung für Genießer: Cremige Pistazie, gepaart mit sanfter Bourbon-Vanille und einem flüssigen Karamell-Kern.",
    price: 22.90,
    category: "premium-mixes",
    tags: ["cremig", "süß"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: true,
    isBeginner: false,
    isExtremeIce: false,
    inRandomizer: true
  },
  {
    id: "mix-iceage",
    name: "Ice-Age Mix",
    brand: "Lounge Signature",
    description: "Nichts für schwache Nerven: Ein arktischer Mix aus Supernova, saurem Beerenmix und eisiger Zitrone. Maximaler Ice-Kick.",
    price: 21.90,
    category: "premium-mixes",
    tags: ["fruchtig", "ice", "stark"],
    isAvailable: true,
    isRecommended: true,
    isBestseller: false,
    isBeginner: false,
    isExtremeIce: true,
    inRandomizer: true
  }
];

const INITIAL_CATEGORIES = [
  { id: "standard", name: "Standard" },
  { id: "social-smoke", name: "Social Smoke" },
  { id: "schwarztabak", name: "Schwarztabak" },
  { id: "empfehlungen", name: "Empfehlungen" },
  { id: "premium-mixes", name: "Premium Mixes" }
];
