// Home-page capabilities: a title and one short description each, written from the owner's own
// LinkedIn summary and role history. No figures or claims beyond that. Exactly 12 so the grid is 4 x 3.
export type Capability = { title: string; description: string; icon: 'truck' | 'fleet' | 'plan' | 'sla' | 'project' | 'map' | 'chart' | 'lead' | 'bolt' | 'search' | 'sparkles' | 'zap' };

export const capabilities: Capability[] = [
  { icon: 'truck', title: 'E-commerce & Last-Mile Operations', description: 'Running day-to-day delivery across regions, from dispatch to doorstep.' },
  { icon: 'zap', title: 'Quick-Commerce Operations', description: 'Designing fast-delivery workflows that stay reliable and affordable at speed.' },
  { icon: 'fleet', title: 'Fleet & Driver Management', description: 'Matching vehicles and drivers to demand: capacity, availability, utilisation and readiness.' },
  { icon: 'plan', title: 'Operations Planning', description: 'Turning demand, capacity and constraints into practical plans that hold up on a busy day.' },
  { icon: 'bolt', title: '3PL & Carrier Operations', description: 'Working with external carriers alongside the own fleet to keep coverage consistent.' },
  { icon: 'map', title: 'Serviceability & Geofencing', description: 'Defining where orders can be served and keeping carrier zones accurate.' },
  { icon: 'sla', title: 'Delivery Performance', description: 'Tracking on-time delivery and cost per delivery, and acting on gaps early.' },
  { icon: 'project', title: 'Projects & System Implementation', description: 'Turning operational needs into requirements, then testing and rolling them out.' },
  { icon: 'search', title: 'Root Cause Analysis', description: 'Looking past the symptom to fix the process, not just the incident.' },
  { icon: 'chart', title: 'Analytics & Reporting', description: 'Excel, SQL, Python, Power BI and Tableau to show where time and cost leak.' },
  { icon: 'sparkles', title: 'Automation & Web Tools', description: 'HTML, CSS, Python and WordPress knowledge to build small tools when a spreadsheet is not enough.' },
  { icon: 'lead', title: 'Team Leadership', description: 'Coaching regional team leaders on driver performance and coordinating across teams.' },
];
