# Nequi Presentaciones

Generador determinista de presentaciones `.pptx` con identidad visual de Nequi.

El contenido vive en un `deck.json`; el script `scripts/build_deck.js` aplica marca, colores, tipografía, logo, layouts y validaciones.

## Instalación

```bash
npm install
```

## Generar ejemplo

```bash
mkdir -p dist
npm run build:example
```

Salida:

```text
dist/nequi-presentacion-ejemplo.pptx
```

## Generar una presentación propia

```bash
node scripts/build_deck.js deck.json salida.pptx
```

Usa `references/deck.example.json` como base y revisa `references/slide-types.md` para los tipos de slide disponibles.

## Estructura

- `SKILL.md`: instrucciones para usar el generador como skill.
- `scripts/build_deck.js`: renderizador PPTX.
- `assets/brand.json`: marca, paleta, tipografía y logos.
- `references/deck.example.json`: ejemplo validado.
- `references/slide-types.md`: catálogo de layouts.
