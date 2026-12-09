# Emeem.

**EL MEDIO ES EL MENSAJE.**

Sitio web editorial de **Emeem.**, estudio de arquitectura web y sistemas digitales. Diseñado como una monografía impresa en pantalla —en homenaje al rigor suizo y al diálogo visual entre Marshall McLuhan y Quentin Fiore— bajo una paleta 100 % monocroma, sin dependencias externas ni pasos de compilación.

## Arquitectura

```text
emeem-web/
├── index.html          # Estructura semántica de 5 pliegos editoriales
├── styles.css          # Grilla suiza de 12 columnas, tipografía y polaridad fotolito
├── main.js             # Folio vivo, modo fotolito, espejo de Fiore, lente óptica y transmisión
├── favicon.svg         # Monograma E. en alto contraste (0px radius)
└── assets/
    ├── hero-contact.jpg    # Lámina 01 — Contacto
    └── signal-optics.jpg   # Lámina 02 — Extensión óptica
```

## Interacciones

- **Polaridad Fotolito (`[ INVERTIR ]` o tecla `I`)**: invierte el sistema completo entre papel (`#F5F5F3`) y tinta (`#050505`), recalibrando automáticamente los modos de fusión de ambas láminas fotográficas.
- **Espejo de Fiore**: la frase *Y TAMBIÉN EL MASAJE.* se presenta invertida horizontalmente y se endereza al pasar el cursor, enfocar con teclado o tocar en pantallas táctiles.
- **Folio vivo**: la barra fija superior actualiza `PÁG. 01 / 05` y sincroniza su contraste con cada pliego visible.
- **Lente óptica diferencial**: cursor circular con `mix-blend-mode: difference` en dispositivos con puntero preciso y movimiento habilitado.

## Despliegue

Proyecto estático puro (HTML5 + CSS3 + JavaScript vanilla). Abre `index.html` directamente en cualquier navegador moderno o publica la raíz del repositorio en **GitHub Pages** sin configuración de build.
