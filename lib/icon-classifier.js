/**
 * Single source of truth for classifying icons from any pack into unified usage scenarios.
 * Ordered from most specific domain to most general so compound names like
 * `file-arrow-down` -> `files`, `user-plus` -> `users`, `mail-check` -> `communication`.
 */
export const SCENARIO_RULES = [
  [
    "files",
    [
      "file", "files", "document", "doc", "page", "paper", "note", "notes",
      "notebook", "book", "books", "library", "journal", "diary", "article",
      "news", "newspaper", "magazine", "folder", "directory", "archive", "zip",
      "pdf", "csv", "xls", "ppt", "txt", "markdown", "sheet", "spreadsheet",
      "contract", "certificate", "license", "diploma", "resume", "draft",
      "template", "binder", "cabinet", "sticky", "paperclip", "attachment",
      "bookmark",
    ],
  ],
  [
    "commerce",
    [
      "shop", "shopping", "cart", "basket", "bag", "store", "storefront",
      "market", "mall", "credit", "debit", "wallet", "purse", "money", "cash",
      "coin", "coins", "banknote", "bill", "dollar", "euro", "pound", "yen",
      "yuan", "rupee", "bitcoin", "crypto", "currency", "exchange", "bank",
      "vault", "piggy", "savings", "percent", "percentage", "discount",
      "coupon", "voucher", "ticket", "price", "sale", "offer", "deal", "gift",
      "present", "reward", "package", "parcel", "delivery", "shipping",
      "truck", "receipt", "invoice", "briefcase", "suitcase", "warehouse",
      "handshake", "tax",
    ],
  ],
  [
    "development",
    [
      "code", "terminal", "console", "command", "cmd", "shell", "cli", "git",
      "branch", "commit", "repo", "bug", "debug", "api", "sdk", "json", "xml",
      "html", "css", "sql", "database", "server", "rack", "cloud", "docker",
      "container", "cube", "module", "plugin", "puzzle", "component",
      "webhook", "regex", "braces", "brackets", "binary", "algorithm",
      "function", "variable", "lambda", "chart", "graph", "analytics",
      "metric", "stat", "stats", "trend", "trending", "activity", "pulse",
      "gauge", "dashboard", "workflow", "node", "network", "sitemap", "schema",
      "bot", "robot", "brain", "cpu", "chip", "microchip", "circuit",
      "storage", "hdd", "ssd",
    ],
  ],
  [
    "media",
    [
      "play", "pause", "skip", "rewind", "volume", "sound", "audio", "speaker",
      "mute", "mic", "microphone", "headphone", "headphones", "earphone",
      "music", "song", "album", "disc", "vinyl", "radio", "podcast",
      "waveform", "equalizer", "camera", "photo", "image", "picture",
      "gallery", "video", "movie", "film", "clapperboard", "tv", "television",
      "cast", "airplay", "record", "stream", "broadcast", "subtitle",
      "caption", "aperture", "panorama", "collage", "playlist", "shuffle",
      "repeat", "guitar", "piano", "drum",
    ],
  ],
  [
    "communication",
    [
      "mail", "email", "envelope", "inbox", "send", "paper-plane", "message",
      "chat", "comment", "bubble", "discuss", "forum", "phone", "call", "dial",
      "voicemail", "bell", "notification", "megaphone", "horn", "announce",
      "at", "mention", "rss", "feed", "signal", "antenna", "satellite",
      "translate", "language", "speech", "voice", "reply", "thumbs", "heart",
      "love", "star", "emoji", "smile", "laugh", "emotion", "sticker",
    ],
  ],
  [
    "users",
    [
      "user", "users", "person", "people", "human", "man", "woman", "boy",
      "girl", "child", "baby", "family", "group", "team", "crowd", "community",
      "member", "account", "profile", "avatar", "contact", "contacts",
      "address", "id-card", "passport", "face", "doctor", "nurse", "student",
      "teacher", "graduation", "friend", "friends", "partner", "couple",
      "gender", "male", "female", "admin",
    ],
  ],
  [
    "status",
    [
      "info", "alert", "warning", "caution", "danger", "error", "fail",
      "failed", "success", "verified", "verify", "help", "question", "loader",
      "loading", "spinner", "progress", "shield", "security", "safe",
      "protect", "lock", "unlock", "locked", "unlocked", "ban", "block",
      "blocked", "forbid", "prohibit", "badge", "award", "medal", "trophy",
      "crown", "flame", "fire", "zap", "bolt", "lightning", "sparkle",
      "sparkles", "spark", "incognito", "visibility", "eye",
    ],
  ],
  [
    "system",
    [
      "setting", "settings", "gear", "cog", "config", "preference", "sliders",
      "adjust", "sun", "moon", "dark", "light", "theme", "contrast", "monitor",
      "desktop", "computer", "pc", "mac", "laptop", "tablet", "ipad",
      "smartphone", "mobile", "watch", "smartwatch", "keyboard", "mouse",
      "trackpad", "gamepad", "joystick", "controller", "usb", "hdmi", "cable",
      "plug", "socket", "power", "battery", "charge", "charging", "wifi",
      "wlan", "bluetooth", "nfc", "hotspot", "ethernet", "router", "modem",
      "sim", "printer", "scanner", "webcam", "projector", "clock", "time",
      "timer", "stopwatch", "alarm", "calendar", "date", "schedule",
      "hourglass", "history", "accessibility", "fingerprint", "key",
      "password", "login", "logout", "shutdown", "restart", "sleep",
    ],
  ],
  [
    "layout",
    [
      "layout", "grid", "column", "columns", "row", "rows", "sidebar", "panel",
      "drawer", "menu", "hamburger", "topbar", "navbar", "footer", "header",
      "window", "browser", "tab", "tabs", "modal", "dialog", "popover",
      "tooltip", "card", "tile", "kanban", "board", "split", "dock",
      "maximize", "minimize", "expand", "collapse", "fullscreen", "resize",
      "layers", "layer", "stack", "section", "divider", "separator", "border",
      "more", "ellipsis", "dots", "kebab", "grip", "toggle", "switch",
      "checkbox", "input", "form", "button", "pill", "tag", "table", "square",
    ],
  ],
  [
    "actions",
    [
      "search", "find", "zoom", "plus", "minus", "add", "remove", "delete",
      "trash", "bin", "erase", "eraser", "edit", "pencil", "pen", "write",
      "copy", "paste", "clipboard", "cut", "scissors", "crop", "download",
      "upload", "import", "export", "share", "refresh", "reload", "sync",
      "rotate", "flip", "filter", "funnel", "sort", "save", "floppy", "print",
      "scan", "qr", "barcode", "check", "tick", "cross", "close", "cancel",
      "clear", "reset", "undo", "redo", "pin", "unpin", "link", "unlink",
      "chain", "attach", "select", "cursor", "pointer", "click", "tap", "hand",
      "grab", "wrench", "hammer", "tool", "tools", "wand", "brush", "paint",
      "palette", "pipette", "eyedropper", "stamp", "text", "font", "bold",
      "italic", "underline", "strikethrough", "align", "indent", "list",
      "quote", "heading", "paragraph", "highlight", "marker", "ruler",
      "replace", "merge", "combine", "duplicate", "clone",
    ],
  ],
  [
    "navigation",
    [
      "arrow", "arrows", "chevron", "chevrons", "caret", "corner", "compass",
      "map", "navigation", "route", "direction", "signpost", "waypoint",
      "locate", "gps", "radar", "home", "house", "external", "move", "drag",
      "forward", "backward", "prev", "next", "return", "back", "up", "down",
      "left", "right", "north", "south", "east", "west", "anchor", "flag",
      "milestone", "globe", "earth", "world", "plane", "flight", "car", "bus",
      "train", "ship", "bike", "road", "traffic", "parking", "subway", "taxi",
      "rocket",
    ],
  ],
];

/**
 * @param {string} pack
 * @param {string} name
 * @returns {string}
 */
export function classifyIconScenario(pack, name) {
  if (pack === "simple-icons") return "brands";

  const lower = name.toLowerCase();
  const tokens = lower.split("-");

  for (const [scenario, keywords] of SCENARIO_RULES) {
    for (const kw of keywords) {
      if (kw.includes("-")) {
        if (lower.includes(kw)) return scenario;
      } else if (tokens.includes(kw)) {
        return scenario;
      }
    }
  }

  return "other";
}
