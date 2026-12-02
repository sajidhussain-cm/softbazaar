// ── Guides ───────────────────────────────────────────────────────────────
// Long-form buying-advice articles for /guides. Every pick is a real
// catalog title (a test enforces it), and every claim in the notes is
// drawn from the title's own catalog facts — its licence, developer and
// listed features. No benchmarks, no invented test results: these are
// honest orientation pieces, written for this store.
export const GUIDES = [
  {
    date: "2026-12-02",
    slug: "best-free-video-editors-windows",
    kicker: "Guide · Video Editing",
    title: "The 7 best free video editors for Windows",
    description:
      "Seven genuinely free video editors for Windows — from a Hollywood-grade colour suite to a trimmer that finishes in seconds — and which one fits the way you actually edit.",
    intro: [
      "Free video editing used to mean watermarks, locked export buttons and timelines that fell over at 1080p. That era is over. The editors below include the colour tools used on professional film work, two of the best open-source timelines anywhere, and a trimmer that cuts video without re-encoding it at all — every one of them free in a way that is stated plainly on its page.",
      "They are not interchangeable, though. The right pick depends on what you make: long, careful projects; fast social clips; or quick trims where a full editor is overkill. Here is how the seven divide up.",
    ],
    picks: [
      {
      slug: "davinci-resolve",
        note: "The heavyweight. Blackmagic Design gives away editing, colour grading, Fusion effects and Fairlight audio pages in one application, and the free version exports up to 4K at 60fps. Its colour tools are the ones professionals reach for, which also means the learning curve is the steepest on this list. If you edit seriously — or intend to — start here and grow into it.",
      },
      {
      slug: "shotcut",
        note: "The open-source all-rounder. Shotcut edits natively on the timeline with no import step, handles a wide spread of formats, and adds filters, transitions and scopes without hiding anything behind a paywall. It stays out of your way in a manner the bigger suites do not, and it is the easiest recommendation for a capable editor with no account, no watermark and no catch.",
      },
      {
      slug: "kdenlive",
        note: "KDE's serious editor, built for multi-track projects. Proxy clips keep big footage smooth on modest machines, effects are keyframeable, the audio mixing tools are proper, and there is even automatic subtitle generation. Choose Kdenlive when your projects have many tracks and you want an open-source tool that treats you like an editor, not a beginner.",
      },
      {
      slug: "capcut-desktop",
        note: "The social-video favourite, on the desktop. Automatic captions, background removal, a huge library of templates, effects and music, and exports tuned for TikTok and Reels. CapCut is a free version of a commercial product rather than open source, and some extras live behind that line — but for fast, vertical, captioned video, nothing else here is as quick.",
      },
      {
      slug: "openshot-video-editor",
        note: "The friendly first editor. OpenShot's drag-and-drop timeline, animated titles and unlimited tracks make it the gentlest way in for beginners and classrooms. It will not match DaVinci or Kdenlive for depth, and it does not try to — it gets a new editor from raw clips to a finished video with the least friction on this list.",
      },
      {
      slug: "losslesscut",
        note: "Not a full editor — something more useful, more often. LosslessCut trims and merges video without re-encoding, so exports finish in seconds and the quality is bit-for-bit the original. For cutting the dead air out of recordings, splitting long captures or pulling stills and audio, it does in seconds what a timeline editor does in minutes.",
      },
      {
      slug: "olive-video-editor",
        note: "The experiment worth watching. Olive builds its effects as node-based compositing — the workflow professional compositors use — inside a free, open-source, multi-track editor with OpenColorIO colour management. It is younger than the others here, so treat it as a promising tool to learn on rather than the one to bet a deadline on.",
      },
    ],
    outro: [
      "One honest note on the word free: DaVinci Resolve and CapCut are free versions of commercial products, with paid tiers above them; Shotcut, Kdenlive, OpenShot, LosslessCut and Olive are open source, free all the way down. Every page on this store labels which is which, and every download comes from the developer's own servers.",
    ],
  },
  {
    date: "2026-12-02",
    slug: "best-free-pdf-tools-windows",
    kicker: "Guide · PDF Tools",
    title: "The best free PDF tools for Windows",
    description:
      "Read, merge, split, edit and sign PDFs without paying a cent: the best free PDF tools for Windows, from a two-megabyte reader to a complete self-hosted toolbox.",
    intro: [
      "PDF work splits into four jobs: reading, combining and splitting, editing what is on the page, and converting to and from other formats. No single free tool is best at all four — so this list is organised by the job, and most people will end up with two of these installed: a fast reader, and one proper toolbox.",
      "Everything here works on your own machine, and where a tool is a free version with limits, the limit is stated rather than discovered later.",
    ],
    picks: [
      {
      slug: "sumatrapdf",
        note: "The reader. SumatraPDF is tiny, opens files instantly, and also handles ePub, Mobi, DjVu and comic archives. It does not edit, and it does not try to — it is the fastest way from double-click to reading, with no ads and no sign-up. Install this first; it may be the only PDF tool you open daily.",
      },
      {
      slug: "pdfgear",
        note: "The free editor that edits. PDFgear lets you change PDF text and images, convert to and from Word, Excel and images, merge, split, compress and run OCR — and it is listed as completely free, including an AI chat that summarises documents. If you need to fix a sentence inside a PDF without a subscription, start here.",
      },
      {
      slug: "pdf24-creator",
        note: "The Windows toolbox. PDF24 Creator installs a virtual printer, so any application that can print can make a proper PDF; around that it wraps merging, splitting, compressing, converting, passwords and signatures. It is completely free with no watermarks, and it feels like a part of Windows rather than a website in a window.",
      },
      {
      slug: "stirling-pdf",
        note: "The private powerhouse. Stirling PDF packs dozens of tools — merge, split, convert, sign, redact, OCR — into an app that runs locally or self-hosted with Docker, so documents never leave your machine. It asks a little more of you at install time and gives back the strongest privacy story on this list.",
      },
      {
      slug: "pdfsam-basic",
        note: "The surgical splitter. PDFsam Basic does one family of jobs extremely well: merge PDFs, split by pages, bookmarks or file size, extract and rotate pages. It works fully offline, puts no watermarks on anything and sets no page limits — the honest open-source answer when a document needs rearranging, not editing.",
      },
      {
      slug: "sejda-pdf-desktop",
        note: "The friendly all-rounder for occasional jobs. Sejda edits PDF text, adds images, merges, compresses, converts, fills forms and signs, processing files locally on your PC. The free tier covers a few tasks a day, which is exactly right for someone who touches PDFs twice a month and wants it pleasant when they do.",
      },
      {
      slug: "foxit-pdf-reader",
        note: "The polished reader-plus. Foxit's free reader is fast, tabbed, and goes beyond reading: annotation and commenting, form filling, signatures and read-aloud accessibility support. Choose it over Sumatra when your reading involves reviewing and marking up documents rather than simply opening them.",
      },
    ],
    outro: [
      "A sensible free setup: SumatraPDF for everyday reading, PDFsam Basic for rearranging, and one of PDFgear, PDF24 or Stirling for everything else. All three together cost nothing, cover every job in this guide, and download from their developers — not from a bundle installer.",
    ],
  },
  {
    date: "2026-12-02",
    slug: "best-free-antivirus-windows-2026",
    kicker: "Guide · Security & Antivirus",
    title: "Best free antivirus for Windows in 2026",
    description:
      "Free antivirus that actually protects: real-time shields from Avast, AVG and Bitdefender, plus the specialist cleaners to keep beside them — and how the free versions differ.",
    intro: [
      "Free antivirus comes in two different species, and confusing them is how machines end up unprotected. Real-time antivirus watches everything as it happens and blocks malware before it runs. On-demand scanners only look when you ask them to — excellent at cleaning a machine that is already misbehaving, but they are not a shield. A sound free setup is one of the first kind, with one of the second kept for bad days.",
      "These are the free versions of well-known products, labelled as such. None of them is a trial in disguise on this store: if a free tier has limits, its page says so.",
    ],
    picks: [
      {
      slug: "avast-free-antivirus",
        note: "A full real-time shield, and the broadest free feature set here: continuous antivirus protection, Wi-Fi network security scanning, and blocking for phishing and malicious sites, with automatic definition updates. If you install one free antivirus and forget about it, this is the straightforward choice.",
      },
      {
      slug: "bitdefender-antivirus-free",
        note: "The quiet one. Bitdefender's free edition concentrates on automatic scanning and removal, anti-phishing and advanced threat detection, and is built to run lightly in the background. Pick it when you want protection that stays out of sight and out of the way.",
      },
      {
      slug: "avg-antivirus-free",
        note: "The other established shield: real-time virus and malware protection, checking of links and attachments, ransomware protection features and automatic security updates. Avast and AVG are cousins under the same parent company these days; either gives a Windows machine a proper, always-on free defence.",
      },
      {
      slug: "malwarebytes-free",
        note: "The cleaner — and deliberately not a shield. The free Malwarebytes scans on demand, removes adware and potentially unwanted programs, and uses behavioural analysis to catch what signature scanners miss. Keep it beside your real-time antivirus for the day a browser starts opening tabs by itself.",
      },
      {
      slug: "adwcleaner",
        note: "The specialist for the most common nuisance: adware, unwanted toolbars and browser hijackers. AdwCleaner needs no installation, scans fast and targets exactly that family of junk. When a browser's homepage changes itself, this is the first tool to run.",
      },
      {
      slug: "clamwin",
        note: "The open-source option. ClamWin offers scheduled scanning, automatic definition updates, quarantine and an Outlook add-in for email scanning. It is a scanner rather than a real-time shield, and it is the choice for people who prefer their security tools open and inspectable.",
      },
    ],
    outro: [
      "However you combine them, install exactly one real-time antivirus — two shields fight each other and slow the machine. And keep the downloads honest: every title here comes from its developer's own servers, because an antivirus installer from anywhere else defeats the entire point.",
    ],
  },
];

export function guideBySlug(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
