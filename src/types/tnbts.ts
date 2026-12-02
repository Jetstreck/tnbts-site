export type Locale = 'id' | 'en';

export type DestinationId = 'bromo' | 'ranu-regulo' | 'semeru';

export type VisitorNationality = 'wni' | 'wna';

export type PlanCategoryId =
  | 'how-to-get-there'
  | 'regulations'
  | 'safety'
  | 'ticketing';

export interface BilingualText {
  id: string;
  en: string;
}

export interface DestinationInfo {
  id: DestinationId;
  name: BilingualText;
  shortName: BilingualText;
  tagline: BilingualText;
  summary: BilingualText;
  gates: string[];
  stayRange: BilingualText;
  requirements: { id: string[]; en: string[] };
  image: string;
  imageAlt: BilingualText;
}

export interface PlanCategoryItem {
  id: PlanCategoryId;
  title: BilingualText;
  shortLine: BilingualText;
  details: { id: string[]; en: string[] };
}

export interface OfficialAnnouncement {
  id: string;
  date: string;
  title: BilingualText;
  summary?: BilingualText;
}
