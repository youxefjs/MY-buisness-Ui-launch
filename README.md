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
- Review service descriptions, ownership terms and FAQ answers to match what you actually offer. The card deck describes **design principles**, not invented testimonials.
- Add your final domain and an absolute HTTPS social-preview image URL to the Open Graph metadata. The current image path is relative for local portability.
- Confirm you have permission to display all project visuals and the supplied TROMADVM walkthrough.

## What's included

- Immediate project-first opening: no loader or logo splash.
- Photographic laptop hero showing real scrolling NOagency / Sharpness webpages and TROMADVM, plus a perspective-mapped scroll-to-screen zoom.
- Custom typography, draggable stickers, curved text ribbons and moving leaf shadows.
- Scroll-filled brand manifesto and velocity-responsive project marquee.
- Three featured launches: TROMADVM, NOagency and Sharpness.
- Full-screen TROMADVM video player and scrolling website previews.
- Draw-on looping services path with an animated leading point.
- Interactive design-principle card stack: swipe, drag, tap, Enter or right arrow.
- Chat-style FAQ with typing indicators and animated paper plane.
- Magnetic buttons, rolling labels, custom cursor labels and oversized animated footer.
- Mobile navigation, contact dialog, email validation, Escape dismissal and keyboard focus handling.
- Reduced-motion support, visible focus styling, image alternatives and a skip link.

## Edit the content

| Change | File |
| --- | --- |
| Copy, project names, links, FAQ, contact labels | `index.html` |
| Colours, sizes, layout and responsive rules | `css/style.css` |
| Animation timing and contact-form email recipient | `js/main.js` |
| Photos and project screenshots | `assets/img/` |
| Walkthrough video | `assets/video/` |
| Local fonts | `fonts/` |

The colour tokens are at the top of `css/style.css`: `--ink`, `--cream`, `--olive`, `--sage` and `--sun`.

### Updating featured work

Replace the images under `assets/img` and update the corresponding project links in `index.html`. `*-full.jpg` files are long screenshots for the scrolling browser previews. Keep hero-slide replacements at roughly 16:10. If you replace the laptop background, recalibrate the `SQ` screen-corner coordinates in `js/main.js`.

### Updating motion

The main animation functions are labelled by section in `js/main.js`. The site uses GSAP 3.15 (ScrollTrigger, SplitText, DrawSVG, MotionPath, CustomEase, Draggable and Inertia) and Lenis 1.3.27. All dependencies are bundled in `vendor`.

## Asset provenance and licenses

Decorative photography was downloaded from Unsplash; no AI image generation was used in this build. Project screenshots and the TROMADVM video are portfolio assets, separate from the decorative photography. See `THIRD_PARTY_NOTICES.md` and `licenses/` for sources and font/library licenses.

## Browser support and notes

Designed for current Chromium, Safari and Firefox. Automated interaction and visual checks were performed in Chromium at desktop and mobile sizes, with reduced-motion checks as well. This is not a claim of full cross-browser certification.

There is no analytics, CMS, cookie banner, tracking code, or backend in this package. Fonts, photos, scripts and video are served locally. External destinations open only when a visitor follows a project, Instagram or email link.

## Portfolio curation in this version

The featured UILaunch projects are TROMADVM, NOagency and Sharpness. AUTONUMS has been removed from the visible portfolio and laptop slideshow.

Lusion v3 appears separately in **From the reference shelf**, explicitly credited to Lusion and labelled as an independent inspiration reference—not a UILaunch project. Its screenshot is the original Awwwards submission image, with the award page linked beside it. Keep that attribution, or remove the entire `.reference` aside when replacing the temporary reference with another piece of your own work. Do not relabel third-party work as a UILaunch project.

### Streetwear project live link

The TROMADVM / TROMADOV project card opens https://tromadov.vercel.app/ in a new tab. Its separate **Watch walkthrough** button opens the supplied video. The existing portfolio display name and video artwork have been preserved.
