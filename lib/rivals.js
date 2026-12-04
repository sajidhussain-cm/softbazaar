// ── Hand-mapped rivals ───────────────────────────────────────────────────
// Genuine head-to-head alternatives, mapped by hand: the titles a visitor
// choosing one of these is actually weighing against it. Every slug here
// exists in the catalog (a test enforces it). The Alternatives shelf on a
// detail page leads with these, then fills with the rest of the category.
export const RIVALS = {
  "vlc-media-player": ["kodi", "mpv", "smplayer"],
  "kodi": ["vlc-media-player", "plex", "mpv"],
  "google-chrome": ["mozilla-firefox", "brave-browser", "microsoft-edge"],
  "mozilla-firefox": ["google-chrome", "librewolf", "brave-browser"],
  "libreoffice": ["microsoft-365", "onlyoffice", "apache-openoffice", "wps-office"],
  "microsoft-365": ["libreoffice", "onlyoffice", "wps-office"],
  "microsoft-excel": ["libreoffice", "onlyoffice", "wps-office"],
  "microsoft-word": ["libreoffice", "onlyoffice", "wps-office"],
  "microsoft-powerpoint": ["libreoffice", "onlyoffice", "wps-office"],
  "microsoft-outlook": ["mozilla-thunderbird", "em-client"],
  "gimp": ["adobe-photoshop", "krita", "paint-net"],
  "adobe-photoshop": ["gimp", "krita", "adobe-lightroom"],
  "inkscape": ["adobe-illustrator", "scribus"],
  "adobe-illustrator": ["inkscape", "coreldraw-graphics-suite"],
  "visual-studio-code": ["vscodium", "eclipse-ide", "intellij-idea-community"],
  "7-zip": ["winrar", "peazip"],
  "winrar": ["7-zip", "peazip"],
  "qbittorrent": ["transmission", "deluge"],
  "internet-download-manager": ["free-download-manager", "jdownloader-2", "xtreme-download-manager"],
  "obs-studio": ["streamlabs-desktop", "camtasia", "sharex"],
  "audacity": ["tenacity", "ocenaudio"],
  "shotcut": ["kdenlive", "openshot-video-editor", "davinci-resolve"],
  "davinci-resolve": ["adobe-premiere-pro", "shotcut", "kdenlive"],
  "adobe-premiere-pro": ["davinci-resolve", "wondershare-filmora", "camtasia"],
  "adobe-acrobat-reader": ["sumatrapdf", "foxit-pdf-reader", "pdf-xchange-editor"],
  "sumatrapdf": ["adobe-acrobat-reader", "okular", "evince"],
  "avast-free-antivirus": ["avg-antivirus-free", "bitdefender-antivirus-free", "malwarebytes-free"],
  "avg-antivirus-free": ["avast-free-antivirus", "bitdefender-antivirus-free"],
  "keepass": ["keepassxc", "bitwarden", "proton-pass"],
  "bitwarden": ["keepassxc", "keepass", "proton-pass"],
  "filezilla-client": ["winscp"],
  "winscp": ["filezilla-client"],
  "notepad-plus-plus": ["visual-studio-code", "vscodium"],
  "spotify": ["musicbee", "foobar2000", "aimp"],
  "discord": ["element", "microsoft-teams", "telegram-desktop"],
  "steam": ["gog-galaxy", "epic-games-launcher", "playnite"],
  "ccleaner-free": ["bleachbit", "treesize-free"],
};

export function rivalsFor(slug) {
  return RIVALS[slug] || [];
}
