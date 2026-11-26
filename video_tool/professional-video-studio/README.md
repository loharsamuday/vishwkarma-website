# Professional Online Video Editing & Animation Studio

A full-featured, production-ready, client-side browser video editor and animation suite built with vanilla HTML5, CSS3, modern JavaScript ES6+, Canvas 2D API, Web Audio API, and MediaRecorder.

---

## 🌟 Key Highlights

- **100% Client-Side & Private**: All user media (photos, audio tracks, video clips) remains strictly on the user's local machine. Zero uploads to external servers, zero tracking, and zero paid API dependencies.
- **20 Ready-to-Use 60-Second Video Templates**:
  - Exactly 60.0s calibrated timelines with custom scene pacing across Social, Business, Personal, and Educational categories.
  - Multi-track timeline architectures (Video, Text, Overlay/FX, and Audio tracks).
  - Pre-configured camera motions, particle overlays, and synchronized procedural soundtracks.
- **AI Template Customization Agent**:
  - 100% private, transparent client-side NLP intent parser.
  - Natural language prompt-to-project generator with automatic Hindi Devanagari detection.
  - Scene rewriting, brand/name extraction, discount tag injection, and 1-click editable project export.
- **18 Dedicated Studio Tools**:
  1. **Image to Video Wizard**: Batch upload images, configure per-photo duration, Ken Burns motion, transitions, and export.
  2. **Audio Spectrum Visualizer**: Audio-reactive frequency spectrum bars, circular rings, and glowing waveform ribbons.
  3. **Cinematic Glitch & Retro VHS Maker**: 80s/90s VHS scanlines, RGB chromatic split displacement, CRT curve, and tracking tape distortion.
  4. **Countdown & Timer Video Maker**: 35mm film leader countdowns (3-2-1), circular progress rings, and digital athletic stopwatches.
  5. **Photo Slideshow Maker**: Elegant cross-dissolve photo presentations.
  6. **Instagram Reels Maker**: 9:16 vertical video studio with bold text hooks.
  7. **YouTube Shorts Maker**: Fast-paced vertical video editing with typewriter captions.
  8. **YouTube Intro Maker**: Cinematic channel branding with neon glow and sound effects.
  9. **Birthday Video Maker**: Celebration cards with falling confetti and Hindi greetings.
  10. **Wedding Invitation Maker**: Royal invitation videos with Rozha One Hindi Devanagari calligraphy and gold styling.
  11. **Festival Video Maker**: Warm festive greetings for Diwali, Holi, and celebrations with fireworks.
  12. **Lyrics & Karaoke Video Maker**: Time-synced subtitles and animated lyrics with real-time waveform display and active-word karaoke highlighting.
  13. **Social Lower Thirds & Callouts**: Animated YouTube Subscribe bell buttons, Instagram follow bars, and headline straps.
  14. **Video Collage & Split-Screen**: Multi-image side-by-side split screens and 4-grid collages with animated border reveals.
  15. **Product Advertisement Maker**: 1:1 square promo ads with badge overlays.
  16. **Animated Poster Maker**: 4:5 portrait social feed motion posters.
  17. **Text Animation Maker**: Kinetic typography sandbox with rubber-band stretch, 3D flip, and neon glow.
  18. **Meme & Reaction Video Maker**: Top-and-bottom bold impact captions with punch zoom hits.
- **Multi-Track Timeline**:
  - Independent tracks for Video/Images, Text titles, Overlays/FX, and Audio.
  - Imported video files are stored as Blobs in IndexedDB and can be clicked or dragged onto video tracks for preview, trimming, splitting, and export.
  - Interactive playhead scrubbing with millisecond accuracy.
  - Left and right drag handles for clip trimming.
  - Split clip at playhead (`S` key).
  - Duplicate clip (`Ctrl + D`) and Delete (`Del`).
  - Snapping to playhead and adjacent clips.
  - Audio waveform rendering extracted directly from channel data.
- **Original Animation Engine**:
  - **Camera Motion**: Ken Burns (cinematic diagonal pan + zoom), Camera Shake / Beat Hit, Whip Pan, Dolly Zoom (Vertigo), Zoom In, Zoom Out, Slow Zoom, Fast Punch Zoom, Pan Left, Pan Right, Pan Up, Pan Down, Tilt, Parallax, and Gentle Rotation.
  - **Transitions**: Cross Dissolve, Fade, Slide Left, Slide Right, Slide Up, Slide Down, Zoom, Rotate, Wipe, Circle Reveal, Diamond Reveal, Barn Doors, Ripple Wave, Flash, Glitch, Flip, Push, Light Sweep.
  - **Deterministic Particle & Atmospheric Systems**: Fireworks Bursts, Fire Embers, Matrix Digital Rain, 35mm Film Grain & Dust, 90s VHS Tape Scanlines, Floating Hearts, Snow, Rain, Sparkle, Confetti, Stars, Soft Bokeh, and Warm Light Leak.
- **Multilingual & Hindi Devanagari Typography**:
  - Deep Unicode & `Intl.Segmenter` grapheme cluster integration.
  - Full support for Hindi matras and conjunct ligatures (e.g., नमस्ते, शुभकामनाएँ, शादी समारोह).
  - Karaoke Active Word Highlight, Glitch RGB Split, Rubber Band / Jello Stretch, 3D Perspective Flip, Typewriter, Word-by-word reveal, Sine Wave motion, Pulsing Neon Glow, Bounce, and Marquee.
- **Audio Visualizers & Web Audio Engine**:
  - Real-time frequency analysis & spectrum rendering: Equalizer Bars, Circular Ring, Waveform Ribbon, and Dot Matrix.
  - Multi-track mixing with volume curves, fade-in, fade-out, mute, and loop.
  - Built-in procedural audio synthesizers (Ambient Chill Pad, Birthday Melody, Upbeat Energy).
- **HD Video Export**:
  - 1080p, 720p, 480p up to 60 FPS in WebM (VP9/VP8) and MP4.
  - Live rendering progress bar with ETA and file size display.
- **IndexedDB & Project Management**:
  - Save, open, duplicate, rename, and delete projects locally.
  - Export and import `.vproj` JSON project backup files.
  - Video media remains in the browser's IndexedDB library; `.vproj` files retain asset references but do not package the original video bytes.
  - Storage quota monitor.
- **📱 Ultra Mobile-Friendly Studio (CapCut / InShot Style)**:
  - **Adaptive Mobile Layout**: Automatically detects screens $\le 850px$, transitioning from desktop multi-panel layout into a responsive mobile studio with preserved canvas visibility in the top viewport.
  - **Mobile Bottom Dock**: Fast thumb navigation across tabs: `[Timeline]`, `[Media]`, `[Text]`, `[Audio]`, `[FX]`, and `[Inspector]`.
  - **Slide-Up Bottom Sheets & Drawers**: Media Library and Inspector transform into touch-friendly slide-up bottom sheets with touch drag handles, backdrop dismiss, and swipe down to close.
  - **Touch & Gesture Engine**:
    - **1-Finger Drag**: Effortlessly move clips and text overlays on the canvas.
    - **2-Finger Pinch-to-Scale**: Fluidly resize canvas elements and pinch-to-zoom horizontally on the timeline ruler (`pxPerSec`).
    - **Double-Tap**: Instant reset to center canvas alignment.
    - **Haptic Feedback**: Sub-millisecond vibration pulses (`navigator.vibrate`) when snapping clips or splitting at the playhead.
  - **Floating Clip Action Bar**: Instant action pills appear directly above the selected clip (`✂ Split`, `📋 Duplicate`, `🗑 Delete`, `⚙ Edit`, `✨ Anim`).
  - **Fullscreen Immersive Preview**: One-tap fullscreen mobile preview overlay with translucent floating playback controls.
  - **Mobile Camera Quick Take**: Instant direct video/photo capture from device rear/front camera (`capture="environment"`).
  - **Live Microphone Voiceover Recorder**: Record live audio voiceover tracks directly into the project with an animated real-time VU meter.
  - **PWA & Native Look**: Progressive Web App manifest (`manifest.json`), `viewport-fit=cover` safe-area support (notch & home bar), dark theme `#07090e`, and iOS translucent status bar styling.
  - **Universal Mobile Drawer**: Swipeable hamburger drawer across all site pages (`index.html`, `dashboard.html`, `templates.html`, `projects.html`, `help.html`, `settings.html`).
- **📸 Complete Photo & Image Studio (17 Tools)**:
  - **100% Client-Side Image Processing**: Canvas 2D, File API, binary search JPEG/WEBP optimization, and zero cloud uploads.
  - **Official Passport & Visa Specifications**: Indian Passport (35×45 mm, 70-80% face), US Passport & Visa (2×2", 600×600 px min), Schengen, UK, Canada, Australia, Singapore, Dubai, Japan, and China.
  - **Government ID & Examination Portals**: UIDAI Aadhaar (<50 KB), NSDL / UTIITSL PAN Card (213×213 px / 2.5×3.5 cm, <50 KB), UPSC, SSC, IBPS Banking, NTA NEET/JEE with automated **Candidate Name & Date of Photo Bar** stamping.
  - **Signature Cleanser & Ink Enhancer**: Background paper thresholding (turns shadows to pure #ffffff) and blue/black ink stroke intensifier (10–20 KB).
  - **Physical & Pixel Converter**: Two-way conversions (Pixels &harr; Inches &harr; CM &harr; MM) with DPI calibration (72 to 600 DPI) and 5 resize modes (Fit, Fill, Stretch, Crop to Size, Maintain Ratio).
  - **Precision KB/MB Compressor**: Binary-search quality targeting (e.g. 20 KB, 50 KB, 100 KB) with real-time size reduction percentage.
  - **Photo Print Sheet Maker**: 4×6", 5×7", 6×8", A4, A5, and Letter sheets with automatic photo duplication (4, 6, 8, 12, 16, 24 copies), cutting guide lines, and direct browser 100% scale printing.
  - **Batch Bulk Resizer**: Multi-file batch processing with client-side ZIP packaging (`photos_batch_resized.zip`) using lightweight PKZIP 2.0 engine.

---

## 📁 Project Structure

```
professional-video-studio/
├── index.html                   # Landing page
├── dashboard.html               # 18-tool Video Creator Dashboard
├── editor.html                  # Multi-track Video Editor
├── templates.html               # Templates Library (20 60s Templates)
├── projects.html                # My Projects Manager (IndexedDB)
├── help.html                    # Help & Documentation
├── settings.html                # Studio Settings & Preferences
│
├── photo-studio.html            # Photo & Image Studio Flagship & Dashboard
├── passport-photo.html          # Passport Size Photo Maker
├── indian-passport.html         # Indian Passport Photo (35x45 mm)
├── visa-photo.html              # International Visa Photo Maker
├── aadhaar-photo.html           # UIDAI Aadhaar Photo Resizer (<50 KB)
├── pan-card.html                # PAN Card Photo Resizer (NSDL/UTIITSL)
├── exam-photo.html              # Exam Form Photo Resizer (with Name & Date bar)
├── signature-resizer.html       # Signature Resizer & Ink Enhancer
├── pixel-resizer.html           # Custom Pixel Dimension Resizer (5 Modes)
├── dimension-converter.html     # Physical to Pixel & DPI Unit Converter
├── image-compressor.html        # Precision KB/MB Image Compressor
├── crop-rotate.html             # Image Crop & Angle Straightener
├── background-changer.html      # Passport Background Color Changer
├── format-converter.html        # Image Format Converter (JPG, PNG, WEBP)
├── bulk-resizer.html            # Multi-Photo Bulk Resizer & ZIP Downloader
├── print-sheet-4x6.html         # 4x6 Passport Photo Print Sheet Maker
├── custom-print-layout.html     # Custom Multi-Photo Print Layout (A4, 5x7)
│
├── assets/
│   ├── css/
│   │   ├── main.css             # Theme variables, typography, reset, buttons, modals, toasts
│   │   ├── editor.css           # Top toolbar, viewport canvas, inspector panel
│   │   ├── timeline.css         # Multi-track timeline, playhead, ruler, waveforms
│   │   ├── components.css       # Tool cards, project cards, template cards
│   │   ├── animations.css       # Keyframes and UI loaders
│   │   └── photo-studio.css     # Photo Studio layout, crop overlay, print sheet styles
│   └── js/
│       ├── utils.js             # Easing math, time formatters, UUIDs, download helpers
│       └── mobile-nav.js        # Universal touch mobile navigation drawer
│
├── libraries/
│   └── jszip.min.js             # Standalone client-side ZIP generator (Store mode)
│
├── src/
│   ├── photo/
│   │   ├── preset-manager.js    # Official passport, visa, exam & paper specifications
│   │   ├── image-processor.js   # Canvas transformations, filters, convolutions, JFIF DPI injection
│   │   ├── compressor.js        # Binary-search KB/MB image compressor
│   │   ├── signature-processor.js# Ink stroke intensifier and paper shadow remover
│   │   ├── print-sheet-engine.js# Grid arrangement, cutting lines & 300 DPI sheet builder
│   │   └── photo-studio-app.js  # Interactive canvas & crop orchestrator
│
├── src/
│   ├── core/
│   │   ├── app.js               # Main bootstrap & hotkey coordinator
│   │   ├── state-manager.js     # Reactive state store & Undo/Redo history
│   │   ├── event-manager.js     # Decoupled Pub/Sub event bus
│   │   └── project-manager.js   # Project CRUD, clip splitting, trimming
│   │
│   ├── editor/
│   │   ├── canvas-renderer.js   # High-DPI Canvas 2D compositor with transform controls
│   │   ├── preview-engine.js    # rAF playback loop synchronized with Web Audio
│   │   ├── timeline.js          # Interactive multi-track timeline UI
│   │   ├── inspector.js         # Right sidebar properties inspector
│   │   └── media-library.js     # Left sidebar media upload dropzone & presets
│   │
│   ├── animation/
│   │   ├── animation-engine.js  # Main animation coordinator & CSS canvas filters
│   │   ├── audio-visualizer.js  # Equalizer bars, circular spectrum, waveform ribbon
│   │   ├── timer-effects.js     # Circular countdowns, film leaders, stopwatches
│   │   ├── camera-effects.js    # Ken Burns, Camera Shake, Whip Pan, Dolly Zoom
│   │   ├── text-effects.js      # Karaoke, Glitch, Rubber Band, 3D Flip, Typewriter
│   │   ├── particle-effects.js  # Fireworks, Embers, Matrix Rain, Film Grain, VHS, Hearts
│   │   └── transition-engine.js # Diamond Reveal, Barn Doors, Ripple, Fade, Slide, Wipe
│   │
│   ├── audio/
│   │   ├── audio-engine.js      # Web Audio API mixer, decoder, procedural synth
│   │   └── waveform.js          # Audio peak extractor & timeline waveform renderer
│   │
│   ├── export/
│   │   ├── export-engine.js     # Export modal, ETA calculation, auto-download
│   │   ├── mediarecorder-export.js # Canvas captureStream & audio recorder
│   │   └── webcodecs-export.js  # Deterministic offline frame-by-frame renderer
│   │
│   ├── storage/
│   │   ├── indexeddb.js         # IndexedDB wrapper (projects, assets, settings)
│   │   └── project-storage.js   # Project schema serialization & JSON import/export
│   │
│   └── templates/
│       ├── template-registry.js # Registry of 20 60s templates & multi-track project factories
│       └── ai-template-agent.js # Local NLP AI Template Customization Agent
│
├── workers/
│   └── render-worker.js         # Web worker for background compute
│
├── test/
│   └── test-suite.html          # Automated browser verification test runner (14 tests)
│
├── README.md
└── LICENSES.md
```

---

## 🎬 20 Ready-to-Use 60-Second Video Templates

All templates have an exact duration of **60.0 seconds**, complete multi-track timeline architectures, custom camera animations, particle FX, synchronized soundtracks, and Hindi/English typography:

### Category A: Social Media & Instagram Reels
1. **Cinematic Instagram Reel** (`cinematic-instagram-reel`, 9:16) - Atmospheric travel & lifestyle reel with slow Ken Burns pans, light leaks, and elegant animated titles.
2. **Trending Instagram Reel** (`trending-instagram-reel`, 9:16) - High-tempo viral reel with fast cuts, camera shake beat drops, neon kinetic typography, and audio equalizer bars.
3. **Photo Slideshow Reel (12 Photos)** (`photo-slideshow-reel`, 9:16) - Smooth 12-photo story slideshow with alternating Ken Burns camera motions, soft crossfades, and chill acoustic guitar soundtrack.
4. **Motivational Reel** (`motivational-reel`, 9:16) - Powerful athletic & life motivation video with dramatic fire ember particles, heavy typography, and deep cinematic pads.
5. **Business Promotion Reel** (`business-promotion-reel`, 9:16) - Dynamic promotional reel for modern businesses with logo reveal, 3 value propositions, 40% discount highlight, and swipe-up call-to-action.

### Category B: Business & Marketing
6. **Product Advertisement** (`product-advertisement`, 1:1 Square) - Commercial product showcase featuring 360 rotation motion, spec highlights, pricing tag, and purchase CTA button.
7. **Grocery Store Promotion** (`grocery-store-promotion`, 1:1 Square) - Supermarket promo with fresh produce highlights, price cuts, weekly flyer deals, and free home delivery badge.
8. **Grand Opening / Relaunching** (`grand-opening`, 16:9 Landscape) - Grand launch video with cinematic film leader countdown (5-4-3-2-1), building reveals, and fireworks celebration ending.
9. **Festival Offer Reel (Diwali/Holi)** (`festival-offer-reel`, 9:16) - Festive greetings and discount reel featuring golden fireworks, traditional Rozha One Hindi typography, and deep festive chimes.
10. **Corporate Business Introduction** (`corporate-intro`, 16:9 Landscape) - Polished company overview presentation highlighting mission, core capabilities, client statistics, and contact info.

### Category C: Personal & Creative
11. **Birthday Celebration Video** (`birthday-celebration`, 16:9 Landscape) - Joyful birthday greeting video with celebratory melody, falling confetti particles, memory cards, and Hindi wishes (*जन्मदिन की हार्दिक शुभकामनाएँ*).
12. **Wedding Invitation Video** (`wedding-invitation`, 16:9 Landscape) - Royal wedding invitation featuring traditional Ganesh Vandana shlok, Rozha One Devanagari calligraphy, gold glitter overlays, and ceremony milestones.
13. **Travel Cinematic Reel** (`travel-cinematic-reel`, 9:16) - Cinematic wanderlust vacation video with location stamps, smooth zoom-in reveals, and ambient outdoor soundtrack.
14. **Memories Slideshow** (`memories-slideshow`, 16:9 Landscape) - Nostalgic emotional family & friendship photo album with warm vintage light leaks, cross-dissolves, and piano melody.
15. **News & Information Reel** (`news-information-reel`, 16:9 Landscape) - Broadcast news bulletin format with urgent lower-third headline straps, newsroom intro card, and live ticker bar.

### Category D: Educational & Professional
16. **Educational Explainer** (`educational-explainer`, 16:9 Landscape) - Modern educational video with animated lesson titles, 3-step structured concepts, summary takeaway, and ambient learning music.
17. **YouTube Shorts Creator** (`youtube-shorts`, 9:16) - High-retention vertical tech/tip video with bold question hook, karaoke text reveal, and animated YouTube Subscribe bell button.
18. **Promotional Text Animation** (`promotional-text-animation`, 16:9 Landscape) - Kinetic typography showcase featuring pulsing neon glows, 3D perspective flips, sine wave motion, audio equalizer bars, and dynamic mesh background.
19. **Before & After Transformation** (`before-after-transformation`, 1:1 Square) - High-impact comparison format with "BEFORE" & "AFTER" badges, side-by-side progression, and dramatic flash transition.
20. **Professional Portfolio Showcase** (`professional-portfolio`, 16:9 Landscape) - Elite designer and developer portfolio highlighting project case studies, metrics, skills, and contact links.

---

## 🤖 AI Template Customization Agent

The studio features an embedded **AI Template Customization Agent** (`AITemplateAgent`):
- **100% Private & Client-Side**: Operates entirely in the browser using intelligent rule-based natural language processing with zero external server or API requirements.
- **Multilingual Intent Matching**: Accurately detects English and Hindi Devanagari prompts, mapping user requests directly to one of the 20 template architectures.
- **Dynamic Project Synthesis**: Extracts brand names, personal names, and discount figures (e.g. *50% OFF*), rewrites scene titles, configures particle effects, and outputs a ready-to-edit 60-second multi-track project.
- **Live Canvas Preview & 1-Click Editing**: Users can test generated projects in the real-time canvas player and immediately open them in the multi-track editor.

---

## 🚀 Getting Started

### 1. Local Testing
The project is built entirely on standard Web APIs and requires no compilation step.

You can serve the folder with any local static web server:

**Using Python:**
```bash
cd professional-video-studio
python -m http.server 8000
```
Then visit `http://localhost:8000`.

**Using Node.js / npx:**
```bash
npx serve professional-video-studio
```

**Using XAMPP / Apache:**
Place the `professional-video-studio` folder in `htdocs` (as structured here) and open:
`http://localhost/video_tool/professional-video-studio/`

### 2. Running Automated Tests
Open `http://localhost:8000/test/test-suite.html` in your browser.
The automated test runner executes all 14 system test cases, asserting:
- Browser API compatibility
- IndexedDB project storage & duplication
- State manager & Undo/Redo stack
- Multi-track timeline operations (Split, Trim, Delete)
- Camera & Ken Burns transforms, Camera Shake, and Whip Pan
- Audio Visualizer frequency spectrum data & rendering
- Countdown & Timer effects
- Extended Particle Overlays (Fireworks, Embers, Matrix, Film Grain, VHS, Hearts)
- Hindi Unicode Devanagari text segmentation, Karaoke, and Glitch
- Extended Transitions (Diamond Reveal, Barn Doors, Ripple)
- Web Audio synthesis & waveform peak rendering
- MediaRecorder video stream capture
- 20 Ready-To-Use Video Templates (Exact 60.0s durations, multi-track schemas, clip factories)
- AI Template Customization Agent (Rule-based NLP, category matching, scene synthesis, IndexedDB persistence)

---

## 🌐 Free Static Hosting Deployment Guide

Because the application contains **zero backend dependencies**, it can be deployed for free to any static hosting service:

### GitHub Pages
1. Push the `professional-video-studio` directory to a GitHub repository.
2. In Repository Settings, navigate to **Pages**.
3. Under **Branch**, select `main` (or `gh-pages`) and folder `/ (root)`.
4. Click **Save**. Your studio will be live at `https://<username>.github.io/<repo-name>/`.

### Netlify / Vercel / Cloudflare Pages
- **Build Command**: Leave empty (no build step needed).
- **Publish Directory**: `.` (root directory).

---

## ⌨️ Keyboard Shortcuts Reference

| Shortcut | Action |
| :--- | :--- |
| `Space` | Play / Pause playback |
| `S` | Split selected clip at playhead |
| `Delete` / `Backspace` | Delete selected clip |
| `Ctrl + D` | Duplicate selected clip |
| `Ctrl + Z` | Undo last action |
| `Ctrl + Y` or `Ctrl + Shift + Z` | Redo |
| `Ctrl + S` | Save project |
| `←` / `→` (Left / Right Arrow) | Step backward / forward 1 frame |

---

## 🛡 Privacy & Local Processing Guarantee

- **No Media Uploads**: User files never touch a remote server.
- **No Cloud Rendering**: Video synthesis runs in the user's browser using Canvas and Web Audio APIs.
- **No External Subscriptions**: No paid APIs, no watermarks, no mandatory sign-ups.

---

## 📄 License

MIT License. See [LICENSES.md](LICENSES.md) for details.
