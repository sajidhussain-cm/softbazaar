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
