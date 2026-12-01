# Danaus Web

Public website for Danaus, a private iPhone app for organising people,
occasions, gift ideas and shopping.

The site is deliberately static: HTML, CSS and a small JavaScript file for
language and appearance preferences. It is ready to serve with GitHub Pages.

## Local preview

```sh
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Manual de Danaus

Edita el original en `../Docs/Manual.md` y regenera `manual.html` desde esta
carpeta. La web sirve el HTML generado directamente.

```sh
npm ci
npm run build:manual
```

## Demostración desde Amazon

La sección `#enlaces` de la portada incluye los pasos y una captura de Ideas.
Cuando esté grabado el vídeo, usa esa misma ubicación e incluye controles
nativos, subtítulos en español e inglés, y una imagen inicial.
