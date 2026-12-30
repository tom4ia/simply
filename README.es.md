<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand-lockup-reverse.svg">
    <img src="public/brand-lockup.svg" alt="simply" width="260">
  </picture>
</p>

<h3 align="center">Una sola memoria para todos tus agentes de IA, en tu propia cuenta de Cloudflare.</h3>

<p align="center">Cuéntaselo una vez a ChatGPT. Claude, Cursor y Codex también lo recuerdan.</p>

<p align="center">
  <a href="https://app.heysimply.ai"><b>Pruébalo gratis</b></a> ·
  <a href="https://heysimply.ai">Sitio web</a> ·
  <a href="#conecta-tus-agentes">Agentes</a> ·
  <a href="#tus-datos">Tus datos</a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/tom4ia/simply@3e2e2e250f1aa384c7b2662af70c276bd6626c3b/assets/readme/simply-demo-es.mp4"><img src="assets/readme/demo-poster-es.png" alt="Ver el video de demostración de simply (37 segundos, con sonido)" width="900"></a>
</p>

<p align="center">
  <img src="assets/readme/home-light.png" alt="La pantalla de inicio del panel de simply, con datos de ejemplo" width="900">
</p>

## Por qué

Cada aplicación de IA guarda su propia memoria, o no guarda ninguna. Cuando pasas de una a otra, te toca explicar tu proyecto otra vez.

simply es un servidor pequeño que guarda ese contexto en un solo lugar. Tus agentes guardan y buscan ahí por medio de [MCP](https://modelcontextprotocol.io), el protocolo abierto para conectar herramientas con aplicaciones de IA. Una decisión que tomas en ChatGPT ya está ahí cuando abres Claude.

El servidor, la base de datos y el índice de búsqueda funcionan en una cuenta de Cloudflare que es tuya. Para empezar basta con una cuenta gratuita.

## Qué hace

Las capturas muestran el panel en inglés. También está en español.

### Encuentra las cosas por su significado

Pregunta con tus palabras. simply combina el significado con la búsqueda por palabras clave, así que un agente puede encontrar "publicar primero la página de inicio" cuando preguntas por el plan de lanzamiento. También puedes preguntar desde el panel.

### Mantiene cada proyecto aparte

Guarda los recuerdos en un proyecto y un agente podrá buscar solo en ese. Decisiones, preferencias, tareas y notas viven en el mismo lugar, cada una con la aplicación que la guardó.

<img src="assets/readme/memories-light.png" alt="La lista de recuerdos en el panel, con datos de ejemplo" width="900">

### Muestra tus tareas en un tablero

Los recuerdos marcados como tareas aparecen en un tablero, para que lo que le dejaste pendiente a un agente no se pierda en un chat.

<img src="assets/readme/kanban-light.png" alt="El tablero de tareas en el panel, con datos de ejemplo" width="900">

### Conecta recuerdos relacionados

Mira en un grafo cómo se conectan tus recuerdos, o pídele a un agente las conexiones de uno de ellos.

<img src="assets/readme/graph-light.png" alt="El grafo de recuerdos en el panel, con datos de ejemplo" width="900">

### Y además

- **Historial y deshacer.** Mira qué cambió en un recuerdo y revierte el último cambio. Los recuerdos olvidados quedan en la papelera 14 días, si no cambias ese plazo.
- **Un resumen al empezar la sesión.** Lo que vence, lo que sigue abierto y lo que cambió.
- **Modo equipo.** Cada persona tiene un espacio privado y elige qué comparte con el equipo. En la aplicación, los demás miembros y los administradores no ven los recuerdos privados. Quien es dueño de la cuenta de Cloudflare sí puede abrir la base de datos directamente.
- **Otras fuentes.** Trae páginas de Notion, correos y calendarios, o guarda desde un marcador del navegador y los Atajos de iPhone.
- **Copia de seguridad.** Exporta tus recuerdos, sus conexiones y tus proyectos a un archivo y vuelve a importarlo. No incluye la papelera, el historial de cambios ni los ajustes.
- **Panel en español, inglés e italiano.** El instalador web configura un modelo de búsqueda multilingüe, así que la búsqueda también funciona en español. Las instalaciones hechas con el botón Deploy, a mano o antes de sumar ese modelo usan uno en inglés, que encuentra bastante menos en los demás idiomas.

## Conecta tus agentes

Todos los agentes usan la misma dirección, `https://URL-DE-TU-WORKER/mcp`, y entran con tu contraseña de simply. El instalador web muestra los pasos para cada aplicación.

| Agente | Guarda y busca por MCP | Automatización con hooks (opcional) |
| --- | :---: | --- |
| ChatGPT | Sí | |
| Claude | Sí | |
| Claude Code | Sí | [Busca al empezar, guarda al terminar](integrations/claude-code-hooks/README.md) |
| Codex CLI | Sí | [Busca al empezar, guarda al terminar](integrations/codex-cli-hooks/README.md) |
| Cursor | Sí | [Busca al empezar, guarda al terminar](integrations/cursor-hooks/README.md) |
| Devin CLI y Desktop | Sí | [Busca al empezar, guarda al terminar](integrations/devin-hooks/README.md) |
| OpenCode | Sí | [Busca al empezar, guarda al quedar inactivo o terminar](integrations/opencode-plugin/README.md) |
| Gemini CLI | Sí | [Busca al empezar](integrations/gemini-cli-hooks/README.md) |
| VS Code Copilot (local) | Sí | [Busca al empezar](integrations/vscode-copilot-hooks/README.md) |
| Pana, Manus, Grok Bot | Sí | |
| Cualquier otro cliente MCP | Sí | |

Algunas aplicaciones solo permiten conexiones personalizadas en ciertos planes o en su versión de escritorio. Los clientes sin OAuth pueden enviar el encabezado `Authorization: Bearer <token>`. Los scripts pueden usar el mismo servidor por HTTP.

Si una conexión falla, consulta [la guía de problemas de conexión](docs/troubleshooting.md), en inglés.

Para que un agente use su memoria sin que se lo pidas, pega el texto de tu aplicación, que está en [AI_Instructions](AI_Instructions), en sus instrucciones personalizadas.

## Cómo funciona

```mermaid
flowchart LR
  A[ChatGPT] <--> W
  B[Claude] <--> W
  C[Cursor, Codex y otros] <--> W
  subgraph CF[Tu cuenta de Cloudflare]
    W[Worker de simply<br/>MCP, REST y panel]
    W <--> D[(D1<br/>tus recuerdos)]
    W <--> V[(Vectorize<br/>índice de búsqueda)]
    W <--> AI[Workers AI<br/>búsqueda y resúmenes]
  end
```

1. Un agente llama a `remember`. El Worker guarda el texto en D1 y su vector de búsqueda en Vectorize.
2. Otro agente llama a `recall`. simply busca coincidencias por significado y por palabras clave, y devuelve las mejores con su origen y su fecha.
3. Un proceso nocturno conecta recuerdos relacionados, escribe resúmenes y señala notas que pueden estar desactualizadas.

Los agentes reciben [herramientas](docs/memory-tools.md) para guardar, buscar, editar, conectar, compartir y deshacer. La organización del código se explica en [src/ARCHITECTURE.md](src/ARCHITECTURE.md), en inglés.

## Tus datos

- **Se guardan en tu cuenta.** Los recuerdos viven en tu propia base de datos D1 y en tu índice de Vectorize. No tenemos ningún servidor que los guarde.
- **La IA también funciona en tu cuenta.** Los vectores de búsqueda y los resúmenes usan Workers AI, de Cloudflare.
- **Tus agentes ven lo que encuentran.** Cuando ChatGPT o Claude busca en tu memoria, los resultados llegan a esa aplicación y se rigen por sus condiciones de privacidad.
- **El instalador web usa un puente.** Los navegadores no pueden llamar directamente a la API de Cloudflare, así que durante la instalación o el cambio de contraseña un pequeño [puente](bridge/README.md) transmite esas llamadas. Por ahí pasan tu acceso temporal a Cloudflare y la contraseña nueva. No guarda ni registra nada, y nunca maneja tus recuerdos. El botón Deploy y la línea de comandos no lo usan.
- **El panel hace algunas solicitudes externas.** Carga los iconos desde un CDN público y consulta GitHub para saber si hay versiones nuevas.
- **Puedes irte cuando quieras.** Exporta tus recuerdos, borra los que quieras o elimina todo de tu cuenta de Cloudflare.

En el plan gratis de Cloudflare, si superas los límites diarios de la base de datos o de la IA, verás errores hasta que se reinicien a medianoche UTC, no un cobro. En un plan pago de Workers, Cloudflare le cobra a tu cuenta el uso adicional.

## Instalación

### Desde el navegador

Abre **[app.heysimply.ai](https://app.heysimply.ai)**, inicia sesión en Cloudflare, elige una contraseña y conecta tu primer agente. No hay que descargar nada y funciona desde el celular.

### Con el botón Deploy

<a href="https://deploy.workers.cloudflare.com/?url=https://github.com/tom4ia/simply"><img src="https://deploy.workers.cloudflare.com/button" alt="Instalar en Cloudflare"></a>

1. Haz clic en el botón e inicia sesión en Cloudflare.
2. Cloudflare crea un Worker, una base de datos D1, un espacio KV y un índice de Vectorize.
3. En **AUTH_TOKEN** pon la contraseña que quieras, por ejemplo el resultado de `openssl rand -base64 32`. Si te pide la configuración de Vectorize, usa **DIMENSION** `384` y **METRIC** `cosine`.
4. Abre la URL de tu nuevo Worker, entra con esa contraseña y sigue la guía para conectar tus agentes.

### Desde la línea de comandos

Necesitas Node.js 22 o posterior y una cuenta de Cloudflare.

```bash
git clone https://github.com/tom4ia/simply.git
cd simply
npm ci
npx wrangler login
npm run vectors:create
cp .dev.vars.example .dev.vars
```

Abre `.dev.vars` y pon en `AUTH_TOKEN` la contraseña que quieras. Git ignora este archivo. Luego despliega:

```bash
npx wrangler deploy --secrets-file .dev.vars
```

- `vectors:create` crea el índice `mempal-vectors` y el índice de metadatos `workspace_id`, que la búsqueda usa para filtrar.
- El despliegue crea la base de datos `mempal-db` y el espacio KV, así que no tienes que crearlos tú. Si pregunta por el espacio KV, elige **Create new**.
- El primer despliegue necesita `--secrets-file` porque `AUTH_TOKEN` es obligatorio y no se puede definir antes de que exista el Worker. Para los siguientes basta con `npx wrangler deploy`.

El instalador del navegador llama `simply` a tu Worker, así que su dirección es `simply.<tu-subdominio>.workers.dev`. El botón Deploy y la línea de comandos usan el nombre anterior del proyecto, `mempal`, para que actualizar una instalación existente nunca cree otra. La base de datos y el índice de búsqueda se llaman `mempal-db` y `mempal-vectors` en todas las instalaciones.

## Contribuir

Los reportes de errores, las ideas y los pull requests son bienvenidos. Empieza por [CONTRIBUTING.md](CONTRIBUTING.md), en inglés, o ejecuta toda la aplicación sin conexión y sin cuenta de Cloudflare:

```bash
npm ci
npm run dev:local
```

¿Encontraste un problema de seguridad? Repórtalo en privado, como explica [SECURITY.md](SECURITY.md).

## Licencia

Licencia MIT, consulta [LICENSE](LICENSE). Sin afiliación con Cloudflare.
