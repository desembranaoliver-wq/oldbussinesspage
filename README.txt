JUSTIN OLIVER — DIGITAL ART PORTFOLIO

Pages
- index.html: Home / introduction
- gallery.html: Featured and additional artworks
- about.html: Artist introduction and background
- services.html: Commission rates, process, policies, and add-ons
- contact.html: Instagram contact and commission inquiry details
- styles.css: Shared layout, colors, typography, responsive styling, and hover polish
- animation.js: Shared GSAP entrance, scroll-reveal, artwork-interaction, and page-navigation transitions

Animation notes
- Local page links use one continuous full-screen sage/forest curtain: it sweeps horizontally across the outgoing page, then sweeps away to reveal the destination. The cover takes about 340ms and the reveal about 500ms. Incoming GSAP entrance animations wait until the curtain has cleared, so they remain visible.
- Uses GSAP 3.15.1 with ScrollTrigger from the jsDelivr CDN on all five pages.
- GSAP and ScrollTrigger load before the local animation.js file; no bundler or Next.js conversion is needed.
- An internet connection is required for the GSAP CDN and remote GitHub artwork images.
- Animations are skipped when the visitor has enabled reduced motion. Portfolio content remains visible if the CDN is unavailable.

Design notes
- Retains the original Georgia serif font.
- Retains the original sage-green palette (#4a5f4a, #8b9d7a, #3d4f3d, #2f4538, #6b7d5e, and #a8b89a); cream and paper neutrals are supporting accents.
- Reuses all non-empty GitHub artwork image references from the original project and adds the supplied image files to the gallery.
- Adds a deeper cream canvas with stronger paper grain and dot-grid texture, layered sage radial/linear gradients, plus soft multi-layer shadows on artwork frames, cards, pricing panels, buttons, and navigation.
- The supplied honeygaile image path contained a space in the repository name; it is normalized to the existing repository name, art-portfolio.
- The original index.js entry was a Word document container with server-code text rather than an executable JavaScript file. It has been restored as a working Express entry point.

Run locally with Node.js 18 or later:
1. Run: npm install
2. Run: npm start
3. Open: http://localhost:3000

You can also open index.html directly in a browser. The artwork images and GSAP scripts are loaded remotely and require an internet connection.
