export type Skill = { name: string; level: number };

export type SkillCategory = {
  label: string;
  colorHex: string;
  skills: Skill[];
};

export const fallbackSkills: SkillCategory[] = [
  { label: 'Last-Mile & Fleet Operations', colorHex: 'var(--series-1)', skills: [
    { name: 'E-commerce & Last-Mile Operations', level: 80 }, { name: 'Quick-Commerce Operations', level: 80 }, { name: 'Fleet Planning & Management', level: 80 }, { name: 'Driver & Fleet Utilization', level: 80 }, { name: '3PL Operations', level: 80 }, { name: 'Routing & Dispatch Optimization', level: 80 },
  ]},
  { label: 'Planning & Performance', colorHex: 'var(--series-2)', skills: [
    { name: 'Operations Planning & Optimization', level: 80 }, { name: 'Capacity & Demand Planning', level: 80 }, { name: 'SLA & Delivery Performance Management', level: 80 }, { name: 'Serviceability & Geofencing', level: 80 }, { name: 'Root Cause Analysis', level: 80 },
  ]},
  { label: 'Projects & Systems', colorHex: 'var(--series-3)', skills: [
    { name: 'Project Implementation', level: 80 }, { name: 'Business Requirements & Process Design', level: 80 }, { name: 'UAT & System Validation', level: 80 }, { name: 'Operational Transformation', level: 80 }, { name: 'Process Optimization & Continuous Improvement', level: 80 },
  ]},
  { label: 'Analytics & Tools', colorHex: 'var(--series-4)', skills: [
    { name: 'Operations Analytics & Reporting', level: 80 }, { name: 'Excel (Pivot Tables)', level: 80 }, { name: 'Power BI', level: 80 }, { name: 'SQL', level: 80 }, { name: 'Python', level: 80 }, { name: 'AI Tools', level: 80 },
  ]},
  { label: 'Leadership', colorHex: 'var(--series-1)', skills: [
    { name: 'Team Leadership', level: 80 }, { name: 'Driver Performance Coaching', level: 80 }, { name: 'Cross-Functional Coordination', level: 80 },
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
