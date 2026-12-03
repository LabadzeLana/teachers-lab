# Teachers’ Digital Resources (`teachers.geolab.edu.ge`)

Static bilingual showcase (Georgian at `/`, English at `/en/`) for teachers' AI projects built during GeoLab's workshop.

## Local Development

Build the Georgian (`index.html`, `project-details.html`) and English (`en/index.html`, `en/project-details.html`) pages and serve locally:

```bash
node build.mjs
python3 -m http.server 8000
```

Open `http://127.0.0.1:8000/` (Georgian) or `http://127.0.0.1:8000/en/` (English).

## Adding a UI String (Both Languages)

1. Add the same key to both `i18n/ka.json` and `i18n/en.json`.
2. Reference it in `template.html` or `details-template.html` using `{{your.key}}` (and add the key to `homeRuntimeKeys` or `detailsRuntimeKeys` in `build.mjs` if used via `t("your.key")` in client-side JS).
3. Run `node build.mjs` — the script fails with an error if any key is missing in either JSON file.
4. Commit the updated JSON files, templates, and generated HTML files (`index.html`, `project-details.html`, `en/index.html`, `en/project-details.html`).

## Adding a New Project (Both Languages)

1. Add a new object to `projects-data.js` with a unique sequential `id`, `type` (`"assistant" | "lab" | "quiz" | "resource"`), `project_link`, `image`, Georgian fields (`name`, `title`, `region`, `school`, `audience`, `subjects`, `description`), and English fields (`name_en`, `title_en`, `region_en`, `school_en`, `audience_en`, `subjects_en`, `description_en`).
2. Run `node build.mjs` — this validates all required fields in both languages and updates the static project/teacher counts in the generated HTML files.
3. Commit `projects-data.js`, `index.html`, `project-details.html`, `en/index.html`, and `en/project-details.html`.
