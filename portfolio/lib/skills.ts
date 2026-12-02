export type Skill = { name: string; level: number };

export type SkillCategory = {
  label: string;
  colorHex: string;
  skills: Skill[];
};

export const fallbackSkills: SkillCategory[] = [
  { label: 'Operations', colorHex: 'var(--series-1)', skills: [
    { name: 'Last-Mile Delivery Ops', level: 95 }, { name: 'OTD & SLA Management', level: 92 },
    { name: 'Rider/3PL Coordination', level: 90 }, { name: 'Root Cause Analysis', level: 85 },
  ]},
  { label: 'Data Analysis Applied to Ops', colorHex: 'var(--series-2)', skills: [
    { name: 'Data Visualization & Dashboarding', level: 85 }, { name: 'Excel (Pivot Tables)', level: 92 },
    { name: 'Power BI', level: 70 }, { name: 'SQL', level: 45 },
  ]},
  { label: 'Automation & AI', colorHex: 'var(--series-3)', skills: [
    { name: 'ChatGPT / AI Tools', level: 80 }, { name: 'Google Bard', level: 70 },
    { name: 'Cyber Security Awareness', level: 75 }, { name: 'Python', level: 35 },
  ]},
  { label: 'Leadership', colorHex: 'var(--series-4)', skills: [
    { name: 'Team Leadership', level: 92 }, { name: 'Driver Performance Coaching', level: 88 },
    { name: 'Cross-Functional Coordination', level: 85 },
  ]},
];

// The previous design stored these five colours as the default accents in the CMS. To retheme
// without anyone having to re-edit every category in Sanity Studio, those exact legacy values are
// swapped for the current palette's series tones (which also adapt to light/dark). Any colour an
// admin picked on purpose is left exactly as entered.
const LEGACY_COLOR_MAP: Record<string, string> = {
  '#c77d3d': 'var(--series-1)', // old bronze
  '#8b7cf6': 'var(--series-2)', // old violet
  '#5ec8d8': 'var(--series-3)', // old cyan
  '#d89ec7': 'var(--series-4)', // old pink
};

function applyPalette(list: SkillCategory[]): SkillCategory[] {
  return list.map((c) => ({ ...c, colorHex: LEGACY_COLOR_MAP[(c.colorHex || '').trim().toLowerCase()] || c.colorHex }));
}

export async function getSkills(): Promise<SkillCategory[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return fallbackSkills;
  try {
    const { sanityClient, SKILLS_QUERY } = await import('./sanity');
    const live = await sanityClient.fetch(SKILLS_QUERY);
    return Array.isArray(live) && live.length > 0 ? applyPalette(live) : fallbackSkills;
  } catch {
    return fallbackSkills;
  }
}
