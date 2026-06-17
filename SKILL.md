---
name: nequi-presentaciones
description: Crea presentaciones (.pptx) institucionales y comerciales con la marca OFICIAL de Nequi de forma consistente y determinista. Úsalo siempre que el usuario pida armar una presentación, un deck, unas slides o una propuesta con identidad de Nequi. El modelo solo define el contenido y el tipo de cada slide en un deck.json; un script pone marca, colores oficiales (Orquídea/Uva/Guanábana), tipografía Manrope, logo y posiciones. Mismo deck.json produce el mismo archivo.
---

# Presentaciones Nequi

## Qué hace y por qué así

Genera presentaciones con la marca oficial de Nequi. La regla central: tú (Claude) NO escribes el código de las slides ni eliges colores o posiciones. Solo produces un `deck.json` con el contenido y el tipo de cada slide. El script `scripts/build_deck.js` hace el render con la marca quemada en código y assets. Eso es lo que mantiene todas las presentaciones consistentes.

No improvises layouts, colores, fuentes ni un logo distinto. Todo eso ya vive en `assets/brand.json`, `assets/logo_*.png` y en el script.

## Dependencias

```bash
npm install -g pptxgenjs react-icons react react-dom sharp
```

## Flujo de trabajo

1. Pregunta al usuario: tema, audiencia, contenido por sección y datos (cifras, tablas) si aplica. No inventes datos; si faltan, pregunta.
2. Arma el outline en secciones. Cada sección genera automáticamente su divisor y una línea en la slide de Contenido.
3. Por cada bloque de contenido, elige el tipo de slide del catálogo que mejor encaje (ver `references/slide-types.md`).
4. Escribe un `deck.json` válido. Portada, Contenido y Gracias se generan solas; no las incluyas.
5. Ejecuta: `node scripts/build_deck.js deck.json salida.pptx`
6. Si el script reporta error de validación, corrige el `deck.json` y vuelve a correr. Para QA visual, convierte a imágenes con el skill `pptx`.

## Estructura del deck.json

```json
{
  "meta": {
    "title": "Título de la portada",
    "subtitle": "Subtítulo opcional",
    "closing_contacts": ["App Nequi", "nequi.com.co", "Línea 300 600 0100"]
  },
  "sections": [
    { "title": "Nombre de la sección", "subtitle": "opcional", "slides": [ /* slides variables */ ] }
  ]
}
```

Máximo 6 secciones. Tipos de slide: `icon_rows`, `stat_cards`, `card_grid`, `two_column`, `quote`, `bullets`, `table`, `chart`, `image_full`. Detalle en `references/slide-types.md`; ejemplo probado en `references/deck.example.json`.

## Marca oficial (manual de Nequi)

Definida en `assets/brand.json`. Paleta B2C basada en Orquídea:

| Token | Hex | Uso |
|---|---|---|
| Orquídea | `DA0081` | Color primario: acentos, datos clave, ícono-círculos, serie principal de gráficos |
| Orquídea 70% | `E366A7` | Énfasis secundario, segunda serie |
| Orquídea 50% | `E992BE` | Terciario, círculos decorativos |
| Orquídea 30% | `F1BFDA` | Fondos sutiles, líneas de grilla |
| Guanábana | `ECE7F5` | Fondo claro por defecto, texto sobre Uva |
| Uva | `200020` | Texto sobre claro, fondo oscuro (portada/divisores/cierre) |
| Naranja | `DC410F` | Alertas o contraste, con moderación |

Reglas: fondos claros en Guanábana (nunca blanco puro de página), fondos oscuros en Uva (nunca negro), texto sobre claro en Uva, datos clave en Orquídea, gráficos liderados por Orquídea y sus tints antes de Naranja.

Tipografía: **Manrope** (titulares y datos en Semibold 600, cuerpo Regular 400). Si Manrope no está en el entorno, cae a Inter o Helvetica Neue. Para .pptx el nombre de fuente lo resuelve el PowerPoint del usuario.

Conector punto: el script usa el · como viñeta en listas y como acento gráfico (el punto antes del título). Es el recurso de marca de Nequi.

Logo: en `assets/logo_full.png` (Uva + cuadro Orquídea) para fondos claros y `assets/logo_white.png` (versión Guanábana inversa) para fondos oscuros. No distorsionar ni recolorear. Para actualizar la marca, edita `brand.json` o los logos, no el contenido del deck.

## Checklist antes de entregar

- Primario Orquídea `DA0081`, no un magenta genérico.
- Fondo Guanábana `ECE7F5` (claro) o Uva `200020` (oscuro), nunca blanco/negro puro.
- Texto sobre claro en Uva `200020`.
- Manrope solicitada (o fallback documentado).
- Contenedores y tarjetas con esquinas redondeadas.
- Gráficos con Orquídea + tints antes de otros colores.
- Verifica cifras antes de presentarlas; no des por ciertas las que no estén confirmadas.
