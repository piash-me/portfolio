// Shared project data. Projects are Markdown files in content/projects (see the README there).

export type Project = {
  slug: string;
  title: string;
  category: string; // any value works — new categories on new projects appear automatically as filters
  tag: string;
  status: 'Live' | 'In Progress' | 'Archived';
  summary: string;
  problem: string;
  solution: string;
  impact: string;
  tools: string[];
  githubUrl?: string;
  liveUrl?: string;
  date: string;
  // Interactive tool support — how a live Power BI report, Streamlit app,
  // Colab notebook, or in-house tool actually gets shown on the project page.
  toolType?: 'Embedded App' | 'API-backed Tool' | 'External Link';
  embedUrl?: string;     // Power BI public embed URL, Streamlit app URL, etc. — renders in an iframe
  toolFileUrl?: string;  // a self-contained HTML tool in public/tools, preferred over embedUrl when both exist
  liveToolPath?: string; // internal path like /tools/sla-risk, for tools built directly into this site
  featured?: boolean; // featured projects sort to the top of the grid
};

// Projects live as Markdown files in content/projects (see the README there). A script turns
// them into lib/projects.generated.json before every build.
import generated from './projects.generated.json';
export const projects: Project[] = generated as Project[];

export async function getProjects(): Promise<Project[]> {
  return projects;
}

// Decides where clicking a project card should actually go.
// Tool-type projects skip the write-up page entirely and open the working
// tool directly — better UX for something someone wants to actually *use*,
// not read about first. Non-tool projects still go to the full write-up page.
export function projectLinkTarget(p: Project): { href: string; external: boolean; skipsWriteup: boolean } {
  if (p.toolType === 'Embedded App' && (p.toolFileUrl || p.embedUrl)) {
    // Routes through /run/[slug] on your own domain so the address bar always shows
    // thepiash.com, even though the actual file might be hosted elsewhere,
    // Streamlit, etc. underneath.
    return { href: `/run/${p.slug}`, external: false, skipsWriteup: true };
  }
  if (p.toolType === 'External Link' && p.embedUrl) {
    // Colab (and similar) actively block iframe embedding, so this one has to be
    // a real external link — there's no way to wrap it under your own domain.
    return { href: p.embedUrl, external: true, skipsWriteup: true };
  }
  if (p.toolType === 'API-backed Tool' && p.liveToolPath) {
    return { href: p.liveToolPath, external: false, skipsWriteup: true };
  }
  return { href: `/projects/${p.slug}`, external: false, skipsWriteup: false };
}

