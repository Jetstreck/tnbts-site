const STORAGE_KEY = 'tnbts.siteConfig';

export interface SiteConfig {
  semeruHikeLimit: {
    max: number;
    perYear: boolean;
  };
}

const DEFAULT_CONFIG: SiteConfig = {
  semeruHikeLimit: { max: 2, perYear: true },
};

export function getSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<SiteConfig>) };
  } catch {
    // fall through to defaults
  }
  return DEFAULT_CONFIG;
}

export function setSiteConfig(patch: Partial<SiteConfig>): SiteConfig {
  const next = { ...getSiteConfig(), ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
