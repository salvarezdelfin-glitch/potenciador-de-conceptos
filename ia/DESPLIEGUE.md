# Director de Arte e Ideas con criterio: estado y despliegue

## Hecho (2026-12-08)
- `ia/nucleo.js`: rúbricas (9), modos (5), intensidades (3), esquemas (crítica, comparación, ideas), contexto, validación y exportación. Se incrusta en la app al compilar.
- `ia/servidor.js` + `supabase/functions/pc-director/index.ts`: backend. `node --test tests/director.test.mjs` (16 pruebas, base de datos y API simuladas).
- App: asistente «Crear un proyecto» (8 tipos de producción de la industria, 5 pasos, ayuda opcional de Claude con la tarea `proyecto`; `tests/asistente.browser.js`, 31 pruebas).
- App: bloque «Ideas con criterio» en la Ruleta de ideas. Funciona YA por el camino manual (copiar la petición a claude.ai y pegar la respuesta, validada contra el esquema). `tests/ideas.browser.js` (13 pruebas).

## Pendiente
1. Publicar `pc-director` (sin publicar): subir `index.ts`, `nucleo.js` y `servidor.js` (copias de `ia/`), con verificación de JWT activada. No modifica `pc-claude`.
2. Configurar la llave: la de «Conexión con Claude» en la app, o el secreto `ANTHROPIC_API_KEY` en Supabase. Opcionales: `PC_DIRECTOR_MODEL` (por defecto `claude-opus-5-5`), `PC_DIRECTOR_EFFORT`, `PC_DIRECTOR_PER_HOUR`, `PC_DIRECTOR_PER_DAY`.
3. Probar contra la API real: nunca se ha llamado. Forma de la petición, tiempos y calidad sin verificar.
4. Interfaz del Director de Arte con imágenes (crítica, comparación de versiones, contexto editable): el backend existe, la pantalla no.
