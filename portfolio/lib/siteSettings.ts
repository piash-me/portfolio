export type TimelineEntry = {
  year: string;
  title: string;
  company: string;
  description: string;
};

export type StatEntry = {
  label: string;
  value: number;
  suffix: string;
};

export type SocialLink = {
  platform: 'LinkedIn' | 'GitHub' | 'Facebook' | 'Instagram' | 'X (Twitter)' | 'WhatsApp' | 'YouTube' | 'TikTok' | 'Discord' | 'Telegram' | 'Dribbble' | 'Behance' | 'Medium' | 'Other';
  url: string;
  label?: string;
};

export type ExperienceEntry = {
  role: string;
  org: string;
  period: string;
  points: string[];
};

export type EducationEntry = {
  title: string;
  org: string;
  period: string;
};

export type SiteSettings = {
  name: string;
  currentTitle: string;
  company: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtext: string;
  roleTags: string[];
  badgeText: string;
  aboutHeadline: string;
  learningNote: string;
  timeline: TimelineEntry[];
  stats: StatEntry[];
  email: string;
  location: string;
  socialLinks: SocialLink[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: string[];
};

// Site content. Edit the values below and commit; the site rebuilds automatically.
export const fallbackSiteSettings: SiteSettings = {
  name: 'Mohammad Piash',
  currentTitle: 'E-commerce Operations | Logistics Technology | Last-Mile & Fleet Optimization | Project Management | Process Improvement | Operations Analytics',
  company: 'Al-Dawaa Medical Services Co.',
  heroEyebrow: 'E-COMMERCE OPERATIONS & TECHNICAL SPECIALIST',
  heroHeadline: 'Building efficient, |data-driven operations| at scale.',
  heroSubtext: "Behind every on-time delivery is a plan, a fleet and a system that worked. I build all three: planning operations, optimizing fleets and carriers, and working with technology teams on requirements, testing and root-cause fixes. Data shows me where to improve, and I build the tools to act on it. Curious by default, practical by habit.",
  roleTags: [
    'E-commerce & Last-Mile Operations',
    'Fleet & Carrier Optimization',
    'Logistics Technology & Systems',
    'Project Management & Process Improvement',
    'Operations Analytics',
  ],
  badgeText: 'OPEN TO OPPORTUNITIES',
  aboutHeadline: 'Every role built the next.',
  learningNote: 'Learning is my first choice — there is always another skill worth picking up.',
  timeline: [
    { year: '2019', title: 'Field Delivery Operations — Mrsool & HungerStation', company: 'Buraydah, Al Qasim', description: 'Hands-on last-mile delivery execution, the foundation for the planning work that followed.' },
    { year: '2022', title: 'Field Delivery Operations', company: 'Al-Dawaa Medical Services Co. — Jazan', description: 'Moved into e-commerce delivery operations.' },
    { year: '2022', title: 'Promoted to E-commerce Operations Team Leader', company: 'Al-Dawaa Medical Services Co. — East Region', description: 'Took ownership of OTD, rider utilization, and team performance across the East Region.' },
    { year: '2025 – Present', title: 'E-commerce Operations & Technical Specialist', company: 'Al-Dawaa Medical Services Co. — Riyadh', description: 'Planning and optimizing last-mile delivery, and working with technology teams on requirements, UAT, system validation and root cause analysis.' },
  ],
  stats: [
    { label: 'Years in E-commerce Ops', value: 4, suffix: '+' },
    { label: 'Years in Last-Mile Delivery', value: 7, suffix: '+' },
    { label: 'Core KPIs Owned', value: 5, suffix: '' },
    { label: 'Certifications', value: 5, suffix: '' },
  ],
  email: '', // intentionally blank: the address lives in lib/contact.ts and is only revealed on click
  location: 'Al Khobar, Eastern, Saudi Arabia',
  socialLinks: [
    { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/mohammadpiash' },
    { platform: 'GitHub', url: 'https://github.com/piash-me' },
    { platform: 'WhatsApp', url: 'https://wa.me/966562677858' },
  ],
  experience: [
    { role: 'E-commerce Operations & Technical Specialist', org: 'Al-Dawaa Medical Services Co. — Riyadh (Hybrid)', period: 'Sep 2025 – Present', points: [
      'Plan and optimize delivery operations by analyzing demand, fleet capacity, driver utilization, delivery performance and operational constraints, for standard and quick-commerce.',
      'Work with technology teams and solution providers to turn business and operational requirements into system capabilities: requirement analysis, process design, UAT and system validation.',
      'Investigate issues, run Root Cause Analysis and drive continuous improvement of last-mile platforms and operational workflows.',
      'Support fleet planning and management: fleet capacity, vehicle availability, driver allocation, utilization, serviceability and operational readiness.',
      'Use a data-driven approach, with Excel and Power BI reporting, to identify improvement opportunities.',
    ]},
    { role: 'E-commerce Operations Team Leader', org: 'Al-Dawaa Medical Services Co. — Al Khobar (Hybrid)', period: 'Sep 2022 – Sep 2025', points: [
      'Promoted from field delivery operations, taking ownership of OTD, rider utilization and team performance across the East Region.',
    ]},
    { role: 'Last-Mile Field Delivery Operations', org: 'Mrsool & HungerStation (Buraydah, Al Qasim); Al-Dawaa Medical Services Co. (Jazan)', period: 'Jan 2019 – Sep 2022', points: [
      'Hands-on last-mile delivery execution across two major Saudi delivery platforms and, from Mar 2022, Al-Dawaa e-commerce delivery operations in the Jazan Region.',
      'Built the frontline knowledge of routes, customers and delivery constraints that informs operational planning today.',
    ]},
    { role: 'WordPress Developer & Frontend Web Developer', org: 'Fiverr (Freelance) — Riyadh', period: 'Jan 2019 – Mar 2021', points: [
      'Built and customized WordPress sites and frontend web projects for freelance clients.',
    ]},
  ],
  education: [
    { title: 'Studied Entrepreneurship Development', org: 'Islamia Technical And Business Management College', period: 'Jan 2013 – Dec 2014' },
  ],
  certifications: [
    'Microsoft Excel — Data Analysis with Excel Pivot Tables',
    'Cyber Security (Honors: Cyber Security Expert)',
  ],
};

export async function getSiteSettings(): Promise<SiteSettings> {
  return fallbackSiteSettings;
}
