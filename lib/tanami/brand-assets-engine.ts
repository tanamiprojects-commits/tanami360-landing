export type AssetPosition = "object-left" | "object-center" | "object-right";

export interface BrandAssetItem {
  id: string;
  title: string;
  locationLabel: string;
  url: string;
  fallbackUrl: string;
  position: AssetPosition;
  overlayOpacity: number;
}

export interface BrandAssetsRegistry {
  updatedAt: string;
  items: Record<string, BrandAssetItem>;
}

export const DEFAULT_BRAND_ASSETS: BrandAssetsRegistry = {
  updatedAt: "2026-12-29T00:00:00.000Z",
  items: {
    dashboardHero: {
      id: "dashboardHero",
      title: "באנר ראשי — האזור האישי (/dashboard)",
      locationLabel: "האזור האישי וסביבת העבודה היומיומית",
      url: "/images/studio/dashboard-personal-hero.jpg",
      fallbackUrl: "/images/studio/tab-personal-zone-hero.jpg",
      position: "object-left",
      overlayOpacity: 75,
    },
    homeHero: {
      id: "homeHero",
      title: "באנר ראשי — דף הבית (/)",
      locationLabel: "עמוד הנחיתה הראשי",
      url: "/images/studio/tanami360_home_hero.jpg",
      fallbackUrl: "/images/studio/tanami360_home_hero.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    mainLogo: {
      id: "mainLogo",
      title: "לוגו המותג הראשי",
      locationLabel: "סרגל ניווט עליון, פוטר ו-Flow",
      url: "/images/studio/tanami360_main_logo.jpg",
      fallbackUrl: "/images/studio/tanami360_main_logo.jpg",
      position: "object-center",
      overlayOpacity: 0,
    },
    ogBanner: {
      id: "ogBanner",
      title: "תמונת שיתוף חברתית (OpenGraph)",
      locationLabel: "תצוגה מקדימה בוואטסאפ וברשתות",
      url: "/images/studio/tanami360_og_banner.jpg",
      fallbackUrl: "/images/studio/tanami360_og_banner.jpg",
      position: "object-center",
      overlayOpacity: 0,
    },
    toolsHero: {
      id: "toolsHero",
      title: "באנר לשונית — כלי עבודה (/tools)",
      locationLabel: "אולר הכלים החכמים",
      url: "/images/studio/tab-work-tools-hero.jpg",
      fallbackUrl: "/images/studio/tab-work-tools-hero.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    messagesHero: {
      id: "messagesHero",
      title: "באנר לשונית — מחולל מסרים (/tools/message-studio)",
      locationLabel: "סטודיו מסרים ותבניות",
      url: "/images/studio/tab-messages-hero.jpg",
      fallbackUrl: "/images/studio/tab-messages-hero.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    playbooksHero: {
      id: "playbooksHero",
      title: "באנר לשונית — מסלולים ותמחור (/pricing)",
      locationLabel: "עמוד מסלולים ותמחור",
      url: "/images/studio/tab-playbooks-hero.jpg",
      fallbackUrl: "/images/studio/tab-playbooks-hero.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    myVaultHero: {
      id: "myVaultHero",
      title: "לוגו ובאנר — כספת סודות (/tools/my-vault)",
      locationLabel: "כספת AES-256 מוצפנת",
      url: "/images/studio/tanami360_my_vault.jpg",
      fallbackUrl: "/images/studio/tanami360_my_vault.jpg",
      position: "object-left",
      overlayOpacity: 65,
    },
    vaultLocationsHero: {
      id: "vaultLocationsHero",
      title: "באנר מצב ריק — בית ומיקומים (My-Vault)",
      locationLabel: "לשונית מיקומים בבית",
      url: "/images/studio/vault-home-locations-hero.jpg",
      fallbackUrl: "/images/studio/vault-home-locations-hero.jpg",
      position: "object-left",
      overlayOpacity: 60,
    },
    vaultSharesHero: {
      id: "vaultSharesHero",
      title: "באנר מצב ריק — שיתופים מהירים (My-Vault)",
      locationLabel: "לשונית שיתוף מהיר לוואטסאפ",
      url: "/images/studio/vault-quick-shares-hero.jpg",
      fallbackUrl: "/images/studio/vault-quick-shares-hero.jpg",
      position: "object-left",
      overlayOpacity: 60,
    },
    cryptoVaultsHero: {
      id: "cryptoVaultsHero",
      title: "באנר מרכז — 6 כספות הקריפטו (/tools/crypto-vaults)",
      locationLabel: "מרכז Web3 וארנקי Non-Custodial",
      url: "/images/studio/crypto-vaults-hero.jpg",
      fallbackUrl: "/images/studio/tanami360_crypto_vaults.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    flowArcadeHero: {
      id: "flowArcadeHero",
      title: "באנר מכונת ניקוי הראש (/flow)",
      locationLabel: "מיקרו-פרודוקטיביות ב-60 שניות",
      url: "/images/studio/flow-arcade-hero.jpg",
      fallbackUrl: "/images/studio/flow-arcade-hero.jpg",
      position: "object-left",
      overlayOpacity: 70,
    },
    platformsBanner: {
      id: "platformsBanner",
      title: "תצוגת פלטפורמות וסיידבר הסטודיו",
      locationLabel: "סרגל צד ותצוגת SaaS",
      url: "/images/studio/tanami360_platforms.jpg",
      fallbackUrl: "/images/studio/tanami360_platforms.jpg",
      position: "object-center",
      overlayOpacity: 50,
    },
  },
};

export const STUDIO_PRESET_GALLERY: { label: string; url: string }[] = [
  { label: "Hero אזור אישי (חדש)", url: "/images/studio/dashboard-personal-hero.jpg" },
  { label: "Hero דף הבית", url: "/images/studio/tanami360_home_hero.jpg" },
  { label: "Hero אזור אישי (קלאסי)", url: "/images/studio/tab-personal-zone-hero.jpg" },
  { label: "Hero כלי עבודה", url: "/images/studio/tab-work-tools-hero.jpg" },
  { label: "Hero מחולל מסרים", url: "/images/studio/tab-messages-hero.jpg" },
  { label: "Hero מסלולים", url: "/images/studio/tab-playbooks-hero.jpg" },
  { label: "Hero ניקוי ראש (Flow)", url: "/images/studio/flow-arcade-hero.jpg" },
  { label: "Hero 6 כספות קריפטו", url: "/images/studio/crypto-vaults-hero.jpg" },
  { label: "כספת My-Vault", url: "/images/studio/tanami360_my_vault.jpg" },
  { label: "מיקומים בבית (My-Vault)", url: "/images/studio/vault-home-locations-hero.jpg" },
  { label: "שיתופים מהירים (My-Vault)", url: "/images/studio/vault-quick-shares-hero.jpg" },
  { label: "פלטפורמות הסטודיו", url: "/images/studio/tanami360_platforms.jpg" },
  { label: "באנר שיתוף OpenGraph", url: "/images/studio/tanami360_og_banner.jpg" },
  { label: "לוגו המותג הראשי", url: "/images/studio/tanami360_main_logo.jpg" },
];

export function mergeBrandAssets(incoming?: Partial<BrandAssetsRegistry> | null): BrandAssetsRegistry {
  const mergedItems: Record<string, BrandAssetItem> = {};
  for (const [key, def] of Object.entries(DEFAULT_BRAND_ASSETS.items)) {
    const inc = incoming?.items?.[key];
    mergedItems[key] = inc
      ? {
          ...def,
          ...inc,
          url: inc.url && inc.url.trim() ? inc.url.trim() : def.url,
        }
      : { ...def };
  }
  return {
    updatedAt: incoming?.updatedAt || DEFAULT_BRAND_ASSETS.updatedAt,
    items: mergedItems,
  };
}