# Estilo fijo de ilustración (NO CAMBIAR)

Sufijo que va al final de TODOS los prompts de imagen:

```
retro 90s graphic novel illustration, thick black ink outlines, muted gouache and watercolor colors, dark moody night palette with deep navy blues and amber highlights, slightly grainy paper texture, exaggerated wide expressive eyes, cinematic dramatic lighting, vertical 9:16 composition, no text, no letters, no logos
```

Formato del prompt: `[escena concreta en inglés: quién, qué hace, dónde, qué cara pone]` + `, ` + sufijo.

- Referencias de coherencia (pasarlas siempre con `reference_image_paths`):
  - Estilo: `estilo/referencia_estilo.png`
  - Narrador (cuando salga): `estilo/narrador.png`
- Motor por defecto: `google_imagen`, modelo `gemini-2.5-flash-image` (acepta referencias), `aspect_ratio: 9:16`, 2 variantes por escena.
- Líneas rojas: ni caras ni cuerpos reconocibles de personas reales; nada que pase por foto real; sin sangre, heridas ni cadáveres; sin símbolos extremistas ni caricaturas de pueblos, religiones o etnias.
