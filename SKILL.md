---
name: nequi-presentaciones
description: Crea presentaciones (.pptx) institucionales y comerciales con la marca oficial de Nequi de forma consistente y determinista. Úsalo siempre que el usuario pida armar una presentación, un deck, unas slides o una propuesta con identidad de Nequi. El modelo solo define el contenido y el tipo de cada slide en un deck.json; un script pone marca, colores, tipografía, logo y posiciones. Mismo deck.json produce el mismo archivo.
---

# Presentaciones Nequi

## Qué hace y por qué así

Genera presentaciones con la marca de Nequi. La regla central: tú (Claude) NO escribes el código de las slides ni eliges colores o posiciones. Solo produces un `deck.json` con el contenido y el tipo de cada slide. El script `scripts/build_deck.js` hace el render con la marca quemada en código y assets. Eso es lo que mantiene todas las presentaciones consistentes.

No improvises layouts, colores, fuentes ni un logo distinto. Todo eso ya vive en `assets/brand.json`, `assets/logo_*.png` y en el script.

## Dependencias

Necesita Node con estos paquetes (instalar si no están):

```bash
npm install -g pptxgenjs react-icons react react-dom sharp
```

## Flujo de trabajo

1. Pregunta al usuario: tema, audiencia, contenido por sección y datos (cifras, tablas) si aplica. No inventes datos; si faltan, pregunta.
2. Arma el outline en secciones. Cada sección genera automáticamente su divisor y una línea en la slide de Contenido.
3. Por cada bloque de contenido, elige el tipo de slide del catálogo que mejor encaje (ver `references/slide-types.md`).
4. Escribe un `deck.json` válido (estructura abajo). Portada, Contenido y Gracias se generan solas; no las incluyas como slides.
5. Ejecuta el render:

```bash
node scripts/build_deck.js deck.json salida.pptx
```

6. Si el script reporta un error de validación, corrige el `deck.json` y vuelve a correr. Para QA visual, convierte a imágenes con el skill `pptx` y revisa overflow o solapamientos.

## Estructura del deck.json

```json
{
  "meta": {
    "title": "Título de la portada",
    "subtitle": "Subtítulo opcional de portada",
    "closing_contacts": ["App Nequi", "nequi.com.co", "Línea 300 600 0100"]
  },
  "sections": [
    { "title": "Nombre de la sección", "subtitle": "opcional", "slides": [ /* slides variables */ ] }
  ]
}
```

- `meta.title` y `meta.subtitle` alimentan la portada.
- Cada `section.title` y `section.subtitle` alimentan la slide de Contenido y el divisor.
- `closing_contacts` alimenta la slide de Gracias.
- Máximo 6 secciones.

## Tipos de slide (variables)

Cada slide es `{ "type": "...", ...campos }`. Tipos disponibles: `icon_rows`, `stat_cards`, `card_grid`, `two_column`, `quote`, `bullets`, `table`, `chart`, `image_full`.

El detalle de campos, límites y cuándo usar cada uno está en `references/slide-types.md`. Hay un ejemplo completo y probado en `references/deck.example.json`.

## Vocabularios cerrados

- `icon`: usa solo nombres del catálogo (ver referencias). Un ícono fuera de lista hace fallar la validación.
- `accent` (quote): `magenta`, `indigo` o `turquesa`.
- `chart_type`: `bar`, `line` o `pie`.
- `image_full.image`: solo ids de archivos que existan en `assets/images/`.

## Marca

Definida en `assets/brand.json`: indigo `251D48`, magenta `DB0083`, turquesa `40BACD`, tipografía Montserrat, logo a color (fondos claros) y blanco (fondos oscuros). Para actualizar la marca, edita ese archivo o los logos, no el contenido del deck.

## Notas

- Tipografía: Montserrat es el sustituto en uso. Si el usuario entrega la fuente oficial del manual de marca, cámbiala en `brand.json`.
- Verifica cifras antes de presentarlas; no las des por ciertas si no están confirmadas.
