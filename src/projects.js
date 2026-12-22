// Every project on the site. One card = one object in this list.
// The order here is the order on the page.
//
//   name         card title
//   description  one or two short sentences
//   github       repo link (star counts are loaded from GitHub automatically)
//   platforms    these become the filter buttons above the cards
//   tech         small tags at the bottom of the card
//   visual       animation at the top of the card, one of:
//                gauge, rings, wave, timetable, beads, dns, widget, panel, glass, spring,
//                karaoke, wisp, chatSpring, radio, scale, codexPanel, flight, toolbox
//                (leave it out for a plain monogram of the project name)
//   world        the project's own colours: [field, deep, accent, accent at night]. By day the page is
//                `field` with `deep` text, at night it flips. Everything else is mixed from these four.
//   featured     true = a full-screen poster at the top instead of a tile
//   slug + page  the project's own page at /<slug>; the card links there. Stars, releases,
//                downloads and recent commits on it are loaded live from GitHub.
//                Don't use the name of a repo that has its own GitHub Pages site: that site owns the path.
//
// `page` fields (all optional except tagline and intro):
//   tagline, intro      the big line and the paragraph under the name
//   preview             { src, alt, frame: 'window' | 'browser' } a large screenshot under the header
//   features            [{ title, text, screen?, frame? }]. With screens they sit next to a device;
//                       frame is 'phone' (default), 'tablet', 'watch' or 'plain'. Without, they're a grid of cards.
//                       Images live in public/projects/<slug>/.
//   open                { href, label } where to use it right away, for things that run in the browser
//   specs               [{ value, suffix?, label, note, cycle? }] numbers roll in, `cycle` flips through words
//   install             [{ label, code }] copyable commands, for things that aren't an APK
//   requirements        [['Label', 'Value']]
//   note, license       a highlighted note and the license name
//   playground          bead colours and count for Cascade's demo

export const githubUser = 'david-x3d'
export const discord = { id: '940613901064736808', username: 'david_x3d' }

export const projects = [
  {
    name: 'flightfriend',
    description:
      'An electronic flight bag for iPad and iPhone: moving map with live traffic, a 3D terrain view, flight planning and briefing.',
    github: 'https://github.com/david-x3d/flightfriend',
    platforms: ['iPad', 'iPhone'],
    tech: ['Swift', 'SwiftUI', 'Metal', 'MapLibre'],
    visual: 'flight',
    featured: true,
    slug: 'flightfriend',
    world: ['#9fd6ff', '#07192c', '#b8007a', '#ff66f0'],
    page: {
      tagline: 'The whole flight bag, on one iPad.',
      intro:
        'A moving map with ADS-B traffic, a 3D view of the real terrain, flight planning with wind, fuel, weight and balance, and a weather and NOTAM briefing. Detailed maps, terrain and airport data download per country and work offline.',
      preview: {
        src: '/projects/flightfriend/split.webp',
        alt: 'flightfriend on an iPad: moving map with the active route in magenta on the left, 3D terrain view on the right',
        frame: 'tablet',
      },
      features: [
        {
          title: 'Moving map',
          text: 'Position, route and track with airspaces, navaids and obstacles. Eight data fields pick from 28 values, and a tap anywhere shows what is there or flies Direct-To.',
          screen: '/projects/flightfriend/map.webp',
          frame: 'tablet',
        },
        {
          title: '3D terrain view',
          text: 'Drawn from real elevation data with runways and obstacles. A banner warns when terrain gets close, and the view says INVALID when GPS or attitude can’t be trusted.',
          screen: '/projects/flightfriend/3d.webp',
          frame: 'tablet',
        },
        {
          title: 'Plan the route',
          text: 'Type it, paste it or tap the map. Every leg gets wind correction and ground speed, and the vertical profile shows where the route comes too close to the ground.',
          screen: '/projects/flightfriend/route.webp',
          frame: 'tablet',
        },
        {
          title: 'Weight and balance',
          text: 'Loads per station with zero fuel, takeoff and landing points in the permitted range, and a warning when a limit is exceeded.',
          screen: '/projects/flightfriend/balance.webp',
          frame: 'tablet',
        },
        {
          title: 'Briefing',
          text: 'METAR and TAF with their age, NOTAMs sorted by importance, and wind for every runway. One card shows what is still missing on the device.',
          screen: '/projects/flightfriend/briefing.webp',
          frame: 'tablet',
        },
      ],
      specs: [
        { value: 19000, label: 'airports built in', note: 'About that many, plus 11,000 navaids and a coarse world map, before any download.' },
        { value: 28, label: 'data fields', note: 'Ground speed, altitude, ETA, fuel at the destination and more.' },
        { value: 60, suffix: '×', label: 'route simulation', note: 'Fly any plan on the ground, up to 60 times faster.' },
        { value: 'ADS-B', label: 'live traffic', note: 'From Stratux and other receivers that send GDL 90.' },
      ],
      install: [
        {
          label: 'Build it with Xcode 26',
          code: 'git clone https://github.com/david-x3d/flightfriend.git\ncd flightfriend\nbrew install xcodegen\nxcodegen generate\nopen Flightfriend.xcodeproj',
        },
      ],
      requirements: [
        ['Device', 'iPad or iPhone with iOS 18 or newer'],
        ['Airspaces', 'A free openAIP key'],
        ['NOTAMs, charts', 'An autorouter login (optional)'],
        ['Languages', 'English and German'],
      ],
      note: 'The screenshots come from a simulated flight, marked SIM. Map, terrain and weather are live data; the aircraft and the traffic are made up.',
    },
  },
  {
    name: 'David’s Tools',
    description:
      'A toolbox for PDFs, images, video, files and code that runs in the browser. Your files stay on your device.',
    github: 'https://github.com/david-x3d/davids-tools',
    platforms: ['Browser'],
    tech: ['TypeScript', 'React', 'WebAssembly'],
    visual: 'toolbox',
    featured: true,
    slug: 'tools',
    world: ['#c6f450', '#151a06', '#3c5400', '#c6f450'],
    page: {
      tagline: '39 tools in one tab. No uploads.',
      intro:
        'Edit a PDF, trim a video, convert a batch of images, scan a QR code or check a regex. Everything is processed in memory in your browser, so files never go to a server.',
      open: { href: 'https://david-x3d.github.io/davids-tools/', label: 'Open the tools' },
      preview: {
        src: '/projects/tools/home.webp',
        alt: 'The start page of David’s Tools with a search field, a file drop area and a list of tools',
        frame: 'browser',
        url: 'david-x3d.github.io/davids-tools',
      },
      features: [
        {
          title: 'Find it in a second',
          text: 'Press Ctrl K and type, or drop a file to see every tool that can open it. Pin up to six favorites to the start page.',
          screen: '/projects/tools/search.webp',
          frame: 'plain',
        },
        {
          title: 'PDF Studio',
          text: 'Reorder, rotate, sign, annotate and redact pages. Merge, split, compress, fill forms, and set or remove a password.',
          screen: '/projects/tools/pdf-studio.webp',
          frame: 'plain',
        },
        {
          title: 'Image Studio',
          text: 'Crop, adjust, erase and stack layers, with undo. Convert a whole batch to PNG, JPEG or WebP and watch the file size as you go.',
          screen: '/projects/tools/image-studio.webp',
          frame: 'plain',
        },
      ],
      specs: [
        { value: 39, label: 'tools', note: 'For PDFs, images, video and audio, documents and code.' },
        { value: 0, label: 'uploads', note: 'Only the HTTP request builder talks to a server, and only when you press send.' },
        { value: 2, label: 'languages', note: 'English and German, in dark and light.' },
        { value: 'WASM', label: 'under the hood', note: 'FFmpeg for media and qpdf for PDFs, both running in the tab.' },
      ],
      requirements: [
        ['Browser', 'A current one, on a computer or phone'],
        ['Offline', 'Tools you opened once can work without internet'],
      ],
      note: 'Large videos and PDFs need memory: files are processed in the browser, so the device sets the limit.',
      license: 'MIT',
    },
  },
  {
    name: 'Nomi',
    description:
      'A Material 3 Expressive nutrition journal. Log meals by typing, talking, snapping a photo or scanning a barcode.',
    github: 'https://github.com/david-x3d/nomi',
    platforms: ['Android', 'Wear OS'],
    tech: ['Kotlin', 'Jetpack Compose'],
    visual: 'rings',
    featured: true,
    slug: 'nomi',
    world: ['#ff8f52', '#2b0f02', '#8f2100', '#ff9a62'],
    page: {
      tagline: 'A nutrition journal you can just talk to.',
      intro:
        'Write or say what you ate in plain language and every food lands as its own row, with calories, macros and where each number came from. Built with Jetpack Compose and Material 3 Expressive, with a Wear OS companion.',
      // Screenshots live in public/projects/<slug>/. `screen` is shown in a phone frame next to the feature.
      features: [
        {
          title: "Log it the way you'd say it",
          text: 'Type or dictate a meal in plain language and every food becomes its own row. Photos, nutrition labels, barcodes and whole restaurant menus work too.',
          screen: '/projects/nomi/today.webp',
        },
        {
          title: 'Every number has a source',
          text: 'Each entry shows where its calories come from, how confident Nomi is and how the total adds up. You can still correct the amount afterwards.',
          screen: '/projects/nomi/nutrition.webp',
        },
        {
          title: 'See where it is going',
          text: 'Your weight against your goal over a week, a month or a year, and how many days in a row you have logged. Any past day can be copied into today.',
          screen: '/projects/nomi/progress.webp',
        },
        {
          title: 'Yours to tune',
          text: 'Ten languages, metric or US units, custom targets and micronutrients. API keys are encrypted with the Android Keystore.',
          screen: '/projects/nomi/settings.webp',
        },
      ],
      specs: [
        {
          value: 10,
          label: 'languages',
          cycle: ['Today', 'Heute', 'Hoy', "Aujourd'hui", 'Oggi', 'Vandaag', 'Hoje', 'Sot', 'Idag', 'Bugün'],
          note: 'Food names keep their own language, so Rührei mit Speck stays Rührei mit Speck.',
        },
        { value: 4, label: 'ways to log', note: 'Text, voice, photo and barcode.' },
        { value: 'NFC', label: 'tap to share', note: 'Hold two phones together to share a day. No pairing, account or server.' },
        { value: 'Watch', label: 'Wear OS companion', note: "What's left today, dictation, favorites, a tile and a complication." },
      ],
      requirements: [
        ['Phone', 'Android 8.0 or newer'],
        ['Watch', 'Wear OS 3 or newer'],
        ['AI features', 'Your own provider API key'],
      ],
      note: 'Bring your own API key. AI research and photo analysis use the provider you pick, and your diary stays on the phone.',
      license: 'PolyForm Noncommercial',
    },
  },
  {
    name: 'Wisp',
    description:
      'A live voice assistant for Android with Grok Voice, OpenAI Realtime, Gemini Live and 30+ phone actions.',
    github: 'https://github.com/david-x3d/wisp',
    platforms: ['Android'],
    tech: ['Kotlin', 'Jetpack Compose', 'M3 Expressive'],
    visual: 'wisp',
    slug: 'wisp',
    world: ['#c9b4ff', '#190b38', '#6420c9', '#ff9ec7'],
    page: {
      tagline: 'A voice assistant that actually listens.',
      intro:
        'Live voice conversations through Grok Voice, OpenAI Realtime or Gemini Live, wired into your phone as the system assistant. Instant barge-in, word-by-word transcripts and over thirty real device actions.',
      features: [
        {
          title: 'System-level overlay',
          text: 'Replaces Gemini on the power button, corner swipe or assist gesture, plus a Quick Settings tile and home-screen widget.',
          screen: '/projects/wisp/overlay.webp',
        },
        {
          title: 'Pick your voice provider',
          text: 'Switch between Grok Voice, OpenAI Realtime and Google Gemini Live with your own API key and per-conversation cost tracking.',
          screen: '/projects/wisp/provider.webp',
        },
        {
          title: 'Built for real phone actions',
          text: 'Over 30 tools covering timers, calendar, calls, SMS, WhatsApp, Telegram, Signal direct reply, device settings, media and screen reading.',
          screen: '/projects/wisp/onboarding.webp',
        },
        {
          title: 'Personal from the start',
          text: 'Give it a name, talk in English or German, interrupt mid-sentence with echo cancellation, and search your local transcript history.',
          screen: '/projects/wisp/name.webp',
        },
      ],
      specs: [
        { value: 3, label: 'voice engines', note: 'Grok Voice, OpenAI Realtime and Google Gemini Live.' },
        { value: 30, suffix: '+', label: 'phone actions', note: 'Calendar, messaging, timers, media, settings and screen reading.' },
        { value: 2, label: 'languages', note: 'English and German UI.' },
        { value: 'Live', label: 'barge-in', note: 'Buffered mic input during connection and instant interruption.' },
      ],
      requirements: [
        ['Phone', 'Android 12 or newer'],
        ['Optional', 'Shizuku for extra system actions'],
        ['AI features', 'Your own Grok, OpenAI or Gemini API key'],
      ],
      note: 'Bring your own API key. Conversations stay local on your phone, and you can track minutes and estimated cost per session.',
      license: 'MIT',
    },
  },
  {
    name: 'Karaoke',
    description:
      'A cinematic karaoke stage for the browser. Stream Spotify Premium with syllable-synced lyrics from Apple Music, AMLL, Unison and LRCLIB.',
    github: 'https://github.com/david-x3d/karaoke',
    platforms: ['Browser'],
    tech: ['JavaScript', 'Node.js'],
    visual: 'karaoke',
    slug: 'karaoke',
    world: ['#ff78b4', '#33041d', '#96004b', '#ff86ba'],
    page: {
      tagline: 'A cinematic karaoke stage in your browser.',
      intro:
        'Play original recordings through Spotify Premium or drop in local audio files, and sing along to syllable-synced lyrics with held-note swells, duets, background vocals and a full-screen TV stage mode. Plain ES modules with zero build step.',
      preview: {
        src: '/projects/karaoke/stage.webp',
        alt: 'Full-screen karaoke stage with glowing syllable-synced lyrics over blurred album art',
        frame: 'browser',
        url: '127.0.0.1:8888',
      },
      features: [
        {
          title: 'Syllable-by-syllable glow',
          text: 'Uses the best timing available (syllable, word, line or plain) without faking timings, with held-note swells, duet sides and instrumental break countdowns.',
          screen: '/projects/karaoke/stage.webp',
          frame: 'plain',
        },
        {
          title: 'Party queue',
          text: 'Add singer names, drag to reorder, play next, undo skips and show full-screen "Anna, you\'re up!" transition cards between songs.',
          screen: '/projects/karaoke/queue.webp',
          frame: 'plain',
        },
        {
          title: 'Instant search and local files',
          text: 'Search Spotify tracks directly or drag-and-drop local audio files, with translations, romanization and a per-song ±50 ms sync nudge.',
          screen: '/projects/karaoke/search.webp',
          frame: 'plain',
        },
      ],
      specs: [
        { value: 4, label: 'lyric sources', note: 'Apple Music, AMLL, Unison and LRCLIB, picked by best timing.' },
        { value: 50, suffix: ' ms', label: 'sync nudge', note: 'High-precision playback clock with per-song offset tuning.' },
        { value: 0, label: 'npm dependencies', note: 'Plain ES modules and a tiny Node.js server with no build step.' },
        { value: 'TV', label: 'stage mode', note: 'Full-screen view with auto-hiding controls and singer handoff cards.' },
      ],
      install: [
        {
          label: 'Clone and run',
          code: 'git clone https://github.com/david-x3d/karaoke.git\ncd karaoke\n./start.sh',
        },
      ],
      requirements: [
        ['Runtime', 'Node.js 18 or newer'],
        ['Playback', 'Spotify Premium + free Developer Client ID, or local audio files'],
      ],
      note: 'Runs completely locally on 127.0.0.1:8888 with launchers for Linux (start.sh) and Windows (start.bat).',
    },
  },
  {
    name: 'Flare',
    description: 'A native Android speed test. Measures ping, jitter, download and upload over Cloudflare.',
    github: 'https://github.com/david-x3d/Flare',
    platforms: ['Android'],
    tech: ['Kotlin', 'Coroutines', 'MVVM'],
    visual: 'gauge',
    slug: 'flare',
    world: ['#ff5b45', '#2e0502', '#7d0a00', '#ff7563'],
    page: {
      tagline: 'A speed test that shows its work.',
      intro:
        "Measures ping, jitter, download and upload against Cloudflare's speed test servers, with a live gauge and a history of every run. Kotlin, Jetpack Compose and Material 3 Expressive.",
      features: [
        { title: 'Ping and jitter', text: 'Ten latency probes: ping is the median, jitter the standard deviation.' },
        {
          title: 'Download and upload',
          text: 'Parallel connections with payloads growing from 100 kB to 25 MB, scored by the 90th percentile.',
        },
        {
          title: 'Live gauge',
          text: 'A speed dial, a phase track from ping to upload and a live throughput chart. Stop it any time.',
        },
        {
          title: 'Quality at a glance',
          text: 'A 0 to 100 score, a bufferbloat grade from loaded latency, and verdicts for calls, streaming and gaming.',
        },
        {
          title: 'Full mode',
          text: "49 single-connection transfers in Cloudflare's own order, with timing per transfer and CSV export.",
        },
        {
          title: 'History',
          text: 'Every result stored on the phone, with network and period filters, a trend chart and swipe to delete.',
        },
      ],
      specs: [
        { value: 10, label: 'latency probes', note: 'Plus one warm-up, timed to the response headers.' },
        { value: 49, label: 'transfers in Full mode', note: '515.8 MB of planned payload within a 180-second budget.' },
        { value: 90, suffix: 'th', label: 'percentile', note: "Throughput is scored robustly, so one slow round doesn't sink it." },
        { value: 2, label: 'languages', note: 'English and German.' },
      ],
      requirements: [['Phone', 'Android 8.0 or newer']],
      note: "Not affiliated with Cloudflare. The measurement endpoints aren't a documented API and could change.",
      license: 'MIT',
    },
  },
  {
    name: 'Tempest',
    description: "A wavy, expressive thermometer for your phone's battery and SoC.",
    github: 'https://github.com/david-x3d/tempest',
    platforms: ['Android'],
    tech: ['Kotlin', 'Jetpack Compose', 'M3 Expressive'],
    visual: 'wave',
    slug: 'tempest',
    world: ['#6bdcee', '#03262d', '#006577', '#57d6ec'],
    page: {
      tagline: 'See how hot your phone feels.',
      intro:
        'A thermometer for the battery and chip, drawn in morphing Material shapes and waves that ripple harder as things heat up. No root needed, no ads, and nothing leaves the device.',
      features: [
        {
          title: 'Overview',
          text: 'The battery and the hottest chip zone side by side, with heat level, trend in °C per minute and charge.',
          screen: '/projects/tempest/overview.webp',
        },
        {
          title: 'Battery',
          text: 'Temperature, voltage, current, power, charge cycles, health, and time to full or runtime left.',
          screen: '/projects/tempest/battery.webp',
        },
        {
          title: 'Every thermal zone',
          text: 'All zones the kernel exposes, hottest first, plus cooling devices and thermal headroom. Shizuku or root unlock the rest.',
          screen: '/projects/tempest/sensors.webp',
        },
        {
          title: 'Knows your chip',
          text: "The chip's name with its maker's emblem, live clock per core, clusters, GPU, RAM, storage and display.",
          screen: '/projects/tempest/cpu.webp',
        },
        {
          title: 'Make it yours',
          text: 'SoC profiles for everyday use, gaming or your own limit, custom heat levels, alerts and reminders, °C or °F.',
          screen: '/projects/tempest/settings.webp',
        },
      ],
      specs: [
        { value: 24, suffix: ' h', label: 'of history', note: 'An animated wave you can scrub to read any point.' },
        { value: 4, label: 'languages', note: 'English, German, French and Italian.' },
        { value: 0, label: 'root needed', note: 'Shizuku or root only add readings. Everything runs read-only.' },
        { value: 'Alerts', label: 'when it gets hot', note: 'A heads-up notification, an optional lock-screen alarm and a Quick Settings tile.' },
      ],
      requirements: [
        ['Phone', 'Android 12 or newer'],
        ['Optional', 'Shizuku or root for more readings'],
      ],
      license: 'MIT',
    },
  },
  {
    name: 'Material Untis',
    description: 'An unofficial Material 3 timetable app for Untis, with a Wear OS companion for your wrist.',
    github: 'https://github.com/david-x3d/Material-Untis',
    platforms: ['Android', 'Wear OS'],
    tech: ['Kotlin', 'Material 3'],
    visual: 'timetable',
    slug: 'material-untis',
    world: ['#86e6d3', '#04231e', '#00665a', '#7ee3d0'],
    page: {
      tagline: 'Your timetable, on your phone and your wrist.',
      intro:
        "An unofficial Untis client in Material 3 Expressive. The phone signs in, keeps a local cache and sends today's lessons to the watch. The watch never talks to WebUntis itself.",
      features: [
        {
          title: 'Week grid',
          text: 'Double periods joined, substitutions highlighted, cancelled lessons marked, a "now" line, and swipes between weeks.',
          screen: '/projects/material-untis/timetable.webp',
        },
        {
          title: 'Lesson details',
          text: 'Subject, teacher, room, class, substitution text and times for every period.',
          screen: '/projects/material-untis/lesson.webp',
        },
        {
          title: 'Absences',
          text: 'The whole school year, filtered by excused, unexcused or open, and Report sick straight to the school.',
          screen: '/projects/material-untis/absences.webp',
        },
        {
          title: 'On your wrist',
          text: "A now and next card with a countdown, today's lessons, a sync button and a next-lesson complication.",
          screen: '/projects/material-untis/watch.webp',
          frame: 'watch',
        },
        {
          title: 'Colours and sync',
          text: 'Automatic or hand-picked subject colours, background sync every 15 to 60 minutes, and a demo mode with sample data.',
          screen: '/projects/material-untis/settings.webp',
        },
      ],
      specs: [
        { value: 15, suffix: ' min', label: 'background sync', note: "Or every 30 or 60. Today's lessons go to the watch after each sync." },
        { value: 0, label: 'passwords on the watch', note: 'Only a small gzipped summary of today goes over the Data Layer.' },
        { value: 'TOTP', label: 'secret login', note: 'Scan the Untis QR code instead of typing a password.' },
        { value: 'Demo', label: 'mode', note: 'Every screen with an invented school, no account needed.' },
      ],
      requirements: [
        ['Phone', 'Android 8.0 or newer'],
        ['Watch', 'Wear OS 3 or newer'],
        ['Account', 'A WebUntis student or parent login'],
      ],
      note: 'Unofficial community project, not affiliated with Untis GmbH. Your password stays encrypted on the phone.',
    },
  },
  {
    name: 'Cascade',
    description: 'Realistic fidget beads for Wear OS and Android. Tilt and they pour.',
    github: 'https://github.com/david-x3d/Cascade',
    platforms: ['Wear OS', 'Android'],
    tech: ['Kotlin', 'Physics', 'Accelerometer'],
    visual: 'beads',
    featured: true,
    slug: 'cascade',
    world: ['#67a9ff', '#04163a', '#0b3bbd', '#7db8ff'],
    page: {
      tagline: 'Glass beads in your pocket. Tilt and they pour.',
      intro:
        'Hundreds of glassy beads in a shallow tray. Tilt, shake, stir and throw them with your fingers. Written in Kotlin on the plain Android SDK: no game engine and no third-party runtime libraries.',
      // Bead colours and count controls under the live demo.
      playground: {
        colors: {
          Azure: ['#2f7bf0', '#58a8ff', '#1b56c9', '#8fcaff'],
          Pearl: ['#ddd6cb', '#efebe4', '#c4bbad', '#fbfaf7'],
          Amber: ['#f0a020', '#ffc35a', '#d17f08', '#ffdb94'],
          Emerald: ['#18a874', '#3fd09a', '#0c875c', '#86e8c0'],
        },
        count: [30, 220, 110],
      },
      features: [
        {
          title: 'Real impulse physics',
          text: 'Spheres with varied sizes and masses, friction, spin, rolling resistance and sleeping, stepped at a fixed 240 Hz.',
        },
        {
          title: 'Baked glass lighting',
          text: 'Azure gradients, sharp highlights, a translucent rim and soft shadows. Fast beads brighten.',
        },
        {
          title: 'Sound and haptics',
          text: 'Synthesized glass clicks with limited polyphony, and impact-only haptics with an energy budget so it never buzzes nonstop.',
        },
        {
          title: 'Watch and phone',
          text: 'A round tray on Wear OS with the crown for bead count, and an edge-to-edge tray on the phone you can stir with several fingers.',
        },
        {
          title: 'Four colours',
          text: 'Azure, Pearl, Amber and Emerald on the phone, and 100 to 2,000 beads.',
        },
        {
          title: 'Nothing else',
          text: 'No accounts, no ads and no network permission. It works the same on a plane.',
        },
      ],
      specs: [
        { value: 240, suffix: ' Hz', label: 'physics step', note: 'Four 60 Hz substeps, separate from the display refresh rate.' },
        { value: 16, label: 'impulse iterations', note: 'Per substep, with Coulomb friction coupling slide and spin.' },
        { value: 2000, label: 'beads on a phone', note: '100 to 600 on the watch.' },
        { value: 120, suffix: ' ms', label: 'haptic cooldown', note: 'Impact-only, with a replenishing energy budget.' },
      ],
      requirements: [
        ['Phone', 'Android 11 or newer'],
        ['Watch', 'Wear OS 3 or newer'],
      ],
    },
  },
  {
    name: 'BeamNG Spotify Radio',
    description:
      "Control Spotify from inside BeamNG.drive and hear it spatialized through your car's speakers on Linux and Windows.",
    github: 'https://github.com/david-x3d/BeamNG-Spotify-Radio',
    platforms: ['Linux', 'Windows'],
    tech: ['JavaScript', 'Lua', 'Python'],
    visual: 'radio',
    slug: 'beamng-spotify-radio',
    world: ['#ffa42b', '#261300', '#9c2f00', '#ffa940'],
    page: {
      tagline: 'Spotify, playing through your car stereo.',
      intro:
        "An in-game Spotify remote and 3D spatial audio bridge for BeamNG.drive. Browse playlists, search tracks and control playback from the cockpit while the music plays in full stereo inside the cabin and muffles as soon as you step outside.",
      features: [
        {
          title: '3D cabin acoustics',
          text: 'Full stereo inside the car, muffled from exterior cameras, and quiet when the engine is off.',
        },
        {
          title: 'In-game Spotify remote',
          text: 'Track info, album art, progress, playback controls, plus search, playlists, liked songs and saved albums.',
        },
        {
          title: 'Car speaker EQ and boost',
          text: 'Optional car speaker EQ filter and up to 200% volume boost with a soft limiter so it cuts through engine noise.',
        },
        {
          title: 'Ignition-aware pause',
          text: 'Automatically pauses and resumes when you shut off the engine, step out to walk, or pause the game.',
        },
        {
          title: 'Wheel and key bindings',
          text: 'Map play/pause, skip and volume straight to your keyboard or steering-wheel buttons.',
        },
        {
          title: 'Linux and Windows',
          text: 'A lightweight local Python helper captures Spotify audio over PipeWire, PulseAudio or Windows loopback.',
        },
      ],
      specs: [
        { value: 200, suffix: '%', label: 'volume boost', note: 'With a soft limiter and optional car-speaker EQ.' },
        { value: 2, label: 'operating systems', note: 'Linux (PipeWire / PulseAudio) and Windows 10/11.' },
        { value: '3D', label: 'spatial audio', note: 'Shifts between crisp cabin stereo and muffled exterior sound.' },
        { value: 'Auto', label: 'ignition sync', note: 'Pauses when the engine stops, you exit the car, or the game pauses.' },
      ],
      requirements: [
        ['Game', 'BeamNG.drive 0.40'],
        ['Account', 'Spotify Premium'],
        ['OS', 'Linux (PipeWire / PulseAudio) or Windows 10/11'],
      ],
      note: "Uses a local Python helper (helper.py) to capture Spotify audio and proxy web requests, since BeamNG's in-game UI is sandboxed.",
    },
  },
  {
    name: 'adns-controld',
    description: "Manage Control D and NextDNS from your phone, with native control over Android's Private DNS.",
    github: 'https://github.com/david-x3d/adns-controld',
    platforms: ['Android'],
    tech: ['Kotlin'],
    visual: 'dns',
    slug: 'adns-controld',
    world: ['#93e58c', '#08220a', '#12631a', '#8be885'],
    page: {
      tagline: 'Control D and NextDNS, managed natively.',
      intro:
        "An Android app for your Control D account that also points Android's Private DNS at it. Profiles, filters, rules, statistics and logs are native screens, no WebViews. NextDNS works with the same screens.",
      features: [
        {
          title: 'Profiles and endpoints',
          text: 'Create, clone and rename profiles, and choose which endpoint and profile this phone uses.',
        },
        {
          title: 'Statistics',
          text: 'Query graphs, top domains, block reasons, devices, countries, protocols and encryption.',
        },
        {
          title: 'Activity log',
          text: 'Search, filter by device, export CSV, and block or unblock a domain right from a log entry.',
        },
        {
          title: 'Filters and rules',
          text: 'Native and third-party filters, service blocking, allow and deny lists, and DNS rewrites.',
        },
        {
          title: 'Private DNS switch',
          text: "Android's Private DNS on or off with one tap and no VPN, with Wi-Fi rules and a Quick Settings tile.",
        },
        {
          title: 'Other devices',
          text: 'Add endpoints and set them up with an Apple .mobileconfig profile or copy-ready addresses.',
        },
      ],
      specs: [
        {
          value: 8,
          label: 'DNS providers',
          note: 'Control D, NextDNS, AdGuard, Cloudflare, Google, Quad9, OpenDNS or a custom hostname.',
        },
        { value: 0, label: 'WebViews', note: 'Every screen is built natively.' },
        { value: 0, label: 'telemetry', note: 'Tokens are stored encrypted and only sent to the provider they belong to.' },
        { value: 2, label: 'build flavors', note: 'foss talks only to your DNS provider; normal also checks GitHub for updates.' },
      ],
      requirements: [
        ['Account', 'A Control D or NextDNS API token'],
        ['Private DNS', 'A one-time Shizuku or ADB setup'],
      ],
      note: 'Started from ADNS by Eyal Meirom and keeps its Private DNS client and NextDNS integration. Not affiliated with Control D or NextDNS.',
      license: 'MIT',
    },
  },
  {
    name: 's400-bridge',
    description: 'A personal Android bridge that syncs Xiaomi S400 EU cloud scale history straight into Health Connect.',
    github: 'https://github.com/david-x3d/s400-bridge',
    platforms: ['Android'],
    tech: ['Kotlin', 'Jetpack Compose'],
    visual: 'scale',
    slug: 's400-bridge',
    world: ['#ffc4d5', '#34081b', '#b0114d', '#ff9dbb'],
    page: {
      tagline: 'Xiaomi S400 measurements, straight into Health Connect.',
      intro:
        'Reads weight and body fat history from Xiaomi Home EU cloud and writes it cleanly into Android Health Connect with stable record IDs so nothing ever duplicates. No Bluetooth scanning, no Shizuku and no permanent foreground service.',
      features: [
        {
          title: 'Morning sync window',
          text: 'Manual sync, full historical import, or an automatic morning schedule (default 06:00–07:30 every 15, 30 or 60 minutes).',
        },
        {
          title: 'Flexible sign-in',
          text: 'Supports Xiaomi password login, Google-via-Xiaomi browser sign-in and QR code approval.',
        },
        {
          title: 'Zero duplicates',
          text: 'Uses deterministic Health Connect record IDs so re-syncing history stays idempotent.',
        },
        {
          title: 'Encrypted on device',
          text: 'Session tokens and cached measurements are encrypted locally with the Android Keystore.',
        },
        {
          title: 'Weight and body fat',
          text: 'Pulls both weight and body-fat percentage from yunmai.scales.ms104 cloud records.',
        },
        {
          title: 'Quiet in the background',
          text: 'No Bluetooth polling, no root or Shizuku, no sticky notification and no analytics.',
        },
      ],
      specs: [
        { value: 15, suffix: ' min', label: 'sync interval', note: 'Configurable 15, 30 or 60 min checks during your morning window.' },
        { value: 3, label: 'sign-in methods', note: 'Xiaomi password, Google browser flow or QR approval.' },
        { value: 0, label: 'duplicate records', note: 'Stable record IDs keep every Health Connect write idempotent.' },
        { value: 44, label: 'JVM tests', note: 'Covering parsing, deduplication and sync scheduling.' },
      ],
      requirements: [
        ['Phone', 'Android 14 or newer'],
        ['Scale', 'Xiaomi Body Composition Scale S400 (EU cloud)'],
      ],
      note: "Uses Xiaomi's private cloud API rather than an official SDK. Personal tool, not affiliated with Xiaomi.",
    },
  },
  {
    name: 'clawd-usage-android',
    description: 'Home-screen widgets for your Claude plan limits, with Clawd and a live sky. No server needed.',
    github: 'https://github.com/david-x3d/clawd-usage-android',
    platforms: ['Android'],
    tech: ['Kotlin', 'Jetpack Compose', 'Material You'],
    visual: 'widget',
    slug: 'clawd-usage-android',
    world: ['#eb9576', '#2c0f05', '#7d260a', '#ef9a7b'],
    page: {
      tagline: 'Your Claude limits on the home screen, with Clawd.',
      intro:
        'Widgets with the same session, weekly and per-model limits as /usage in Claude Code. The phone asks Anthropic directly with no server in between, and Clawd the crab reacts to what your limits are doing.',
      features: [
        {
          title: 'Clawd lives in it',
          text: "He sleeps when nothing happens, runs while usage climbs, sweats near the limit and lies belly-up when it's used up. Tap him for a heart.",
          screen: '/projects/clawd-usage-android/widget.gif',
          frame: 'plain',
        },
        {
          title: 'Three sizes',
          text: 'Small, medium and large, all resizable, adding rows for Fable, activity, status and account as space allows.',
          screen: '/projects/clawd-usage-android/large.webp',
          frame: 'plain',
        },
        {
          title: 'A real sky',
          text: "Real sunrise and sunset, the moon's actual phase, and live weather: clouds, rain, snow, fog and thunderstorms.",
          screen: '/projects/clawd-usage-android/medium.webp',
          frame: 'plain',
        },
        {
          title: 'Official numbers only',
          text: 'The same limits claude.ai and /usage show. Reading them spends no tokens.',
          screen: '/projects/clawd-usage-android/small.webp',
          frame: 'plain',
        },
        {
          title: 'Expressive settings',
          text: 'Dynamic colours, segmented groups, and a live preview of the widget you can tap.',
          screen: '/projects/clawd-usage-android/app.webp',
        },
      ],
      specs: [
        { value: 3, label: 'widget sizes', note: '2×2, 4×2 and 4×4, all resizable.' },
        { value: 33, label: 'languages', note: 'From Catalan to Korean.' },
        { value: 0, label: 'servers', note: 'The phone talks to Anthropic directly. Nothing runs on your computer.' },
        {
          value: 'Flip-book',
          label: 'animation',
          note: "Widgets can't run timers, so the app renders Clawd's next seconds ahead and hands them to the launcher.",
        },
      ],
      requirements: [
        ['Phone', 'Android 12 or newer'],
        ['Account', 'A Claude plan'],
      ],
      note: 'An Android port of clawd-usage-winwidget by @Enhed: layout, Clawd and the sky are ported line by line. Not affiliated with Anthropic.',
      license: 'MIT',
    },
  },
  {
    name: 'KDE Liquid Glass',
    description:
      'A Liquid Glass setup for KDE Plasma inspired by macOS Tahoe: Darkly, WhiteSur icons, Better Blur DX and rounded corners.',
    github: 'https://github.com/david-x3d/kde-plasma-liquid-glass-theme',
    platforms: ['Linux'],
    tech: ['Shell', 'KDE Plasma'],
    visual: 'glass',
    slug: 'kde-liquid-glass',
    world: ['#b0bdff', '#0c1342', '#2f3dc4', '#aebbff'],
    page: {
      tagline: 'A glassy Plasma desktop, set up by one script.',
      intro:
        'A full KDE Plasma setup inspired by the macOS Tahoe Liquid Glass look: Darkly, BreezeEnhanced, WhiteSur icons, a modified Layan Plasma style, Better Blur DX and rounded corners. The installer takes a fresh profile most of the way there.',
      preview: {
        src: '/projects/kde-liquid-glass/desktop.webp',
        alt: 'A KDE Plasma desktop with translucent, blurred panels and windows over a seaside wallpaper',
        frame: 'window',
      },
      features: [
        {
          title: 'One installer',
          text: 'Dry-run first, then --full-setup builds the components, writes KDE settings, sets the panel layout and reloads Plasma.',
        },
        {
          title: 'Works across distros',
          text: 'Arch, Debian and Ubuntu, Fedora, openSUSE and NixOS, plus immutable systems like Bazzite and SteamOS.',
        },
        { title: 'Backs up first', text: 'kdeglobals, kwinrc and the other configs are copied aside before anything is written.' },
        {
          title: 'Fails gracefully',
          text: "Each component builds on its own. If one fails, the rest still install and the settings fall back to what's there.",
        },
        { title: 'Glass everywhere', text: 'Deep blur, transparent panels, borderless windows and rounded corners.' },
        { title: 'Discord too', text: 'A modified Midnight theme for Vesktop, with the blur showing through.' },
      ],
      specs: [
        { value: 6, label: 'components', note: 'Darkly, BreezeEnhanced, WhiteSur, Layan, Better Blur DX and KDE Rounded Corners.' },
        { value: 6, label: 'distro families', note: 'Detected from /etc/os-release, derivatives included.' },
        { value: 4, label: 'CI containers', note: 'Arch, Debian sid, Fedora and openSUSE Tumbleweed run a full build.' },
        { value: 'Wayland', label: 'or X11', note: "Effects are built for whichever KWin you're running." },
      ],
      install: [
        {
          label: 'Clone with submodules',
          code: 'git clone --recurse-submodules https://github.com/david-x3d/kde-plasma-liquid-glass-theme.git\ncd kde-plasma-liquid-glass-theme',
        },
        { label: 'Preview, then install', code: 'scripts/install.sh --dry-run\nscripts/install.sh --full-setup' },
      ],
      requirements: [
        ['Desktop', 'KDE Plasma 6'],
        ['Blur', 'Better Blur DX supports Plasma 6.5 and 6.6'],
      ],
      note: 'Run it as your normal user, not with sudo. It asks for sudo itself, only for packages and system paths.',
      license: 'MIT',
    },
  },
  {
    name: 'plasma-clawd-usage',
    description: 'A KDE Plasma 6 widget that shows your Claude plan usage, with Clawd the crab living in it.',
    github: 'https://github.com/david-x3d/plasma-clawd-usage',
    platforms: ['Linux'],
    tech: ['QML', 'JavaScript', 'Plasma 6'],
    visual: 'panel',
    slug: 'plasma-clawd-usage',
    world: ['#f2cf9a', '#2a1a05', '#8f4400', '#f2c98c'],
    page: {
      tagline: 'Your Claude limits in the Plasma panel.',
      intro:
        'A KDE Plasma 6 widget with the same numbers as /usage in Claude Code, refreshed every minute, and Clawd the pixel crab living in it. Plain QML with no dependencies.',
      features: [
        {
          title: 'Live sessions',
          text: 'How many Claude Code sessions are running, working or waiting for you. Clawd waves when one needs you.',
          screen: '/projects/plasma-clawd-usage/tour.gif',
          frame: 'plain',
        },
        {
          title: 'Clawd sleeps',
          text: 'With no Claude Code running, he burrows into the sand and naps.',
          screen: '/projects/plasma-clawd-usage/sleep.gif',
          frame: 'plain',
        },
        {
          title: 'Click him',
          text: 'A random Claude Code animation and a heart.',
          screen: '/projects/plasma-clawd-usage/clicks.gif',
          frame: 'plain',
        },
        {
          title: 'Hearts are health',
          text: "The hearts are the session limit that's left, and they change how he moves.",
          screen: '/projects/plasma-clawd-usage/hearts.gif',
          frame: 'plain',
        },
        {
          title: 'A real sky',
          text: "Time of day, the moon's phase and live weather, for your location or any city you pick.",
          screen: '/projects/plasma-clawd-usage/weather.gif',
          frame: 'plain',
        },
        {
          title: 'Resets and limits',
          text: 'Confetti when the 5-hour window resets. At 100% he lies belly-up.',
          screen: '/projects/plasma-clawd-usage/reset.gif',
          frame: 'plain',
        },
      ],
      specs: [
        { value: 60, suffix: ' s', label: 'refresh', note: 'Limits come from claude -p "/usage", which spends no tokens.' },
        { value: 16, label: 'languages', note: 'It follows your system language by default.' },
        { value: 0, label: 'dependencies', note: 'Plain QML that ships with Plasma 6.' },
        { value: 'Panel', label: 'or desktop', note: 'A full window on the desktop, a coloured percentage in a panel.' },
      ],
      install: [
        {
          label: 'Install',
          code: 'git clone https://github.com/david-x3d/plasma-clawd-usage.git\ncd plasma-clawd-usage\nkpackagetool6 -t Plasma/Applet -i package',
        },
        { label: 'Update after a git pull', code: 'kpackagetool6 -t Plasma/Applet -u package' },
      ],
      requirements: [
        ['Desktop', 'KDE Plasma 6'],
        ['Needs', 'Claude Code, installed and logged in'],
      ],
      note: 'A port of clawd-usage-winwidget by Venger Sergey: layout, pixel art and sky are taken one to one. Not affiliated with Anthropic.',
      license: 'MIT',
    },
  },
  {
    name: 'plasma-codex-usage',
    description:
      'A compact KDE Plasma 6 widget for Codex quota: one or multiple accounts, local logins or CLIProxyAPI hubs.',
    github: 'https://github.com/david-x3d/plasma-codex-usage',
    platforms: ['Linux'],
    tech: ['Python', 'QML', 'Plasma 6'],
    visual: 'codexPanel',
    slug: 'plasma-codex-usage',
    world: ['#eeeeee', '#131313', '#131313', '#eeeeee'],
    page: {
      tagline: 'Your Codex limits, right on your Plasma desktop.',
      intro:
        'A compact KDE Plasma 6 widget that tracks 5-hour and weekly Codex quotas across one or multiple accounts. Supports local Codex CLI logins with isolated credential directories as well as remote CLIProxyAPI hubs.',
      features: [
        {
          title: 'Guided first run',
          text: 'Pick single or multi-account mode right from the setup assistant without editing config files by hand.',
          screen: '/projects/plasma-codex-usage/first-run.webp',
          frame: 'plain',
        },
        {
          title: 'Isolated multi-account logins',
          text: 'Extra accounts get their own credential directories so ~/.codex/auth.json is never overwritten.',
          screen: '/projects/plasma-codex-usage/settings-accounts.webp',
          frame: 'plain',
        },
        {
          title: 'Local CLI or remote hubs',
          text: 'Connect directly to local Codex logins or pull shared usage from a CLIProxyAPI hub.',
          screen: '/projects/plasma-codex-usage/settings-hub.webp',
          frame: 'plain',
        },
      ],
      specs: [
        { value: 60, suffix: ' s', label: 'refresh', note: 'Auto-updates 5-hour limits, weekly quotas and reset countdowns.' },
        { value: 2, label: 'languages', note: 'English and German localization.' },
        { value: 0, label: 'tokens spent', note: 'Reads quota state directly without making model requests.' },
        { value: 'Multi', label: 'account support', note: 'Isolated auth dirs for local logins, plus CLIProxyAPI hubs.' },
      ],
      install: [
        {
          label: 'Clone and install',
          code: 'git clone https://github.com/david-x3d/plasma-codex-usage.git\ncd plasma-codex-usage\n./install.sh',
        },
      ],
      requirements: [
        ['Desktop', 'KDE Plasma 6'],
        ['Runtime', 'Python 3.10+ and PySide6 6.6+'],
        ['Auth', 'Codex CLI for local logins, or a CLIProxyAPI hub'],
      ],
      note: 'Zero model requests, analytics or tracking. Not affiliated with OpenAI.',
      license: 'MIT',
    },
  },
  {
    name: 'claude-smooth',
    description: 'Soft, springy animations for claude.ai without changing how it looks. Firefox and Chromium.',
    github: 'https://github.com/david-x3d/claude-smooth',
    platforms: ['Browser'],
    tech: ['JavaScript', 'WebExtension'],
    visual: 'spring',
    slug: 'claude-smooth',
    world: ['#ffd6b5', '#2c1304', '#ad4517', '#ffbf95'],
    page: {
      tagline: 'claude.ai, with springs.',
      intro:
        'A browser extension that adds soft, springy motion to claude.ai without changing how it looks. Replies fade in word by word, menus grow out of their buttons, the sidebar glides. Colours, fonts and layout stay as they are.',
      preview: {
        src: '/projects/claude-smooth/demo.svg',
        alt: 'A message lifts off, the reply fades in line by line, the sidebar slides out and back in',
        frame: 'browser',
      },
      features: [
        { title: 'Replies', text: 'Words fade in one after another and come into focus, instead of arriving in chunks.' },
        { title: 'Messages', text: "Your message lifts off the input box and Claude's reply rises in." },
        { title: 'Menus and dialogs', text: 'They grow out of their button, items cascade in, and they shrink back when closing.' },
        { title: 'Sidebar', text: 'Slides out with the chat following at the same pace, instead of snapping shut.' },
        { title: 'Real springs', text: "Damped springs like SwiftUI's, computed once and stored as CSS linear() curves." },
        {
          title: 'Text stays text',
          text: 'The word fade uses the CSS Custom Highlight API, so copying and selecting work as always.',
        },
      ],
      specs: [
        { value: 10, label: 'switches', note: 'Every effect can be turned off on its own.' },
        { value: 1, label: 'permission', note: 'Only storage, for your settings. No network requests.' },
        { value: '0.5–1.8×', label: 'tempo', note: 'From fast to gentle.' },
        { value: 'Firefox', label: 'and Chromium', note: 'Signed by Mozilla. A Linux script sets up Chrome, Brave, Edge and friends.' },
      ],
      install: [
        {
          label: 'Chromium browsers on Linux',
          code: 'curl -fsSLO https://raw.githubusercontent.com/david-x3d/claude-smooth/main/install/chromium-linux.sh\nsudo bash chromium-linux.sh',
        },
      ],
      requirements: [
        ['Firefox', '142 or newer'],
        ['Chromium', '117 or newer'],
      ],
      note: "With your system's reduce-motion setting on, claude.ai stays untouched. Not affiliated with Anthropic.",
      license: 'MIT',
    },
  },
  {
    name: 'chatgpt-smooth',
    description: 'Soft, springy animations for ChatGPT without changing how it looks. Firefox and Chromium.',
    github: 'https://github.com/david-x3d/chatgpt-smooth',
    platforms: ['Browser'],
    tech: ['JavaScript', 'WebExtension'],
    visual: 'chatSpring',
    slug: 'chatgpt-smooth',
    world: ['#bde7da', '#04211a', '#07694e', '#8fe0c8'],
    page: {
      tagline: 'chatgpt.com, with springs.',
      intro:
        'A browser extension that layers soft, spring-physics motion onto ChatGPT without touching its colours, fonts or layout. Streaming replies fade in word by word, menus spring out of their trigger buttons, and micro-interactions feel tactile.',
      preview: {
        src: '/projects/chatgpt-smooth/demo.svg',
        alt: 'ChatGPT messages lift in on springs, replies fade in word by word and menus cascade open',
        frame: 'browser',
        url: 'chatgpt.com',
      },
      features: [
        { title: 'Word-by-word streaming', text: 'Replies fade in and focus word by word with smooth line gliding instead of popping in chunks.' },
        { title: 'Springy messages', text: 'Your prompt lifts smoothly off the composer and responses settle into place on damped springs.' },
        { title: 'Cascading menus', text: 'Menus and dialogs grow out of their trigger button with items cascading in.' },
        { title: 'Micro-interactions', text: 'Subtle button press give, copy-to-checkmark icon morphing, cursor glow and click pulses.' },
        { title: 'Toggle every effect', text: 'Turn individual animations on or off and dial the tempo to match your taste.' },
        { title: 'Respects reduce motion', text: 'When your system prefers reduced motion, chatgpt.com stays completely untouched.' },
      ],
      specs: [
        { value: 0, label: 'visual changes', note: 'Colours, typography and layout stay exactly as ChatGPT ships them.' },
        { value: 1, label: 'permission', note: 'Only storage for your settings. Zero network requests.' },
        { value: 'Springs', label: 'physics motion', note: 'Damped spring curves with adjustable speed.' },
        { value: 'Firefox', label: 'and Chromium', note: 'Signed .xpi for Firefox 142+ and package for Chromium 117+.' },
      ],
      requirements: [
        ['Firefox', '142 or newer (Floorp, Zen, LibreWolf)'],
        ['Chromium', '117 or newer (Chrome, Edge, Brave, Vivaldi)'],
      ],
      note: "With your system's reduce-motion setting on, chatgpt.com stays untouched. Not affiliated with OpenAI.",
      license: 'MIT',
    },
  },
]
