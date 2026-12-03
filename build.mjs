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

// Validate projects-data.js has all required bilingual & type fields
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "projects-data.js"), "utf8") + "\nthis.projectsData = projectsData;", ctx);
const projects = ctx.projectsData;
const requiredFields = [
  "name", "title", "region", "school", "audience", "subjects", "description", "type",
  "name_en", "title_en", "region_en", "school_en", "audience_en", "subjects_en", "description_en"
];
for (const p of projects) {
  for (const f of requiredFields) {
    if (!p[f]) {
      console.error(`Missing field "${f}" on project id: ${p.id}`);
      process.exit(1);
    }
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

const homeTemplate = fs.readFileSync(path.join(root, "template.html"), "utf8");
const detailsTemplate = fs.readFileSync(path.join(root, "details-template.html"), "utf8");

const homeRuntimeKeys = [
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

const detailsRuntimeKeys = [
  "type.assistant",
  "type.lab",
  "type.quiz",
  "type.resource",
  "details.open",
  "details.region",
  "details.school",
  "details.audience",
  "details.subjects",
  "details.description",
  "details.back",
  "details.app_language_note",
  "details.no_image",
  "details.no_description",
  "details.not_found_title",
  "details.not_found_text",
  "details.not_found_back"
];

function buildFromTemplate(tpl, tokens, dict, outPath, lang) {
  let html = tpl;
  for (const [k, v] of Object.entries(tokens)) {
    html = html.replaceAll(`{{${k}}}`, v);
  }
  for (const [k, v] of Object.entries(dict)) {
    html = html.replaceAll(`{{${k}}}`, escHtml(v));
  }
  html = html.replace(
    'aria-label="Main navigation"',
    `aria-label="${lang === "ka" ? "ძირითადი ნავიგაცია" : "Main navigation"}"`
  );
  const unresolved = html.match(/\{\{[^}]+\}\}/g);
  if (unresolved) {
    console.error("Unresolved template placeholders in", outPath, unresolved);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log("Built:", path.relative(root, outPath));
}

function renderLang(cfg) {
  const dict = cfg.dict;
  const homeStrings = Object.fromEntries(homeRuntimeKeys.map(k => [k, dict[k]]));
  const homePayload = {
    lang: cfg.lang,
    otherLang: cfg.otherLang,
    base: cfg.base,
    switchBaseHref: cfg.homeSwitchHref,
    strings: homeStrings
  };

  buildFromTemplate(homeTemplate, {
    HTML_LANG: cfg.lang,
    BASE: cfg.base,
    CANONICAL_URL: cfg.homeCanonical,
    OG_IMAGE: cfg.ogImage,
    OG_LOCALE: cfg.ogLocale,
    OG_LOCALE_ALT: cfg.ogLocaleAlt,
    LANG_SWITCH_HREF: cfg.homeSwitchHref,
    LANG_SWITCH_LANG: cfg.otherLang,
    LANG_SWITCH_LABEL: cfg.switchLabel,
    PROJECT_COUNT: String(projectCount),
    TEACHER_COUNT: String(teacherCount),
    CONTROLS_NOTE_CLASS: cfg.showAppLangNote ? " controls--has-note" : "",
    APP_LANG_NOTE_HTML: cfg.showAppLangNote ? `<p class="app-lang-note">${escHtml(dict["projects.app_language_note"])}</p>` : "",
    I18N_JSON: JSON.stringify(homePayload)
  }, dict, cfg.homeOut, cfg.lang);

  const detailsStrings = Object.fromEntries(detailsRuntimeKeys.map(k => [k, dict[k]]));
  const detailsPayload = {
    lang: cfg.lang,
    otherLang: cfg.otherLang,
    base: cfg.base,
    homeHref: cfg.homeHref,
    backHref: cfg.backHref,
    switchBaseHref: cfg.detailsSwitchHref,
    canonicalBase: cfg.detailsCanonical,
    strings: detailsStrings
  };

  buildFromTemplate(detailsTemplate, {
    HTML_LANG: cfg.lang,
    BASE: cfg.base,
    HOME_HREF: cfg.homeHref,
    CANONICAL_URL: cfg.detailsCanonical,
    OG_IMAGE: cfg.ogImage,
    OG_LOCALE: cfg.ogLocale,
    OG_LOCALE_ALT: cfg.ogLocaleAlt,
    LANG_SWITCH_HREF: cfg.detailsSwitchHref,
    LANG_SWITCH_LANG: cfg.otherLang,
    LANG_SWITCH_LABEL: cfg.switchLabel,
    I18N_JSON: JSON.stringify(detailsPayload)
  }, dict, cfg.detailsOut, cfg.lang);
}

renderLang({
  lang: "ka",
  otherLang: "en",
  dict: ka,
  base: "",
  homeHref: "index.html",
  backHref: "index.html#projects",
  homeCanonical: "https://teachers.geolab.edu.ge/",
  detailsCanonical: "https://teachers.geolab.edu.ge/project-details",
  ogImage: "https://teachers.geolab.edu.ge/og-image.png",
  ogLocale: "ka_GE",
  ogLocaleAlt: "en_US",
  homeSwitchHref: "en/",
  detailsSwitchHref: "en/project-details.html",
  switchLabel: "EN",
  showAppLangNote: false,
  homeOut: path.join(root, "index.html"),
  detailsOut: path.join(root, "project-details.html")
});

renderLang({
  lang: "en",
  otherLang: "ka",
  dict: en,
  base: "../",
  homeHref: "./",
  backHref: "./#projects",
  homeCanonical: "https://teachers.geolab.edu.ge/en/",
  detailsCanonical: "https://teachers.geolab.edu.ge/en/project-details",
  ogImage: "https://teachers.geolab.edu.ge/og-image-en.png",
  ogLocale: "en_US",
  ogLocaleAlt: "ka_GE",
  homeSwitchHref: "../",
  detailsSwitchHref: "../project-details.html",
  switchLabel: "ქარ",
  showAppLangNote: true,
  homeOut: path.join(root, "en/index.html"),
  detailsOut: path.join(root, "en/project-details.html")
});
