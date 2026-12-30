// Spanish for `web-text.ts`: neutral Latin American, "tú", with the words the
// Spanish landing page uses. "simply" is always lowercase. A name on another
// app's screen stays as that screen shows it; "Ajustes" and "Equipo" are the
// dashboard's own Spanish labels (public/js/i18n.js).
import type { WebKey } from "./web-text";

export const webTextEs: Record<WebKey, string> = {
  "error.denied": "No se completó el inicio de sesión con Cloudflare. Inténtalo de nuevo.",
  "error.popupBlocked":
    "Tu navegador bloqueó la ventana de Cloudflare. Permite las ventanas emergentes en esta página e inténtalo de nuevo.",
  "error.expired": "Tu sesión de Cloudflare venció. Vuelve a iniciar sesión.",
  "error.signInFirst": "Primero inicia sesión en Cloudflare.",
  "error.accountsUnread":
    "Iniciaste sesión, pero no pudimos leer tus cuentas de Cloudflare. Intenta iniciar sesión otra vez.",
  "error.noAccount":
    "Con esta sesión de Cloudflare no hay una cuenta donde crear una memoria de simply. Crea o elige una cuenta de Cloudflare y vuelve a iniciar sesión.",
  "callback.done": "Ya iniciaste sesión. Puedes cerrar esta ventana y volver a simply.",
  "callback.denied": "No se completó el inicio de sesión. Puedes cerrar esta ventana y volver a simply.",

  "error.choosePassword": "Primero elige una contraseña.",
  "error.shortPassword": "Usa al menos {count} caracteres.",
  "error.existing":
    "Encontramos la memoria de simply que ya tienes. Conéctate con su contraseña o con un token de acceso del equipo.",
  "existing.another": "Usar otra cuenta de Cloudflare",
  "existing.anotherHow":
    "Vas a iniciar sesión de nuevo. En la página de Cloudflare, selecciona “Edit” para elegir otra cuenta y luego “Authorize”.",
  "existing.oneAccount":
    "Si solo ves una cuenta, cierra la sesión de Cloudflare en este navegador y vuelve a intentarlo con otro usuario.",
  "error.conflict":
    "Esta cuenta de Cloudflare ya tiene {resource} con el nombre que necesita este instalador. No se cambió nada. Elige otra cuenta o vuelve atrás.",
  "resource.memoryStorage": "un almacenamiento de recuerdos",
  "resource.smartSearch": "un índice de búsqueda inteligente",
  "resource.webApp": "una aplicación web",
  "error.stopped":
    "La instalación se detuvo mientras creábamos tu memoria de simply. {detail} Vuelve a iniciar sesión para continuar donde se quedó.",
  "error.sentence": "{message}.",
  "error.browser": "No pudimos descargar lo necesario. Revisa tu conexión.",
  "error.notAnswering": "Tu nueva memoria de simply todavía no responde.",
  "error.couldNotSave": "Tu nueva memoria de simply no pudo guardar un recuerdo de prueba.",
  "error.teamModeOff": "Tu memoria de simply está instalada, pero no se pudo activar el modo equipo.",
  "error.downloadMissing": "Falta la descarga de la memoria de simply",

  "cloudflare.said": "Cloudflare respondió: “{message}”",
  "cloudflare.refused": "Cloudflare rechazó el inicio de sesión",
  "cloudflare.unreachable": "No se pudo contactar a Cloudflare",
  "cloudflare.missing": "Cloudflare no devolvió {what}",
  "cloudflare.accountList": "la lista de cuentas",
  "cloudflare.webAddress": "la dirección web",
  "cloudflare.database": "la base de datos",
  "cloudflare.keyValueStore": "el almacén de clave-valor",
  "cloudflare.searchSettings": "la configuración del índice de búsqueda",
  "cloudflare.uploadSession": "la sesión de carga",
  "cloudflare.uploadToken": "el token de carga",
  "cloudflare.uploadUnfinished": "Cloudflare no terminó la carga",

  "error.searchFailed":
    "No pudimos buscar en esta cuenta de Cloudflare en este momento. Pega la dirección de tu simply.",
  "error.noWebAddress":
    "No encontramos una dirección web en esta cuenta de Cloudflare. Pega la dirección de tu simply.",
  "error.emptyPassword": "Escribe la contraseña de simply o el token de acceso del equipo que viene en tu invitación.",
  "error.wrongPassword":
    "Esa contraseña o ese token de acceso del equipo no funciona con esta memoria de simply. Revisa la invitación o la contraseña e inténtalo de nuevo.",
  "error.notASimply":
    "No encontramos una memoria de simply en esa dirección. Revisa el enlace de tu invitación o la dirección de tu panel e inténtalo de nuevo.",
  "error.unreachable":
    "No pudimos conectarnos a esa dirección. Revísala, revisa tu conexión a internet e inténtalo de nuevo.",
  "error.badAddress":
    "Esa no parece una dirección web completa. Pega la dirección completa desde tu otra computadora o desde la invitación del equipo.",
  "error.http":
    "Esa dirección empieza con http, no con https. Tu contraseña viajaría sin cifrar. Revisa la dirección: debe empezar con https://.",
  "error.teamMode": "No pudimos activar el modo equipo. Revisa tu conexión e inténtalo de nuevo.",
  "error.notConnected": "No hay ninguna memoria de simply conectada.",

  "error.notInAccount":
    "No encontramos esta memoria de simply en la cuenta de Cloudflare con la que iniciaste sesión. Inicia sesión en la cuenta donde está. Si alguien te invitó a su equipo, pídele un nuevo token de acceso.",
  "error.notResettable":
    "Esta página solo puede restablecer una memoria de simply con una dirección como mempal.tu-nombre.workers.dev. Si la tuya es distinta, abre el Worker de tu memoria de simply en el panel de Cloudflare, ve a Settings y luego a Variables and Secrets, edita AUTH_TOKEN, escribe tu nueva contraseña como valor y elige Deploy. Después vuelve y conéctate con ella.",
  "error.loadFailed": "No pudimos cargar lo necesario. Revisa tu conexión.",
  "error.notAllowed":
    "Cloudflare no permitió el cambio. Vuelve a iniciar sesión con la cuenta donde está esta memoria de simply.",
  "error.cloudflareUnreachable": "No pudimos conectarnos a Cloudflare. Revisa tu conexión.",
  "error.notAccepted": "Tu memoria de simply todavía no acepta la nueva contraseña.",
  "reset.member":
    "¿Te uniste al equipo de otra persona? Aquí no puedes restablecerla. Pídele un nuevo token de acceso a quien te invitó.",

  "preview.bar": "Vista previa: no se instala nada",
  "preview.noDashboard": "Vista previa: no hay un panel que abrir, porque no se instaló nada.",
  "preview.details": "No se instaló nada, así que no hay un panel que abrir. Los enlaces que ves aquí son de ejemplo.",
  "preview.password": "Vista previa: lo que escribes se queda en esta página. No se guarda ni se envía.",
  "preview.account": "Cuenta de ejemplo {n}",
  "preview.stopped": "La instalación se detuvo mientras creábamos tu memoria de simply. Inténtalo de nuevo.",
  "preview.enterAddress": "Escribe la dirección de tu memoria de simply.",
  "preview.notAllowed": "Cloudflare no permitió el cambio.",

  "language.label": "Idioma",
  "links.inSettings": "La dirección de tu simply y tu enlace de conexión siempre están en los Ajustes de tu panel.",
  "links.show": "Ver mis enlaces",
  "credit.license": "Con licencia MIT",
  "credit.notAffiliated": ". Sin afiliación con Cloudflare.",

  "guide.intro": "Empieza con la app que más usas. Conectar te muestra cada paso.",
  "guide.personalAgents": "Agentes personales",
  "guide.codingTools": "Agentes de programación",
  "guide.notReady": "Aún no disponibles",
  "guide.unconfirmed": "Sin confirmar",
  "guide.unsupported": "Aún no compatible",
  "guide.markedWorking": "Marcaste que funciona",
  "guide.coveredBy": "Incluido con {app}",
  "guide.started": "En curso",
  "guide.notStarted": "Sin empezar",
  "guide.close": "Cerrar",
  "guide.showSteps": "Ver pasos",
  "guide.continue": "Continuar",
  "guide.connect": "Conectar",
  "guide.howTo": "Cómo conectar {app}",
  "guide.goToStep": "Ir al paso {n}",
  "guide.step": "Paso {n}: ",
  "guide.stepDone": "Paso {n}, listo: ",
  "guide.textToCopy": "Texto para copiar",
  "guide.copyAgain": "{copied}. Copiar otra vez",
  "guide.copyFailed": "No se pudo copiar. Selecciona el texto de arriba y cópialo tú.",
  "guide.next": "Listo, siguiente paso",
  "guide.works": "Sí, funciona",
  "guide.saidWorks": "Marcaste que {app} funciona.",
  "guide.didItReply": "¿Te respondió con esa frase y un ID?",
  "guide.didItReplyNote":
    "Entonces {app} ya puede guardar y leer en tu memoria de simply. Si no encuentra simply, vuelve al paso {n} y comprueba que iniciaste sesión.",
  "guide.startAgain": "Dejó de funcionar, empezar de nuevo",

  "step.copyLink": "Copia tu enlace de simply.",
  "step.copyLinkButton": "Copiar enlace",
  "step.signIn":
    "Se abre la página de inicio de sesión de simply. Escribe ahí tu contraseña de simply y selecciona **Connect**.",
  "step.signInNote":
    "El campo dice “Bearer token”. Es la contraseña que elegiste para simply. Si te uniste al equipo de alguien, usa tu token de acceso del equipo.",
  "step.tryIt": "Copia este mensaje y envíalo {where}.",
  "step.tryItNote": "Si la app pide permiso para usar simply, acéptalo.",
  "step.tryItButton": "Copiar mensaje",
  "step.tryItMessage":
    'Usa {connection} para recordar esto: "{app} está conectado a mi memoria de simply." Luego vuelve a leer ese recuerdo desde simply y muéstrame su texto y su ID.',
  "step.inCode": "{name} (el servidor “{server}”)",
  "step.typeName": "Escribe **{name}** como nombre.",
  "step.typeNameNote": "Puedes usar la misma palabra si pide una descripción.",
  "step.inNameField": "En **{field}**, escribe **{name}**.",
  "step.inUrlField": "En **Server URL**, pega el enlace.",

  "chat.prompt1":
    "Conéctate a simply, mi memoria privada, y úsala como memoria compartida de ahora en adelante. Es un servidor MCP remoto (Streamable HTTP): {link}",
  "chat.prompt2":
    "Si puedes agregar un servidor MCP por tu cuenta, agrégalo con inicio de sesión OAuth. Si no, conéctate directamente por HTTP: lee los metadatos OAuth del servidor en {metadata}, registra un cliente con la redirección http://localhost:8976/callback, usa PKCE S256 y envíame el enlace de inicio de sesión. Voy a iniciar sesión en mi navegador. Si después la página no carga, pegaré aquí su dirección completa para que tomes el código y termines.",
  "chat.prompt3":
    "Nunca me pidas mi contraseña de simply. Guarda los tokens de forma privada y renuévalos cuando venzan.",
  "chat.prompt4":
    "Después muestra la lista de herramientas, guarda un recuerdo corto de prueba, vuelve a leerlo y dime si funcionó. Si no puedes hacer esta conexión, dilo claramente.",
  "chat.untested": "Aún no lo probamos con {app}. Si {app} dice que no puede conectarse, por ahora no funcionará.",
  "chat.copy": "Copia este texto y pégalo directamente en el chat.",
  "chat.copyButton": "Copiar texto",
  "chat.signIn":
    "Abre el enlace de inicio de sesión que te envía {app}. Se abre la página de inicio de sesión de simply. Escribe ahí tu contraseña de simply y selecciona **Connect**.",
  "chat.signInNote": "Nunca escribas tu contraseña en el chat. {note}",
  "chat.pasteBack":
    "Si el navegador termina en una página que no carga, es normal. Copia la dirección completa de esa página y pégala en el chat.",
  "chat.pasteBackNote": "Si {app} dice que ya está conectado, omite este paso.",
  "where.app": "a {app}",

  "chatgpt.before":
    "Usa ChatGPT en un navegador web. La página de ayuda de OpenAI ofrece esto en los planes Business, Enterprise y Edu, donde es posible que un administrador tenga que permitirlo. Si no encuentras “Add custom MCP server”, tu cuenta no lo tiene.",
  "chatgpt.open": "Abre Plugins en ChatGPT.",
  "chatgpt.openButton": "Abrir ChatGPT",
  "chatgpt.add": "Selecciona el botón de más (+) y luego **Add custom MCP server**.",
  "chatgpt.paste": "En **Connection**, pega el enlace donde pide la URL del servidor.",
  "chatgpt.oauth": "Donde pregunta por la autenticación, elige OAuth.",
  "chatgpt.warning": "Lee la advertencia y selecciona **I understand and want to continue**.",
  "chatgpt.create": "Selecciona **Create as a plugin**.",
  "chatgpt.install": "Instala el nuevo plugin {name} si ChatGPT aún no lo hizo.",
  "chatgpt.where": "en una conversación nueva. Primero escribe @ y selecciona {name}",
  "dots.before": "Dots usa los plugins de tu cuenta de ChatGPT, así que simply se agrega en ChatGPT. {rest}",
  "dots.where": "a tu dot",
  "dots.shared": "Dots y ChatGPT comparten los mismos plugins.",

  "claude.before":
    "El plan Free de Claude permite un conector personalizado. En un plan Team o Enterprise, primero tiene que agregarlo un Owner de tu organización.",
  "claude.open": "Abre Connectors en Claude.",
  "claude.openButton": "Abrir Claude",
  "claude.add": "Selecciona **Add** y luego **Add custom connector**.",
  "claude.paste": "Pega el enlace donde pide la URL del servidor y selecciona **Continue**.",
  "claude.name": "Revisa el nombre. Si el campo está vacío, escribe **{name}**.",
  "claude.detected": "Donde pregunta cómo iniciar sesión, deja la opción marcada como **Detected**.",
  "claude.detectedNote": "Si no hay ninguna marcada, elige **OAuth** o **Sign in now**, la que veas.",
  "claude.confirm": "Selecciona **Add**.",
  "claude.connect": "Si {name} muestra un botón **Connect**, selecciónalo.",
  "claude.where": "en un chat nuevo de Claude",
  "duet.before":
    "Claude Duet usa los conectores de tu cuenta de Claude, así que simply se agrega en Claude. {rest}",
  "duet.shared": "Claude Duet usa los conectores que configuras en Claude.",

  "grok.before":
    "Necesitas la app de escritorio de Grok Bot. La app del teléfono no puede agregar una conexión por enlace.",
  "grok.open": "En la app de escritorio de Grok Bot, elige **Connect apps** en la barra lateral.",
  "grok.add": "Abajo, elige **Add a custom connector**.",
  "grok.type": "En **Type**, elige **Remote HTTPS**.",
  "grok.urlNote": "Deja vacío **OAuth Client ID**.",
  "grok.save": "Elige **Add plugin**.",
  "grok.authenticate": "Abre {name} en **Connect apps**. Si muestra **Needs auth**, elige **Authenticate**.",
  "grok.where": "a tu Bot. Primero escribe @ y elige {name}",

  "manus.before":
    "Manus no documenta todos los botones de esta pantalla, así que algún nombre puede variar un poco.",
  "manus.open": "Abre Connectors en Manus.",
  "manus.openButton": "Abrir Manus",
  "manus.add": "Selecciona **Create** y luego la opción para agregar un servidor MCP por URL.",
  "manus.oauth": "Si pregunta por la autenticación, elige OAuth.",
  "manus.save": "Guarda el nuevo servidor.",
  "manus.where": "en una tarea nueva de Manus",

  "code.add": "Copia el comando que agrega simply.",
  "code.paste": "Abre una terminal, pega el comando y presiona Enter.",
  "code.signIn": "Copia el comando para iniciar sesión y ejecútalo de la misma forma.",
  "code.signInIfNeeded":
    "Si no se abrió una página de inicio de sesión, copia este comando y ejecútalo de la misma forma.",
  "code.copyCommand": "Copiar comando",
  "code.settings": "Copia la configuración de simply.",
  "code.copySettings": "Copiar configuración",
  "code.file": "Abre el archivo **{file}**, pega la configuración y guarda.",
  "code.fileNote":
    "Si el archivo no existe, créalo. Si ya tiene otros servidores, agrega solo la parte de “{server}” junto a ellos.",
  "code.where": "en una sesión nueva de {app}",
  "cursor.signIn": "En Cursor, abre **Customize** en la barra lateral, busca {server} e inicia sesión.",
  "cursor.where": "en un chat nuevo de Cursor",
  "devin.find": "En Devin, abre **Customize**, luego **MCPs**, y busca {server} en **This computer**.",
  "devin.authenticate": "Si muestra **Needs authentication**, haz clic en **Authenticate**.",
  "instinct.reason": "Instinct no ofrece una forma de agregar tu propia conexión.",
};
