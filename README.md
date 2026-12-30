# Inercia

App web para estudiar Física 1 universitaria moviendo experimentos en 3D y resolviendo problemas.

Cada tema tiene una escena 3D que se puede girar, las fórmulas esenciales y problemas con datos aleatorios. Al comprobar una respuesta reconoce los errores típicos y explica cuál fue; la solución se muestra paso a paso. El avance se guarda en el navegador, sin cuenta ni servidor.

## Correrla en tu equipo

Necesitas [Node](https://nodejs.org) 22.17 o posterior.

```bash
npm install
```

```bash
npm run dev
```

Abre <http://localhost:5173>.

## Comandos

| Comando         | Qué hace                             |
| --------------- | ------------------------------------ |
| `npm run dev`   | Servidor de desarrollo               |
| `npm run check` | Revisa los tipos                     |
| `npm run lint`  | Revisa formato y estilo              |
| `npm test`      | Prueba la física y los problemas     |
| `npm run build` | Genera el sitio estático en `build/` |

## Agregar un tema

1. Escribe el contenido en `src/lib/topics/`: controles, lecturas, ideas y plantillas de problemas.
2. Arma la escena en `src/lib/three/scenes/` con las piezas de `src/lib/three/kit.ts` y regístrala en su `index.ts`.
3. Súmalo a la lista de `src/lib/topics/index.ts`. Las pruebas recorren 300 problemas de cada tema.

4. Con `npm run build` y `npm run preview` corriendo, `npm run fotos` genera las imágenes de la portada. Necesita Playwright e ImageMagick.

Los enunciados son originales.
