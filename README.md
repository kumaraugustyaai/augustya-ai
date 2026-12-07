# Augustya — Studio Edition

The complete source for an original editorial portfolio, plus a ready-to-deploy `dist/` folder. Only the five projects supplied by Augustya are included. There are no fabricated blog posts, side projects, client identities, testimonials, or GitHub links.

## Start locally

Install **Node.js 22 or newer**. No package installation is needed: this app has **zero npm dependencies**.

```sh
npm run dev
```

Open **http://localhost:4173**. After editing a file, run `npm run build` in another terminal and refresh the browser. Stop with Ctrl+C. To serve the already-built output without building, use `npm run preview`.

Do not double-click `index.html`: the app uses root-relative URLs and should run through the included local server or a web host.

## Paste a blog link — get a preview

Edit **`content/blogs.json`**:

```json
[
  "https://your-blog.pages.dev/your-published-article/"
]
```

Replace that example URL with your actual published link. Then run:

```sh
npm run build
```

The build reads the article's Open Graph/Twitter metadata and creates a preview with its **title, description, publisher, date when available, and cover image when available**. The image is downloaded into the app's output, so ordinary previews do not depend on hotlinking. Click a preview to read the actual article.

The same mechanism works for public HTTPS Cloudflare Pages, Workers, and custom-domain blog URLs. This is a link card, not an embedded copy or iframe of the external site. Only articles you explicitly list are displayed.

Fetches run **during the build**, not in visitors' browsers, avoiding browser CORS restrictions. Update the file and rebuild/redeploy for changes to appear online. A Git-connected Cloudflare build can do this automatically on each push.

Metadata is cached for 24 hours locally. Force a refresh with:

```sh
npm run refresh-previews
```

### Associate an article with one of your projects

```json
[
  {
    "url": "https://your-blog.pages.dev/my-evidence-article/",
    "project": "clinical-evidence"
  }
]
```

That article appears in both Writing and the selected project's Related writing section. Valid project slugs:

- `clinical-evidence`
- `pharma-retrieval`
- `patient-support`
- `medical-information`
- `evaluation-platform`

### If the publisher blocks previews

Some sites block automated requests or provide no metadata. The build still succeeds and creates a simple linked card, reusing a cached successful preview when available. You can override any missing fields:

```json
[
  {
    "url": "https://your-blog.pages.dev/your-article/",
    "title": "Your real article title",
    "description": "Your article summary.",
    "publication": "Augustya's notes",
    "date": "2026-12-08",
    "image": "/assets/my-article-cover.webp",
    "project": "clinical-evidence"
  }
]
```

Put a manual image in `public/assets/`. No API key, scraping service, database, or account is required. Fetching requires network access from the build machine and publicly accessible HTTPS pages; authenticated posts cannot be scraped.

## What changed in this edition

- **Original WebGL sculpture**: a ray-marched copper form reacts to the pointer and gently changes over time. CSS artwork remains if WebGL is unavailable.
- **Spatial project gallery**: drag, scroll, or use Previous/Next and arrow keys; curved perspective and depth respond to position.
- **Animated gallery/index switch**: the same five projects rearrange into a readable list.
- **Animated project illustrations**: distinct evidence, retrieval, modeling, workflow, and evaluation artwork with pointer response, drifting geometry, and flowing paths.
- **Five system walkthroughs**: each real project has selectable engineering stages, connected nodes, explanatory text, keyboard navigation, and previous/next controls. These are conceptual descriptions of supplied work, not live clinical applications.
- **Editorial motion**: progressive headline reveals, magnetic controls, scroll-lit text, image treatments, reading progress, and active case-study navigation.
- **Page transitions**: native shared-cover transitions where supported; a short wipe fallback elsewhere.
- **Reduced-motion support**: motion follows OS preferences; the home motion button also pauses decorative artwork. Offscreen animations pause.
- **Resume included**: printable HTML and a downloadable two-page PDF, plus the original portrait.

## Edit your content

| File | Purpose |
| --- | --- |
| `content/projects.json` | All five projects: scope, outcomes, caveats, stages, colors, and labels |
| `content/blogs.json` | Paste article URLs here; currently empty |
| `content/site.json` | Email, LinkedIn and optional future GitHub URL |
| `public/index.html` | Homepage copy, biography, career, and section structure |
| `public/resume/index.html` | Resume HTML; update this and the PDF together |
| `public/assets/Augustya-Resume.pdf` | Included downloadable resume |
| `public/styles.css` | Responsive layout and typography |
| `public/studio.css` | Enhanced motion, materials, gallery, and walkthrough styling |
| `src/sculpture.js` | Original GLSL shader and animation lifecycle |
| `src/artwork.js` | Procedural SVG project artwork |
| `src/app.js` | Project gallery, layout switching, and reveals |
| `src/interactions.js` | Walkthroughs, pointer treatments, reading progress, transitions |
| `scripts/previews.mjs` | Metadata extraction, preview image download, caching, fallbacks |
| `scripts/build.mjs` | Generates all HTML pages and compiled content |
| `scripts/dev.mjs` | Local development server |

Project pages are generated from the JSON; edit source files, not `dist/`. Rebuild after every change. The existing PDF is bundled unchanged; to revise it, edit the resume HTML, print it to PDF from your browser, replace the file, and rebuild. No Python or PDF-generation packages are required to run this app.

## Deploy to Cloudflare

See **`docs/CLOUDFLARE.md`** for Workers Static Assets, Pages Git builds, and manual upload. The package has no previous ChatGPT Site identity, private repository credentials, or hosting account bindings.

## Verify

```sh
npm run build
npm run check
```

The included tests cover metadata extraction, untrusted markup escaping, URL validation, private-address rejection, preview-image download, cache reuse, publisher failures, local assets, internal anchors, and the five-project scope.

Build and automated checks passed in the creation environment. **Interactive browser, mobile visual, and WebGL rendering QA could not be performed there.** Review the app locally at desktop and mobile sizes before public launch. Test reduced-motion mode, keyboard navigation, the five walkthroughs, and your first real blog URL. No user blog URL has been supplied yet, so preview pipeline integration is tested with deterministic fixtures.

## Design and attribution

The direction draws on spatial project browsing, kinetic editorial typography, and continuous navigation found in the references discussed: Mathias Adolfsson, Maria Vasilyeva, Arnaud Rocca, and Juan Mora Romero. Their source code, assets, and brands have not been copied. This implementation uses original procedural artwork and the user's supplied portrait and professional content.

Liberation font files included with the resume retain their license in `public/assets/fonts/LICENSE.txt`. See `LICENSE.md` for the original app code.
