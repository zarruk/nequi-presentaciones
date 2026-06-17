# Catálogo de tipos de slide

Cada slide del array `section.slides` es un objeto `{ "type": "...", ...campos }`. Los campos de texto se recortan al límite indicado; los enums y conteos hacen fallar la validación si no se cumplen.

## icon_rows

Lista vertical de 2 a 4 puntos, cada uno con ícono, título y descripción. Úsalo para explicar características o atributos.

```json
{ "type": "icon_rows", "title": "≤60",
  "intro": "texto introductorio opcional ≤160",
  "rows": [ { "icon": "mobile", "title": "≤40", "desc": "≤90" } ] }
```

## stat_cards

2 a 4 tarjetas con una cifra grande y una etiqueta. Úsalo para datos de impacto.

```json
{ "type": "stat_cards", "title": "≤60",
  "cards": [ { "big": "≤10", "label": "≤40" } ],
  "footnote": "opcional ≤140" }
```

## card_grid

3 a 6 tarjetas con ícono, título y descripción, en grid. Úsalo para servicios o features. 3-4 tarjetas se acomodan en 2 columnas; 5-6 en 3 columnas.

```json
{ "type": "card_grid", "title": "≤60",
  "cards": [ { "icon": "qr", "title": "≤30", "desc": "≤70" } ] }
```

## two_column

Exactamente 2 columnas comparativas. `emphasis: true` pinta esa columna en indigo (oscura); la otra queda clara.

```json
{ "type": "two_column", "title": "≤60",
  "columns": [
    { "icon": "user", "heading": "≤30", "emphasis": true, "items": ["≤50", "..."] },
    { "icon": "store", "heading": "≤30", "emphasis": false, "items": ["..."] } ] }
```

## quote

Frase o cita a fondo de color. Úsalo para propósito, visión o un mensaje fuerte.

```json
{ "type": "quote", "text": "≤180", "attribution": "opcional", "accent": "magenta | indigo | turquesa" }
```

## bullets

Lista simple de 2 a 6 viñetas. Úsalo cuando no encaja un tipo más visual.

```json
{ "type": "bullets", "title": "≤60", "intro": "opcional ≤160", "items": ["≤110", "..."] }
```

## table

Tabla con encabezado y filas. `total` agrega una fila destacada al final. Úsalo para honorarios o datos tabulares. Cada fila debe tener tantas celdas como columnas.

```json
{ "type": "table", "title": "≤60",
  "columns": ["Concepto", "Valor"],
  "rows": [ ["Fase 1", "USD 3,000"] ],
  "total": { "label": "Total", "value": "USD 21,000" },
  "note": "opcional ≤140" }
```

## chart

Gráfico nativo editable. `labels` y `values` deben tener la misma longitud.

```json
{ "type": "chart", "title": "≤60",
  "chart_type": "bar | line | pie",
  "series_name": "string", "labels": ["2024", "2025"], "values": [10, 20] }
```

## image_full

Foto a sangre con título y texto encima. `image` debe ser el nombre de un archivo presente en `assets/images/`. `overlay` controla dónde va el texto.

```json
{ "type": "image_full", "image": "fondo-azul.jpg",
  "title": "≤60", "caption": "opcional ≤120", "overlay": "left | bottom" }
```

## Catálogo de íconos (campo icon)

Usa solo estos nombres:

`mobile, bolt, money, qr, card, piggy, hand, globe, user, users, store, send, chart, shield, check, star, gift, lock, bell, heart, wallet, clock, handshake, rocket, building, percent, coins`

## Slides fijas (no las incluyas en el JSON)

El script genera automáticamente, en este orden: portada (de `meta`), Contenido (de los títulos de sección), un divisor al inicio de cada sección, y Gracias (de `meta.closing_contacts`). Solo defines las slides variables dentro de cada sección.
