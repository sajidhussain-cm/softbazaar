// ── Comparisons ──────────────────────────────────────────────────────────
// Head-to-head pages at /compare/<a>-vs-<b>. The side-by-side facts
// (licence, developer, platforms, features) render live from the
// catalog; the intro and verdict are original writing grounded in
// those same facts. Both titles in every pair are real catalog entries
// — a test enforces it.
export const COMPARISONS = [
  {
    date: "2026-12-02",
    a: "google-chrome",
    b: "mozilla-firefox",
    intro:
      "The two browsers most Windows machines will ever run: Google's, which the modern web is built and tested against, and Mozilla's, the independent alternative that has spent two decades arguing the browser should answer to its user. Both are free, both are fast — they differ in what they optimise for.",
    verdict: [
      "Choose Chrome if compatibility is king: every site works, the extension library is the largest, and sync across devices through a Google account is seamless. It is the browser the web is tested in, and it shows.",
      "Choose Firefox if you would rather the browser worked for you than around you: Enhanced Tracking Protection blocks trackers by default, the extension library is still large, and no advertising company owns it. On a modern machine the speed difference is not the deciding factor it once was — your priorities are.",
    ],
  },
  {
    date: "2026-12-02",
    a: "vlc-media-player",
    b: "kodi",
    intro:
      "Both play almost anything, both are open source and free — and they are built for opposite ends of the room. VLC is a player: open a file, it plays. Kodi is a home-theatre centre: it organises a whole media library and presents it beautifully on a television.",
    verdict: [
      "Choose VLC for files, discs, streams and odd formats on a PC you sit at. It asks nothing, organises nothing, and simply plays — including formats that make other players give up.",
      "Choose Kodi when the PC is attached to a TV and your media is a library rather than a folder: artwork, metadata, a remote-friendly interface and an official add-on repository turn a hard drive of files into something that feels like a streaming service you own.",
    ],
  },
  {
    date: "2026-12-04",
    a: "adobe-photoshop",
    b: "gimp",
    intro:
      "The professional standard against the free software that has chased it for twenty-five years. Photoshop is the subscription editor the industry is trained on, rented from Adobe and always current. GIMP is the open-source editor that costs nothing, belongs to nobody, and covers far more of the same ground than its price — zero — suggests.",
    verdict: [
      "Choose Photoshop if your living depends on images: client files arrive as PSDs, printers and agencies expect Adobe workflows, and its AI tools (Generative Fill, neural filters) genuinely save billable hours. The subscription is a business cost, and for professionals it usually earns its keep.",
      "Choose GIMP if you edit photos and graphics seriously but not for paying clients: layers, masks, curves, RAW workflows via darktable, and a huge plugin ecosystem handle the overwhelming majority of real editing jobs. It asks for patience with a different interface — and no money, ever.",
    ],
  },
  {
    date: "2026-12-04",
    a: "adobe-premiere-pro",
    b: "davinci-resolve",
    intro:
      "Two timelines, two philosophies. Premiere Pro is Adobe's subscription editor, woven into the Creative Cloud ecosystem that studios and YouTubers grew up on. DaVinci Resolve gives away an astonishingly complete editor — with Hollywood's most respected colour tools — free, and sells the Studio upgrade once, not monthly.",
    verdict: [
      "Choose Premiere Pro if your work lives inside Adobe's world: After Effects round-tripping, shared team libraries, and the largest ocean of tutorials, presets and plugins. If editing is your job and your clients' projects open in Premiere, the subscription removes friction you would otherwise feel weekly.",
      "Choose DaVinci Resolve if you want to own your tools: the free version alone covers editing, colour, effects and audio well enough for most creators, its colour grading is the industry benchmark, and the one-time Studio upgrade is the best value in professional video. The learning curve is real — so is never paying rent on your editor.",
    ],
  },
  {
    date: "2026-12-04",
    a: "winrar",
    b: "7-zip",
    intro:
      "The archiver everyone knows against the archiver everyone should. WinRAR is the shareware veteran: a 40-day trial that famously never quite ends, a one-time licence, and the only way to create RAR archives. 7-Zip is open source, completely free, and its own 7z format often compresses better than either ZIP or RAR.",
    verdict: [
      "Choose WinRAR if you specifically need to create RAR archives, or your workplace standardised on it years ago: it is polished, dependable, and the one-time licence is honestly priced. Opening archives, though, it does nothing the free rival cannot.",
      "Choose 7-Zip for everything else — which is most things: it opens RAR, ZIP and dozens more formats, creates highly compressed 7z archives, integrates with the Windows right-click menu, and costs nothing for home and business alike. For the simple job of archiving files, free wins this one cleanly.",
    ],
  },
  {
    date: "2026-12-02",
    a: "libreoffice",
    b: "microsoft-365",
    intro:
      "The classic office question: the complete free suite, or the genuine Microsoft one by subscription? LibreOffice gives you Writer, Calc and Impress with no account and no fee, and opens Microsoft's formats. Microsoft 365 is Word, Excel and PowerPoint themselves, always current, with 1 TB of OneDrive storage — rented, not owned.",
    verdict: [
      "Choose LibreOffice if your documents are yours and your budget is zero: it opens and edits Word, Excel and PowerPoint files, exports to PDF, and never asks for an account or a subscription. For most home and small-office work, it is genuinely enough.",
      "Choose Microsoft 365 if your work lives in Microsoft formats shared with people who use the real applications, or if the included OneDrive storage and always-latest apps are worth a subscription to you. Microsoft offers a one-month free trial, so the honest way to decide is to try it against your own files.",
    ],
  },
];

export function comparisonSlug(c) {
  return `${c.a}-vs-${c.b}`;
}

export function comparisonBySlug(slug) {
  return COMPARISONS.find((c) => comparisonSlug(c) === slug) || null;
}
