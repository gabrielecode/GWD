export interface LocalPageSection {
  h2: string;
  paragraphs: string[];
}

export interface LocalPageFaq {
  q: string;
  a: string;
}

export interface LocalPage {
  slug: string;
  city: string;
  service: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  sections: LocalPageSection[];
  areas: string[];
  sectors: string[];
  faqs: LocalPageFaq[];
  related: string[];
}

export const LOCAL_PAGES: LocalPage[] = [];
