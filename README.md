# Teachers’ Digital Resources (`teachers.geolab.edu.ge`)

Static bilingual showcase (Georgian at `/`, English at `/en/`) for teachers' AI projects built during GeoLab's workshop.

## Local Development

Build the Georgian (`index.html`) and English (`en/index.html`) pages and serve locally:

```bash
node build.mjs
python3 -m http.server 8000
```

Open `http://127.0.0.1:8000/` (Georgian) or `http://127.0.0.1:8000/en/` (English).

## Adding a UI String (Both Languages)

1. Add the same key to both `i18n/ka.json` and `i18n/en.json`.
2. Reference it in `template.html` using `{{your.key}}` (or add the key to `runtimeKeys` in `build.mjs` if used via `t("your.key")` in client-side JS).
3. Run `node build.mjs` — the script fails with an error if any key is missing in either JSON file.
4. Commit the updated JSON files, `template.html`, `index.html`, and `en/index.html`.

## Adding a New Project (Both Languages)

1. Add a new object to `projects-data.js` with a unique `id`, `type` (`"assistant" | "lab" | "quiz" | "resource"`), Georgian fields (`name`, `title`, `region`, `school`, `audience`, `subjects`, `description`, `project_link`, `image`), and English card fields (`name_en`, `title_en`).
2. Run `node build.mjs` so the static project and teacher counts in `index.html` and `en/index.html` are updated.
3. Commit `projects-data.js`, `index.html`, and `en/index.html`.
