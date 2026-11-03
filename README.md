# UILaunch — Websites built to sell

A complete, responsive, animated studio portfolio. Plain HTML, CSS and JavaScript: no build step, npm install, API keys, or remote font/CDN requests required.

## Preview locally

Unzip the archive, open a terminal inside `uilaunch`, then run:

```sh
python3 -m http.server 8080
```

Open **http://localhost:8080** in a browser. You can also open `index.html` directly, but a local server best reproduces hosting and video behaviour.

## Publish

Upload the folder contents to any static web host. `index.html` must be at the site's root.

### Vercel

1. Put this folder in a GitHub repository.
2. Import the repository into Vercel.
3. Choose **Other** as the framework preset.
4. Leave the build command empty. Set the output directory to `.` if requested.
5. Deploy. No environment variables are needed.

For a drag-and-drop deployment, upload the unzipped folder to Netlify Drop. Vercel uses Git import or its CLI rather than a drag-and-drop upload.

## Before going live — important

- **Replace `hello@uilaunch.com`.** This is a placeholder, not a verified inbox. Search and replace it in **index.html** and **js/main.js**.
- The contact form **opens the visitor's email application** with a prefilled enquiry. It does not send through a backend, save submissions, or display a false “sent” confirmation. Connect a form endpoint if you want server-side delivery.
- Confirm the Instagram username and DM link (`uilaunch`).
- Review service promises, ownership terms and FAQ answers to match what you actually offer. The card deck is explicitly **brand promises**, not invented testimonials.
- Add your final domain (see **SEO** below) and an absolute HTTPS social-preview image URL to the Open Graph metadata. The current image path is relative for local portability.
- Confirm you have permission to display the four client sites' screen recordings and screenshots.
- **Project name check:** `tromadov.vercel.app` is currently titled **“Trimond — Clothing”**, so the site lists it as **TRIMOND**. The previous build called it TROMADVM. Change the name in `index.html` (work card, `#reel-data`, loader) if TRIMOND is wrong.
- The ribbon tile phrases (“Leave them impressed”, “Keep them curious”, “Make the click count”, “Based in Algeria”) are placeholder copy written for this build. Edit them in `index.html` (`.rtile` elements, both the visible text and `aria-label`).

## What's included

- Loader: project thumbnails stack and fly onto the laptop screen with a 3-digit counter, then the screen "powers on" into the hero. Repeat visits in the same browser session get a shorter version.
- Photographic laptop hero with four muted, looping project videos playing on the screen. Swipe/drag on the laptop, use the dock arrows, ←/→ keys, a horizontal trackpad swipe, or click a progress segment. Includes pause/play, live-site link and an `aria-live` announcement.
- The existing scroll-to-screen zoom and boot/statement transition are kept. The reel pauses while you scroll and resumes when you return.
- Ribbon tiles beside the headline (striped/gradient squares with a looping text band). They speed up on hover and can be dragged.
- Work section: four live projects (TRIMOND, Sharpness, NOagency, AUTONUMS) in a staggered grid. Each card links to the live site in a new tab. Previews play on hover/focus (desktop) or when centred on screen (touch), one at a time.
- Custom Bézier easing throughout: `cubic-bezier(.16,1,.3,1)` out, `(.76,0,.24,1)` in-out, `(.33,1,.68,1)` soft. These are also registered as GSAP `CustomEase`s.
- Performance: blend modes and the large mask on the hero lamp/scene were replaced with cheaper opacity and gradient layers, the cursor spotlight moves by transform only, offscreen videos/loops pause, and videos load lazily (`preload="none"`, poster first).
- Velocity-responsive marquee, draw-on services path, promise-card stack, chat-style FAQ, magnetic buttons, custom cursor labels and oversized footer, as before.
- Mobile navigation, contact dialog, email validation, Escape dismissal and keyboard focus handling.
- Reduced-motion support: no autoplay (posters until you press play), no loader choreography, instant transitions.
- The old TROMADVM full-screen lightbox was removed. The work cards now link straight to the live sites.

## Edit the content

| Change | File |
| --- | --- |
| Copy, project names, links, FAQ, contact labels | `index.html` |
| Colours, sizes, layout and responsive rules | `css/style.css` |
| Animation timing and contact-form email recipient | `js/main.js` |
| Photos and project screenshots | `assets/img/` |
| Project videos (hero reel + work cards) | `assets/video/` |
| Local fonts | `fonts/` |

The colour tokens are at the top of `css/style.css`: `--ink`, `--cream`, `--olive`, `--sage` and `--sun`.

### Updating featured work

Each project uses `assets/video/<name>.mp4` (1280×800, ~10 s, muted) plus `assets/img/work/<name>-poster.jpg`, `-thumb.jpg` (loader) and `-s2.jpg` (marquee). To add or change a project, update the `.reel__slide` videos, the `#reel-data` JSON (name, category, URL), the dock segments and the `.project` card in `index.html`. Keep the videos at 16:10. If you replace the laptop photo, recalibrate the screen-corner coordinates in `js/main.js` (`layoutHero`).

### Updating motion

The main animation functions are labelled by section in `js/main.js`. The site uses GSAP 3.15 (ScrollTrigger, SplitText, DrawSVG, MotionPath, CustomEase, Draggable and Inertia) and Lenis 1.3.27. All dependencies are bundled in `vendor`.

## Asset provenance and licenses

Decorative photography was downloaded from Unsplash; no AI image generation was used in this build. Project screen recordings and screenshots are portfolio assets, separate from the decorative photography. See `THIRD_PARTY_NOTICES.md` and `licenses/` for sources and font/library licenses.

## SEO: getting found for “UILaunch” / “UI Launch”

Already in `index.html`: a keyword-rich title and description, the spelling variants (UILaunch, UI Launch, UI-Launch) in visible text and in `alternateName`, Open Graph/Twitter tags, `ProfessionalService` + `WebSite` JSON-LD, a single H1, `site.webmanifest`, icons, `robots.txt` and `sitemap.xml`.

After you deploy:

1. Replace `YOUR-DOMAIN` in `index.html` (uncomment `canonical` and `og:url`, make `og:image` absolute), `sitemap.xml` and `robots.txt`.
2. Add the site to **Google Search Console** and **Bing Webmaster Tools** and submit `sitemap.xml`. Indexing usually takes days to a few weeks.
3. Put the URL in the Instagram bio and on every client site footer ("Site by UILaunch"). Links from real sites matter more than anything on the page.
4. Create a free **Google Business Profile** named UILaunch so you show up in local/Maps results in Algeria.

To be candid: search engines mostly ignore `meta keywords`, so it's included only for minor engines. "ui launch" is a crowded phrase (for example, the "Launch UI" component library), so the exact brand "UILaunch" will rank first once indexed. The generic phrase depends on links and time.

## Browser support and notes

Designed for current Chromium, Safari and Firefox. Automated interaction and visual checks were run in headless Chromium (Playwright) at desktop, tablet and phone sizes, including touch swipes, keyboard use and reduced motion. They were **not** tested on real devices, Safari or Firefox. Check iOS Safari video autoplay and swipe feel before launch.

There is no analytics, CMS, cookie banner, tracking code, or backend in this package. Fonts, photos, scripts and video are served locally. External destinations open only when a visitor follows a project, Instagram or email link.
