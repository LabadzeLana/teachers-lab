import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const ka = JSON.parse(fs.readFileSync(path.join(root, "i18n/ka.json"), "utf8"));
const en = JSON.parse(fs.readFileSync(path.join(root, "i18n/en.json"), "utf8"));

// Validate identical translation keys between ka.json and en.json
const kaKeys = Object.keys(ka).sort();
const enKeys = Object.keys(en).sort();
const missingInEn = kaKeys.filter(k => !(k in en));
const missingInKa = enKeys.filter(k => !(k in ka));
if (missingInEn.length || missingInKa.length) {
  console.error("i18n key mismatch!");
  if (missingInEn.length) console.error("Missing in i18n/en.json:", missingInEn);
  if (missingInKa.length) console.error("Missing in i18n/ka.json:", missingInKa);
  process.exit(1);
}

// Validate projects-data.js has title_en and name_en for every entry
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "projects-data.js"), "utf8") + "\nthis.projectsData = projectsData;", ctx);
const projects = ctx.projectsData;
for (const p of projects) {
  if (!p.name || !p.title || !p.name_en || !p.title_en || !p.type) {
    console.error("Missing required bilingual/type fields on project id:", p.id);
    process.exit(1);
  }
}

const projectCount = projects.length;
const teacherCount = new Set(projects.map(p => p.name)).size;

const escHtml = s =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const template = fs.readFileSync(path.join(root, "template.html"), "utf8");

const runtimeKeys = [
  "projects.showing",
  "projects.open",
  "filter.all",
  "filter.assistant",
  "filter.lab",
  "filter.quiz",
  "filter.resource",
  "type.assistant",
  "type.lab",
  "type.quiz",
  "type.resource"
];

function renderLang(cfg) {
  const dict = cfg.dict;
  const runtimeStrings = Object.fromEntries(runtimeKeys.map(k => [k, dict[k]]));
  const i18nPayload = {
    lang: cfg.lang,
    otherLang: cfg.otherLang,
    base: cfg.base,
    switchBaseHref: cfg.switchHref,
    strings: runtimeStrings
  };

  let html = template;
  const tokens = {
    HTML_LANG: cfg.lang,
    BASE: cfg.base,
    CANONICAL_URL: cfg.canonicalUrl,
    OG_IMAGE: cfg.ogImage,
    OG_LOCALE: cfg.ogLocale,
    OG_LOCALE_ALT: cfg.ogLocaleAlt,
    LANG_SWITCH_HREF: cfg.switchHref,
    LANG_SWITCH_LANG: cfg.otherLang,
    LANG_SWITCH_LABEL: cfg.switchLabel,
    PROJECT_COUNT: String(projectCount),
    TEACHER_COUNT: String(teacherCount),
    CONTROLS_NOTE_CLASS: cfg.showAppLangNote ? " controls--has-note" : "",
    APP_LANG_NOTE_HTML: cfg.showAppLangNote ? `<p class="app-lang-note">${escHtml(dict["projects.app_language_note"])}</p>` : "",
    I18N_JSON: JSON.stringify(i18nPayload)
  };

  for (const [k, v] of Object.entries(tokens)) {
    html = html.replaceAll(`{{${k}}}`, v);
  }
  for (const [k, v] of Object.entries(dict)) {
    html = html.replaceAll(`{{${k}}}`, escHtml(v));
  }
  // Translate nav aria-label
  html = html.replace(
    'aria-label="Main navigation"',
    `aria-label="${cfg.lang === "ka" ? "ძირითადი ნავიგაცია" : "Main navigation"}"`
  );

  const unresolved = html.match(/\{\{[^}]+\}\}/g);
  if (unresolved) {
    console.error("Unresolved template placeholders in", cfg.outPath, unresolved);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(cfg.outPath), { recursive: true });
  fs.writeFileSync(cfg.outPath, html, "utf8");
  console.log("Built:", path.relative(root, cfg.outPath));
}

renderLang({
  lang: "ka",
  otherLang: "en",
  dict: ka,
  base: "",
  canonicalUrl: "https://teachers.geolab.edu.ge/",
  ogImage: "https://teachers.geolab.edu.ge/og-image.png",
  ogLocale: "ka_GE",
  ogLocaleAlt: "en_US",
  switchHref: "en/",
  switchLabel: "EN",
  showAppLangNote: false,
  outPath: path.join(root, "index.html")
});

renderLang({
  lang: "en",
  otherLang: "ka",
  dict: en,
  base: "../",
  canonicalUrl: "https://teachers.geolab.edu.ge/en/",
  ogImage: "https://teachers.geolab.edu.ge/og-image-en.png",
  ogLocale: "en_US",
  ogLocaleAlt: "ka_GE",
  switchHref: "../",
  switchLabel: "ქარ",
  showAppLangNote: true,
  outPath: path.join(root, "en/index.html")
});
