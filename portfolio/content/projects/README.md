# Projects

Each project on thepiash.com is one Markdown file in this folder. Add a file, commit it, and the
site rebuilds with the new project (Vercel deploys automatically).

## Demo projects

Files starting with `demo-` are examples so you can see how a finished project looks. Edit one
to make it real, or delete the file to remove it from the site.

## Add a project

1. Copy `_TEMPLATE.md` to a new file named after the project, lowercase with dashes,
   for example `route-clustering-python.md`. The file name becomes the page address
   (`/projects/route-clustering-python`).
2. Fill in the top block (between the two `---` lines) and the three sections below it.
3. Commit to GitHub. Files whose names start with `_` or are called `README.md` are ignored.

## Categories (the filter buttons on the site)

`category` can be any word. Buttons appear automatically for every category in use.
Suggested: `Python`, `BI`, `Operations`, `Automation`, `Web`. A `Python` button shows up as soon as
one project has `category: Python`.

## Linking to the work

- `githubUrl`: link to the repository or notebook (shows as a GitHub button).
- `liveUrl`: link to a live version, Colab notebook or dashboard.
- Interactive tool hosted on this site: set `toolType: Embedded App` and `toolFileUrl: /tools/your-file.html`
  (put the HTML file in `public/tools/`).

Write only what is true and what you can back up. If you quote a number, use your own figure.
