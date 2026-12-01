// ───────────────────────────────────────────────────────────────
//  ADD PROJECTS HERE.  Copy any object below and edit it.
//  - repo: exact GitHub repo name under github.com/ShahamHijab/
//  - cat:  "AI & Vision" | "Web" | "Systems"
//  - hue:  0, 1 or 2 → picks one of the three theme accent colours
//  Anything in your GitHub that isn't listed here is also pulled in
//  automatically (see Projects.js) and shown with a "GitHub" badge.
// ───────────────────────────────────────────────────────────────
export const GH_USER = "ShahamHijab";
export const GH = `https://github.com/${GH_USER}/`;

export const FEATURED = {
  title: "ShareSafe",
  live: "https://share-safe-img-pdf.vercel.app/",
  host: "share-safe-img-pdf.vercel.app",
  cat: "Web",
  tags: ["Next.js", "OCR", "Privacy", "PDF"],
  points: [
    "Privacy app that redacts sensitive content from images and PDFs before sharing. It detects faces and text via OCR plus pattern matching (emails, phone numbers, addresses, URLs, tokens), then exports a protected file.",
    "Everything stays in the browser: no backend upload or storage. A review step with manual redaction boxes catches what automatic detection misses.",
  ],
};

export const PROJECTS = [
  { title: "VisionBot", desc: "An AI-powered vision bot that processes and understands visual input. Built with Python and deep learning.", tags: ["Python", "AI", "Computer Vision"], hue: 0, repo: "visionbot", year: "2024", cat: "AI & Vision" },
  { title: "ASL 3-Letters Detector", desc: "Detects American Sign Language hand signs for 3-letter words in real time using Python and computer vision.", tags: ["Python", "OpenCV", "ML"], hue: 1, repo: "ASL-3Letters-Detector-Python", year: "2024", cat: "AI & Vision" },
  { title: "Solar Panel Cleaner", desc: "Automated solar panel cleaning system: hardware plus software that keeps panels efficient without manual effort.", tags: ["Automation", "IoT", "Python"], hue: 2, repo: "Automated-solar-panel-cleaning-system", year: "2024", cat: "Systems" },
  { title: "TalentTrail", desc: "A talent discovery and tracking platform that connects recruiters with candidates through smart filtering.", tags: ["Web App", "JavaScript", "Database"], hue: 1, repo: "TalentTrail", year: "2024", cat: "Web" },
  { title: "Clinic Database", desc: "A clinic management database with patient records, appointments and billing, built in SQL.", tags: ["SQL", "Database"], hue: 2, repo: "Clinic-Database-System", year: "2023", cat: "Systems" },
  { title: "Image Caption Generator", desc: "Generates natural-language captions for images automatically using deep learning and NLP.", tags: ["Python", "Deep Learning", "NLP"], hue: 0, repo: "Image-Caption-Generator", year: "2023", cat: "AI & Vision" },
];

export const CATS = ["All", "AI & Vision", "Web", "Systems"];

// Does a project match a clicked constellation tag?
export const hasTag = (p, tag) => {
  if (!tag) return true;
  const t = tag.toLowerCase();
  return p.tags.some((x) => x.toLowerCase() === t) || `${p.title} ${p.desc}`.toLowerCase().includes(t);
};

// Rough category for repos that come from the GitHub API
export function inferCat(r) {
  const s = `${r.name} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase();
  if (/(opencv|vision|detect|neural|machine|deep|learning|tensorflow|pytorch|nlp|\bml\b|\bai\b|caption|recogni)/.test(s)) return "AI & Vision";
  if (/(next|react|web|html|css|vue|site|portfolio|app|frontend)/.test(s) || ["JavaScript", "TypeScript", "HTML", "CSS"].includes(r.language)) return "Web";
  return "Systems";
}
