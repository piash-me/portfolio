// Home-page capabilities: a title and one short description each. Written from the owner's own
// LinkedIn summary and role history — no figures or claims beyond that.
export type Capability = { title: string; description: string; icon: 'truck' | 'fleet' | 'plan' | 'sla' | 'project' | 'map' | 'chart' | 'lead' | 'bolt' | 'search' | 'sparkles' };

export const capabilities: Capability[] = [
  { icon: 'truck', title: 'Last-Mile & E-commerce Operations', description: 'Running day-to-day delivery across regions, from dispatch to doorstep, for standard and quick-commerce orders.' },
  { icon: 'fleet', title: 'Fleet & Driver Management', description: 'Matching vehicles and drivers to demand: capacity, availability, utilisation and operational readiness.' },
  { icon: 'plan', title: 'Operations Planning', description: 'Turning demand, capacity and constraints into practical plans that hold up on a busy day.' },
  { icon: 'sla', title: 'SLA & Performance Management', description: 'Tracking on-time delivery and service levels, and acting on the gaps before customers feel them.' },
  { icon: 'map', title: 'Serviceability & Geofencing', description: 'Defining where and how orders can be served, and building tools that keep carrier zones accurate.' },
  { icon: 'bolt', title: '3PL & Carrier Operations', description: 'Working with external carriers alongside the own fleet to keep coverage and service consistent.' },
  { icon: 'project', title: 'Projects & System Implementation', description: 'Translating operational needs into system requirements, then testing, validating and rolling them out.' },
  { icon: 'search', title: 'Root Cause Analysis', description: 'Digging past the symptom to find what actually broke, and fixing the process instead of the incident.' },
  { icon: 'chart', title: 'Analytics & Reporting', description: 'Using Excel, Power BI and data to show where operations leak time and cost, and where to improve.' },
  { icon: 'sparkles', title: 'Automation & Building Tools', description: 'Self-taught web developer who builds small tools and automations when a spreadsheet stops being enough.' },
  { icon: 'lead', title: 'Team Leadership', description: 'Coaching drivers and coordinating across teams, from someone who started on the road himself.' },
];
