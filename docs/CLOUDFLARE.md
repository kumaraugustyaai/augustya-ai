# Cloudflare deployment

The app is fully static. All five case studies and blog preview cards are generated at build time. No API key, runtime Worker logic, D1 database, R2 bucket, or Pages Function is needed.

## Option A — Workers Static Assets

A `wrangler.jsonc` configuration is included. Change its `name` to your preferred unique project name if necessary.

```sh
npm run build
npx wrangler login
npx wrangler deploy
```

Wrangler is downloaded by `npx` when needed; it is not a runtime dependency. Complete Cloudflare sign-in in your own account. Do not add credentials to the repository. After deployment, use the URL returned by Cloudflare. Configure your custom domain in the Cloudflare dashboard.

For Git-connected Workers Builds:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Node.js: 22 or newer
- The included config points at `./dist` and uses the included 404 page.

## Option B — Cloudflare Pages with Git

Push this app folder to your own Git repository and connect it through Workers & Pages → Pages → Import an existing Git repository.

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | This folder, if the app is nested in your repository |
| Node version | 22 or newer (`NODE_VERSION=22` if needed) |

Add blog URLs to `content/blogs.json`, commit, and push. Each build fetches the configured public metadata and generates the new cards before deployment.

## Option C — Manual static upload

Run `npm run build` and upload **the contents of `dist/`** through a static-site upload workflow. Do not upload the entire source ZIP as the deployment root: that ZIP also contains editable source, tests, and documentation.

If the upload interface expects a ZIP, zip the contents of `dist/` so `index.html` sits at the archive root.

## Domain and metadata

Current sharing metadata uses the supplied title, description, and portrait. When you choose a permanent domain, add an absolute Open Graph image URL and canonical URLs in the HTML templates. The portfolio is hosted at the origin root, not a GitHub Pages-style subdirectory.

## References

Checked against Cloudflare documentation on 8 December 2026:

- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://ogp.me/
