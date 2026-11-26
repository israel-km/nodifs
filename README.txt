NODIFS website
==============

Static website made with plain HTML, CSS and vanilla JavaScript.

HOW TO RUN (static website)
1. Open a terminal in the nodifs folder.
2. Run: python -m http.server 8000
3. Open http://localhost:8000 in your browser.

Optional Node backend
1. In the nodifs folder run: npm init -y
2. Run: npm install express node-fetch
3. Set OPENAI_API_KEY in your terminal environment (never in browser code).
   Windows PowerShell: $env:OPENAI_API_KEY="your-key"
   Windows CMD: set OPENAI_API_KEY=your-key
   macOS/Linux: export OPENAI_API_KEY=your-key
4. In js/chat.js change CONFIG.apiEndpoint from null to "/api/nodifs-gpt".
5. Run: node server.js and open http://localhost:3000.

WhatsApp
The green WhatsApp button opens a chat with +256 757 925173 through the WhatsApp link API
(https://api.whatsapp.com/send?phone=...). To change the number, edit NODIFS_WHATSAPP in
js/whatsapp.js: country code first, without a plus sign or spaces.

Important launch checks
- Replace info@nodifs.example, placeholder phone details, and the WhatsApp number
  with official school contact details.
- Confirm school address, admissions requirements, fees, dates, faculty names,
  curriculum, exam pass rate, student count and nationalities before publishing.
- The forms are front-end demonstrations only; connect them to an approved form
  service or backend before using them to receive real applications.
- The news items are sample school content and can be edited in data/news.json.
- For language files that do not exist (Spanish, Portuguese, Arabic, Chinese,
  Kikongo and Tshiluba), the language selector gracefully displays English.

About page slideshow & animations
- css/about-motion.css and js/about-motion.js control the changing background photos
  and all About-page animations. See images/about/HOW-TO-ADD-PHOTOS.txt for photos.

Team section (About page)
- Edit people in data/team.json (name, photo, role, bio). Photos go in images/team/.
- Bios and roles have "en" and "fr" text; add "sw", "ln" or "lg" to translate more.
  Languages without text show the English version.
- Long bios get a "Read more" button automatically.

Languages
- Page text lives in lang/*.json (keys such as "about.title"). Lingala and Luganda
  translations should be reviewed by native speakers before launch.

Languages (whole site)
- Choose a language from the button at the top right. Every page changes: menus, headings,
  forms, footer, news articles, team bios, the slideshow, the chat assistant and its answers.
- The choice is remembered on every page and on the visitor's next visit.
- UI text:       lang/en.json, fr.json, sw.json, ln.json, lg.json   (same keys in each file)
- News articles: data/news.json   -> "translations": { "fr": {title, excerpt, body, ticker}, ... }
- Team bios:     data/team.json   -> "role" and "bio" have en, fr, sw, ln, lg
- To make new text translatable, add data-i18n="your.key" to the HTML element and add
  "your.key" to all five lang files. Missing translations fall back to English.
- Please have native speakers review the Lingala (ln) and Luganda (lg) text, and ideally Swahili,
  before the site goes live.

3D logo (floating crest)
- Add <div data-logo3d></div> anywhere, plus css/logo3d.css and <script type="module" src="js/logo3d.js">.
  Give the div a size in CSS; the crest fills it with a transparent background.
- Options: data-theme="dark" (for dark backgrounds), data-wordmark (show NODIFS and the school name),
  data-intro="once|always|never" (assemble animation; default once per visit), data-follow="false" (no mouse tilt).
- Preview every variant at logo3d-preview.html.
- The shapes live in data/logo3d.json, traced from images/nodifs-logo.png by tools/trace-logo.py.
  Flat transparent versions of the logo: images/logo/nodifs-crest.svg and images/logo/nodifs-logo.svg.
- Three.js 0.180 is stored in js/vendor/three (MIT licence), so no outside service is needed.
- Visitors who prefer reduced motion see a still 3D crest; browsers without WebGL see the flat logo.

Site-wide animations
- css/motion.css and js/motion.js add the motion on Home, Academics, Admissions, Contact and News
  (hero text entrance, scroll reveals, counting numbers, tilting cards, campus map, page cross-fade).
  The About and Our Teams pages keep their own css/about-motion.css and js/about-motion.js.
- To animate a new block as it scrolls into view, add one line near the other group(...) / each(...)
  calls in js/motion.js, e.g. group(".my-grid", "up")  -> types: up, left, right, zoom, pop.
- Visitors who ask their device to reduce motion see the still site.
- To switch everything off, remove the motion.css link and the two motion scripts from a page's <head>.

Background videos
- The About slideshow and the home page hero play a video instead of the photo when the file
  exists in videos/ (about-1.mp4 ... about-5.mp4, home-hero.mp4). See videos/PUT-VIDEOS-HERE.txt.
- Each About slide names its video in about.html: <figure class="slide" data-video="videos/about-1.mp4">.

Menu dropdowns, borders and frames
- css/polish.css styles the menu dropdowns and all borders/frames (cards, forms, map, footer).
- Menu items and their dropdown links are the "nav" list at the top of js/main.js.

Dark theme (current look of the whole site)
- css/theme.css is loaded last on every page and sets the dark look, the fixed logo, the red menu
  button, the full-screen menu, the opening loader and the striped NODIFS wordmark in the footer.
  The two accent colours are at the very top of that file (--accent and --sky).
- js/theme.js runs the loader (shown once per visit) and the scroll effects on the home page.
- The menu and footer are built in js/main.js (edit the "nav" list there to change menu links).
- Home page sections, in order (index.html): full-screen opening, statement that lights up,
  sticky school stages, explore rows, facilities, mission numbers, word list, news, call to action.
- To go back to the earlier light design, remove the theme.css link and the theme.js script from
  each page's <head> and restore the previous js/main.js and index.html.

Gallery page (photo book)
- gallery.html shows a book that turns its own pages, plus a moving strip of photos.
  To change the photos, edit the <img> list inside <div class="x-book" data-book> in gallery.html
  (and the same list in the x-strip block). Script: js/book.js.

Gallery page (photo book)
- gallery.html shows a book that turns its own pages, plus a moving strip of photos.
  To change the photos, edit the <img> list inside <div class="x-book" data-book> in gallery.html
  (and the same list in the x-strip block). Script: js/book.js.

3D layer
- js/world3d.js draws the 3D globe on the home page (<div data-world3d>): it opens on Kampala and
  sends light trails around the world. Uses the Three.js copy in js/vendor/three, nothing online.
- The 3D photo ring on the home page is the <div data-ring> block in index.html; change its photos
  there (keep 8 photos). It turns by itself, with scrolling, or by dragging.
- The depth effects (cards rising in with perspective, text and photos leaning with the mouse)
  are in the "3D LAYER" part at the end of css/theme.css.

Admission enquiries by email
- js/enquiry.js sends every admission enquiry to the school inbox through FormSubmit
  (formsubmit.co, free). The inbox address is SCHOOL_INBOX at the top of that file.
- FIRST TIME ONLY: the first enquiry makes FormSubmit email an "Activate Form" link to that
  inbox. Click it once. After that, enquiries arrive as normal emails; reply in Gmail to answer
  the parent directly. The parent also gets an automatic confirmation email.
- The Admissions form and the chat assistant ("Send an enquiry here") both use it.
- The Contact page form is still a demonstration and sends nothing.
