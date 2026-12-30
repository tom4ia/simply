// Spanish for the shared screens: neutral Latin American, "tú", with the words
// the Spanish landing page uses. Only the web target shows it, so where the web
// has its own English line (`web-en.ts`) this is the Spanish of that one.
import type { Messages } from "./types";

export const es: Messages = {
  common: {
    continue: "Continuar",
    back: "Atrás",
    copy: "Copiar",
    copied: "Copiado ✓",
    copyBoth: "Copiar ambos",
    copyLink: "Copiar enlace",
    copyAddress: "Copiar dirección",
    connect: "Conectar",
    connecting: "Conectando…",
    connected: "Conectado ✓",
    openSettings: "Abrir configuración",
    emailDetails: "Enviarme estos datos por correo",
    notNow: "Ahora no",
    tryAgain: "Intentar de nuevo",
    checking: "Comprobando…",
    ready: "Listo",
    notFound: "No encontrado",
    demoMode: "Modo de demostración",
    appTitle: "simply",
    continueToCloudflare: "Continuar a Cloudflare",
    continueToConnectionDetails: "Terminar",
    trySetupAgain: "Reintentar la instalación",
    skipUpdateForNow: "Omitir la actualización por ahora",
  },
  settings: {
    title: "Ajustes",
    language: "Idioma",
    languageDesc: "Elige cómo se muestra la app de simply en esta computadora.",
    english: "English",
    italian: "Italiano",
  },
  settingsPanel: {
    title: "Ajustes avanzados",
    lede: "Cómo recuerda y recupera tu memoria de simply. Los cambios se aplican a tu próxima búsqueda.",
    sectionRecall: "Recuperar",
    sectionRemember: "Recordar",
    sectionHistory: "Historial y papelera",
    sectionAi: "IA",
    sectionMatching: "Coincidencias",
    custom: "Personalizado",
    customNote:
      "Estos valores se definieron fuera de la app y no corresponden a ninguna opción. Si eliges un nivel abajo, se reemplazan.",
    historyReadOnly:
      "Solo el propietario de la memoria de simply o un administrador puede cambiar cuánto tiempo se guardan los recuerdos en la papelera o cuántas versiones se conservan.",
    historyLede:
      "La nueva duración de la papelera se aplica en la próxima limpieza, normalmente por la noche. El nuevo número de versiones se aplica a cada recuerdo la próxima vez que cambie: si lo bajas, se eliminan las versiones más antiguas; si lo subes, no vuelven las que ya se eliminaron.",
    reset: "Restablecer valor predeterminado",
    save: "Guardar cambios",
    cancel: "Cancelar",
    unsaved: "{count} cambios sin guardar",
    unsavedOne: "1 cambio sin guardar",
    saving: "Guardando…",
    saved: "Guardado",
    loadFailed: "No pudimos cargar los Ajustes avanzados. Cierra esta ventana e inténtalo de nuevo.",
    recency: {
      label: "Cuánto pesan más los recuerdos recientes que los antiguos",
      desc: "Los recuerdos antiguos pierden terreno poco a poco frente a los nuevos. Esto define qué tan rápido lo pierden y cuánta protección reciben los recuerdos importantes y ya asentados.",
      levels: {
        timeless: {
          name: "Atemporal",
          notice:
            "La antigüedad casi no importa. Es útil si tu memoria de simply es sobre todo material de consulta que quieres encontrar sin importar cuándo lo guardaste.",
        },
        balanced: {
          name: "Equilibrado",
          notice:
            "El valor predeterminado. Lo reciente gana los empates, pero una buena coincidencia antigua supera a una nueva más débil.",
        },
        recent_first: {
          name: "Primero lo reciente",
          notice:
            "Dominan los recuerdos nuevos. Es útil para trabajo que cambia rápido, a costa de esconder el contexto más antiguo.",
        },
      },
    },
    variety: {
      label: "Variedad en los resultados",
      desc: "Cuando varios recuerdos dicen casi lo mismo, simply puede devolverlos todos o repartir los resultados.",
      levels: {
        focused: { name: "Enfocado", notice: "Las coincidencias más cercanas, aunque algunas se repitan." },
        balanced: { name: "Equilibrado", notice: "El valor predeterminado." },
        varied: {
          name: "Variado",
          notice:
            "Una mezcla más amplia de recuerdos distintos. Algunas coincidencias muy cercanas quedan fuera para hacer lugar.",
        },
      },
    },
    connections: {
      label: "Hasta dónde seguir las conexiones",
      desc: "Más allá de las coincidencias directas, simply puede recorrer los vínculos entre recuerdos y traer lo que está conectado.",
      levels: {
        off: { name: "Desactivado", notice: "Solo coincidencias directas." },
        nearby: { name: "Cercanas", notice: "Un paso más allá. Muestra contexto evidente que no buscaste." },
        extended: {
          name: "Ampliadas",
          notice: "Dos pasos más allá. Más contexto y, a veces, algo que te parecerá rebuscado.",
        },
      },
    },
    detail: {
      label: "Cuánto detalle se devuelve",
      desc: "Define cuánto de cada recuerdo se envía a tu asistente.",
      levels: {
        compact: {
          name: "Compacto",
          notice: "Fragmentos cortos. Deja más espacio en la ventana de contexto de tu asistente.",
        },
        standard: {
          name: "Estándar",
          notice: "El valor predeterminado. Texto completo de las mejores coincidencias y fragmentos del resto.",
        },
        full: {
          name: "Completo",
          notice: "Más de cada recuerdo. Las mejores respuestas, con bastante más contexto usado.",
        },
      },
    },
    duplicates: {
      label: "Bloquear lo que está casi duplicado",
      desc: "Cuando ya hay algo muy parecido, simply puede bloquear lo nuevo o guardarlo con una marca.",
      note: "Se aplica a lo que guardes a partir de ahora. No afecta los duplicados que ya están en tu memoria de simply.",
      levels: {
        permissive: { name: "Permisivo", notice: "Se guarda casi todo. Las repeticiones se acumulan." },
        standard: {
          name: "Estándar",
          notice: "El valor predeterminado. Se bloquea lo casi idéntico y se marca lo parecido.",
        },
        strict: {
          name: "Estricto",
          notice: "Bloquea mucho. A veces rechaza una actualización real de algo que ya guardaste.",
        },
      },
    },
    compression: {
      label: "Comprimir recuerdos antiguos",
      desc: "Cada noche, los recuerdos antiguos que casi no usas pueden resumirse para que la búsqueda siga siendo precisa.",
      note: "Se aplica desde esta noche. Los recuerdos ya comprimidos se quedan así.",
      levels: {
        conservative: {
          name: "Conservador",
          notice: "Protege más. Tu memoria de simply crece y las búsquedas se vuelven más lentas poco a poco.",
        },
        standard: {
          name: "Estándar",
          notice:
            "El valor predeterminado. Los recuerdos importantes o que usas con frecuencia nunca se comprimen.",
        },
        aggressive: {
          name: "Intenso",
          notice:
            "Comprime antes. Tu memoria de simply ocupa menos, y el detalle de los recuerdos antiguos se pierde en el resumen.",
        },
      },
    },
    trash: {
      label: "Cuánto tiempo esperan en la papelera los recuerdos olvidados",
      desc: "Un recuerdo olvidado pasa por la papelera antes de eliminarse para siempre, para que puedas recuperarlo si querías conservarlo.",
      levels: {
        short: { name: "1 semana", notice: "Se elimina para siempre a los 7 días." },
        standard: { name: "2 semanas", notice: "El valor predeterminado. Se elimina para siempre a los 14 días." },
        long: { name: "1 mes", notice: "Se elimina para siempre a los 30 días." },
        extended: { name: "3 meses", notice: "Se elimina para siempre a los 90 días." },
      },
    },
    versions: {
      label: "Cuántos cambios se conservan por recuerdo",
      desc: "simply conserva las versiones anteriores de un recuerdo para poder deshacer una edición. Las más antiguas se eliminan a medida que llegan nuevas.",
      levels: {
        brief: { name: "10", notice: "Se conservan los últimos 10 cambios de un recuerdo." },
        standard: {
          name: "20",
          notice: "El valor predeterminado. Se conservan los últimos 20 cambios de un recuerdo.",
        },
        extended: { name: "50", notice: "Se conservan los últimos 50 cambios de un recuerdo." },
      },
    },
    model: {
      label: "Qué modelo de IA usar",
      desc: "Se usa para ordenar, resumir y detectar contradicciones en tus recuerdos. No se usa para la búsqueda ni para las ideas que la memoria de simply extrae entre recuerdos, que tienen su propio modelo abajo. Todos estos modelos funcionan en tu propia cuenta de Cloudflare.",
      sizeNote:
        "Los modelos más grandes escriben mejores resúmenes y gastan más neuronas. Los más pequeños son más rápidos y baratos.",
      neuronsNote:
        "Las neuronas son la unidad de uso de IA de Cloudflare. Tu plan incluye una cantidad diaria.",
    },
    insightModel: {
      label: "Qué modelo de IA extrae ideas",
      desc: "Se usa solo cuando la memoria de simply compara dos recuerdos y escribe una idea sobre cómo se conectan. El modelo de arriba se encarga de ordenar, resumir y detectar contradicciones.",
      sizeNote:
        "Los modelos más grandes extraen mejores ideas y gastan más neuronas. Los más pequeños son más rápidos y baratos.",
      defaultNote:
        "Comparar dos recuerdos es más difícil que resumir uno, así que aquí el valor predeterminado es un modelo más grande que el de arriba. Como la comparación es corta, cuesta más o menos lo mismo.",
    },
    migration: {
      lede: "Cómo lee tu memoria de simply tus recuerdos y cómo los relaciona con lo que pides.",
      label: "Cómo se leen tus recuerdos",
      desc: "Cada recuerdo se lee una vez, al guardarlo, y las búsquedas se comparan con esa lectura. Otro lector puede ser más preciso, pero antes hay que volver a leer todo lo que ya guardaste.",
      entries: "{entries} recuerdos guardados; hay que volver a leerlos todos.",
      entriesOne: "1 recuerdo guardado; hay que volver a leerlo.",
      entriesNone: "Todavía no hay recuerdos guardados, así que no hay nada que volver a leer.",
      pickLabel: "Cómo leer tus recuerdos",
      inUse: "{name} (en uso ahora)",
      unknownValue: "Aún no se sabe",
      storageWarning:
        "Esto es más de lo que admite una cuenta gratuita de Cloudflare para una memoria de simply como la tuya. Durante la reconstrucción se conservan los datos de búsqueda antiguos y los nuevos para que puedas cambiar de opinión. En ese momento se acabaría el espacio y empezarían a fallar los recuerdos nuevos. Una opción menos detallada, o un plan de pago de Cloudflare, lo evita.",
      pickNote:
        "Leer con más detalle da coincidencias más precisas. Cada opción dice lo que cuesta. Todas funcionan en tu propia cuenta de Cloudflare.",
      levels: {
        standard: {
          name: "Estándar",
          notice:
            "La que menos usa tu cantidad diaria de IA entre las opciones en inglés, y la más rápida de reconstruir. Suficiente para la mayoría de las búsquedas.",
        },
        finer: {
          name: "Más detalle",
          notice:
            "Capta mejor de qué trata cada recuerdo y ordena mejor lo que casi coincide. Usa más de tu cantidad diaria de IA.",
        },
        finest: {
          name: "Máximo detalle",
          notice:
            "Las coincidencias más precisas, y la opción en inglés que más usa tu cantidad diaria de IA y tu almacenamiento.",
        },
        multilingual: {
          name: "Multilingüe",
          notice:
            "Lee recuerdos en más de 100 idiomas, con un detalle parecido al Máximo. Las tres opciones de arriba están ajustadas solo para inglés. Usa menos cantidad diaria de IA que Estándar y el mismo almacenamiento que Máximo detalle.",
        },
      },
      sameAsCurrent: "Es la que usas ahora. No hay nada que hacer.",
      dirtyNote: "Primero guarda o cancela tus otros cambios.",
      startButton: "Reconstruir con esta",
      confirmTitle: "Antes de empezar",
      confirmLead: "La búsqueda estará incompleta hasta que esto termine.",
      confirmBody:
        "Tus recuerdos están a salvo: solo se reconstruye lo que tu memoria de simply usa para buscar.",
      point1: "Los recuerdos que aún no se han vuelto a leer no aparecerán en los resultados.",
      point2: "Usa tu cantidad diaria de IA y se pausa por el resto del día si se acaba.",
      point3: "{chunks} partes por volver a leer: unas {rounds} rondas, una tras otra.",
      point4: "No se elimina nada hasta que, al final, decidas liberar los datos de búsqueda antiguos.",
      targetLine: "Cambiar a: {name}",
      modelLine: "Modelo: {name}",
      confirmButton: "Sí, reconstruir",
      cancelButton: "Ahora no",
      startingTitle: "Preparando todo",
      startingBody:
        "Estamos configurando la nueva forma de leer tus recuerdos y conectándola a tu memoria de simply. Tarda uno o dos minutos. Deja esta ventana abierta.",
      runningTitle: "Volviendo a leer tus recuerdos",
      runningBody:
        "La búsqueda está incompleta hasta que esto termine. Deja esta ventana abierta, o pausa y vuelve después. En ambos casos no se pierde nada de lo ya leído. El total puede subir si guardas algo nuevo mientras tanto.",
      pauseButton: "Pausar por ahora",
      pausing: "Se pausará después de esta ronda…",
      pausedTitle: "En pausa",
      pausedBody:
        "Todo lo que ya se volvió a leer está guardado. La búsqueda sigue incompleta hasta que continúes, y continuar no cuesta nada por lo que ya está hecho.",
      progress: "{done} de {total} recuerdos leídos de nuevo",
      progressPending: "En proceso…",
      skipped:
        "Recuerdos que aún no se pudieron volver a leer: {failed}. Se intentará otra vez mientras esto continúa.",
      stalledTitle: "En pausa por hoy",
      stalledBody:
        "Se acabó la cantidad de IA de hoy. Todo lo hecho está guardado, y retomarlo no cuesta nada por lo que ya está hecho. Vuelve mañana o cuando se renueve tu cantidad.",
      stalledFailingTitle: "Un recuerdo está bloqueando la reconstrucción",
      stalledFailingBody:
        "El mismo recuerdo falla una y otra vez, así que la última ronda no avanzó. Esperar no lo cambia: el próximo intento haría exactamente lo mismo. Inténtalo de nuevo por si fue algo pasajero, o empieza de cero para olvidar el avance y leer todo desde el principio.",
      resumeButton: "Continuar",
      startOverButton: "Mejor empezar de cero",
      startOverNote:
        "Empezar de cero vuelve a leer todos los recuerdos, incluso los ya leídos, y gasta tu cantidad de IA por segunda vez en ese trabajo.",
      resettingTitle: "Empezando de cero",
      resettingBody:
        "Borramos el registro de lo que ya se leyó y volvemos a empezar desde tu primer recuerdo.",
      interruptedTitle: "Una reconstrucción quedó sin terminar",
      interruptedBody:
        "Una reconstrucción se detuvo a medias: {done} de {total} listos. La búsqueda sigue incompleta hasta que termine, y continuar no cuesta nada por lo que ya está hecho.",
      failedTitle: "La reconstrucción se detuvo",
      failedBody:
        "Tus recuerdos están intactos y todo lo que ya se volvió a leer está guardado. Al continuar, sigue donde se detuvo. No empieza de cero.",
      stuckTitle: "La reconstrucción dejó de avanzar",
      stuck:
        "No se perdió nada, y todo lo que ya se volvió a leer está guardado. Intentarlo de nuevo en unos minutos suele resolverlo; si no, empieza de cero.",
      doneTitle: "Todos tus recuerdos se volvieron a leer",
      doneBody:
        "La búsqueda está completa otra vez, y tu memoria de simply ya relaciona los recuerdos de la nueva forma.",
      changeAgain: "Cambiar esto otra vez",
      freeLabel: "Liberar los datos de búsqueda antiguos",
      freeDesc:
        "Los datos de búsqueda de antes de la reconstrucción siguen ocupando espacio. Tus recuerdos no se tocan: solo se eliminan los datos de búsqueda que tu memoria de simply ya no usa. Es el único paso de aquí que no se puede deshacer.",
      freeButton: "Liberar los datos antiguos",
      freeConfirm: "Sí, liberarlos. Sé que no se puede deshacer",
      freeKeep: "Conservarlos por ahora",
      freeing: "Liberando los datos de búsqueda antiguos",
      freeingBody: "Esto tarda solo un momento.",
      freedTitle: "Todo listo",
      freedBody:
        "Tu memoria de simply lee y relaciona tus recuerdos de la nueva forma, y los datos de búsqueda antiguos ya no están. No cambió nada más.",
      loading: "Comprobando cómo se leen tus recuerdos…",
      loadFailed: "No pudimos comprobar tus ajustes de búsqueda en este momento. Inténtalo de nuevo en un rato.",
      barRunning:
        "Volviendo a leer tus recuerdos: {done} de {total} listos. Los demás ajustes están bloqueados hasta que termine.",
      barWorking: "Trabajando en tu memoria de simply. Los demás ajustes están bloqueados hasta que termine.",
    },
  },
  steps: {
    navLabel: "Pasos de la instalación",
    start: "Inicio",
    protect: "Contraseña",
    signIn: "Iniciar sesión",
    find: "Buscar",
    connect: "Conectar",
    build: "Crear",
    tools: "Apps",
    details: "Final",
    backTo: "Volver a {step}",
    locked: "Este paso ya está hecho. No se puede volver a él.",
    compact: "Paso {n} de {total}",
  },
  value: {
    statSetup: "Sin descargas",
    statCost: "Gratis y de código abierto",
    statData: "Tus datos, en tu cuenta",
  },
  welcome: {
    title: "Configura tu memoria de simply",
    lede: "Una sola memoria privada para las apps de IA que elijas. Vive en una cuenta de Cloudflare que controlas tú.",
    getStarted: "Crear una memoria de simply",
    alreadyHave: "Conectar una memoria de simply que ya tengo",
    footnote: "Empieza gratis · Tus datos se quedan en la cuenta de Cloudflare que elijas",
  },
  audience: {
    title: "¿La usarás por tu cuenta o con un equipo?",
    lede: "Elige cómo piensas usar esta nueva memoria de simply. Si te invitaron al equipo de otra persona, vuelve atrás y elige “Conectar una memoria de simply que ya tengo”.",
    justMe: "Solo yo",
    aTeam: "Crear una memoria de simply para un equipo",
    existingTitle: "¿Usarás esta memoria de simply con un equipo?",
    existingLede:
      "Puedes convertirla en una memoria de simply para un equipo. Cada persona tiene recuerdos privados y elige qué compartir con el equipo. Si eliges un equipo, puedes invitar a las personas después desde el panel.",
    existingFootnote:
      "Esta elección es permanente en cuanto alguien se une al equipo. Los recuerdos personales que ya tienes siguen siendo privados.",
    footnote:
      "En una memoria de simply para un equipo, cada persona tiene su propio acceso y sus recuerdos privados. Cada quien elige qué recuerdos compartir con el equipo.",
    ownerNote:
      "La persona dueña de la cuenta de Cloudflare técnicamente puede abrir la base de datos y leer todo lo que contiene, incluidos los recuerdos privados.",
  },
  connectExisting: {
    title: "Conéctate a una memoria de simply",
    lede: "Pega la dirección web de simply y luego escribe su contraseña o el token de acceso del equipo que viene en tu invitación.",
    addressPlaceholder: "Dirección de simply (pega el enlace)",
    passwordPlaceholder: "Contraseña o token del equipo",
    connect: "Conectar",
    footnote:
      "Encuentra la dirección en tu invitación o en la barra de direcciones del navegador cuando tienes abierto tu panel.",
    chooseLede:
      "Elige cómo conectarte. Si es tu propia memoria de simply, podemos buscarla en tu cuenta de Cloudflare. Si te invitaron a un equipo, usa la dirección y el token de acceso de tu invitación.",
    signInButton: "Buscar mi memoria de simply en Cloudflare",
    signInHint: "Úsalo solo si la memoria de simply está en tu propia cuenta de Cloudflare.",
    signInFootnote:
      "Si configuraste tú la memoria de simply, Cloudflare nos permite buscar su dirección. Cloudflare se encarga del inicio de sesión; simply nunca ve tu contraseña de Cloudflare. Si alguien te invitó a su equipo, no necesitas una cuenta de Cloudflare: elige “Tengo una dirección o un token de acceso del equipo”.",
    manualButton: "Tengo una dirección o un token de acceso del equipo",
    accountPickerTitle: "¿En qué cuenta de Cloudflare buscamos?",
    accountPickerLede: "Elige la cuenta donde creaste tu memoria de simply.",
    searchingTitle: "Buscando tu memoria de simply",
    searchingLede: "Estamos buscando en esta cuenta de Cloudflare. Puede tardar hasta un minuto.",
    searchingStep: "Buscando memorias de simply en esta cuenta",
    pickTitleOne: "¿Es esta la memoria de simply que quieres conectar?",
    pickTitleMany: "¿Qué memoria de simply quieres conectar?",
    pickLedeOne: "Elígela para continuar o escribe la dirección de una invitación.",
    pickLedeMany: "Elige la memoria de simply a la que quieres conectarte.",
    noneFound:
      "No encontramos una memoria de simply en esa cuenta de Cloudflare. Puede estar en otra cuenta, usar otra dirección web o ser de un equipo que te invitó. Pega abajo la dirección que te dieron.",
    unlockTitle: "Escribe tus datos de acceso",
    unlockLede:
      "Usa la contraseña de esta memoria de simply o el token de acceso del equipo que viene en tu invitación.",
    lostPassword: "¿Olvidaste tu contraseña?",
    memberTokenHelp: "Soy parte de un equipo. Quiero pedir un token nuevo",
    memberTokenHelpTitle: "Pide un token nuevo a quien administra tu equipo",
    memberTokenHelpLede:
      "Un token reemplazado, o una cuenta suspendida o eliminada, no se puede reparar desde aquí. Pide uno nuevo a quien te invitó.",
  },
  password: {
    title: "Elige una contraseña",
    lede: "La usarás para conectar tus computadoras y apps de IA.",
    placeholder: "Contraseña (mín. 12 caracteres)",
    confirmPlaceholder: "Escribe otra vez la misma contraseña",
    generateTitle: "Generar una contraseña segura",
    tooShort: "Muy corta",
    checking: "Comprobando…",
    foundInBreaches: "Aparece en filtraciones",
    strong: "Muy segura",
    good: "Segura",
    easyToGuess: "Fácil de adivinar",
    breachHint:
      "Esta contraseña apareció en filtraciones de datos, así que no es seguro usarla aquí. Prueba con otra o deja que generemos una.",
    mismatch: "Todavía no coinciden.",
    notice: "Guárdala en un administrador de contraseñas. No podremos mostrártela después.",
    footnote: "La seguridad de la contraseña se comprueba en esta página.",
  },
  changePassword: {
    title: "Cambia tu contraseña",
    lede: "Eliges una nueva, la guardas y reemplaza a la anterior en todas partes. Tus recuerdos, tu dirección y tus herramientas de IA conectadas se conservan.",
    notice:
      "La contraseña anterior deja de funcionar en cuanto esto termina. Tus otras computadoras pedirán la nueva la próxima vez que las abras.",
    signInButton: "Iniciar sesión y continuar",
    signInFootnote:
      "Cloudflare se encarga del inicio de sesión, y simply nunca ve tu contraseña de Cloudflare. Usamos el acceso solo para esto y lo devolvemos enseguida.",
    waitingLede:
      "Termina de iniciar sesión en Cloudflare en la ventana que se acaba de abrir. Esta página continúa sola.",
    blockedTitle: "Ahora no se puede cambiar la contraseña",
    blockedBody:
      "Tu memoria de simply está reconstruyendo la forma en que lee tus recuerdos. Cambiar la contraseña a mitad de ese proceso puede detenerlo y hacer que un problema de contraseña parezca una reconstrucción fallida, así que hay que esperar a que termine.",
    blockedEscape:
      "Si no hay nada reconstruyéndose, quedó una reconstrucción sin terminar. Abre los Ajustes avanzados y continúala. Esto se desbloquea cuando termina. Empezar de cero también funciona, pero vuelve a leer todos los recuerdos desde el primero y tarda más.",
    blockedButton: "Abrir Ajustes avanzados",
    blockedMayBeLive:
      "Un intento anterior se envió a tu memoria de simply y nunca se confirmó, así que la contraseña de abajo puede ser la que ya funciona. Guárdala antes de cerrar esta ventana. Volver a intentarlo lo aclararía, pero hay que esperar a que termine la reconstrucción.",
    lostTitle: "Restablece tu contraseña de simply",
    lostLede:
      "Es la contraseña que elegiste para simply, no la de Cloudflare. Nadie puede consultarla, pero puedes reemplazarla. Tus recuerdos se conservan.",
    lostBodySignedIn:
      "Elige una contraseña nueva y luego inicia sesión en la cuenta de Cloudflare donde está tu memoria de simply. Así sabemos que es tuya.",
    lostBodySignIn:
      "Primero inicia sesión en Cloudflare para que encontremos tu memoria de simply. Después de elegir una contraseña nueva, iniciarás sesión una vez más para hacer el cambio.",
    lostNotice:
      "La contraseña anterior dejará de funcionar. Las apps que conectaste con tu enlace de simply e iniciando sesión siguen conectadas.",
    lostContinueButton: "Elegir una contraseña nueva",
    lostSignInButton: "Iniciar sesión con Cloudflare",
    pickBrainLedeOne: "Ponle una contraseña nueva, o vuelve y elige otra.",
    pickBrainLedeMany: "Elige la memoria cuya contraseña perdiste.",
    addressTitle: "¿Cuál es la dirección de tu memoria de simply?",
    addressLede:
      "No la encontramos en esa cuenta de Cloudflare. Escribe su dirección para ponerle una contraseña nueva.",
    addressLedeManual: "Escribe la dirección de la memoria de simply a la que quieres ponerle una contraseña nueva.",
    pickTitle: "Elige una contraseña nueva para simply",
    pickLede: "Reemplaza a la anterior. Nadie podrá mostrártela después, así que guarda tu propia copia.",
    generatedNote: "Generamos una segura para ti. Si prefieres elegir la tuya, escríbela encima.",
    pickNotice: "La contraseña anterior deja de funcionar en cuanto se aplica el cambio.",
    saveTitle: "Guarda tu contraseña nueva",
    saveLede: "Guarda una copia antes de continuar. Cuando cierres esta página, nada podrá volver a mostrártela.",
    passwordLabel: "Tu contraseña nueva",
    saveAdvice:
      "El mejor lugar es un administrador de contraseñas. Después, Cloudflare te pide iniciar sesión y hacemos el cambio.",
    saveConfirm: "Ya la guardé, iniciar sesión y cambiarla",
    saveBack: "Elegir otra",
    progressTitle: "Cambiando tu contraseña de simply",
    progressLede: "Normalmente tarda menos de dos minutos. Deja esta página abierta.",
    stepSend: "Configurando la contraseña nueva",
    stepConfirm: "Esperando a que tu memoria de simply la acepte",
    stepLocal: "Guardándola en esta computadora",
    doneTitle: "Tu contraseña cambió",
    doneTitleLost: "Tu contraseña de simply cambió",
    doneLede:
      "La contraseña nueva funciona. Tus recuerdos y la dirección de tu memoria de simply son los mismos.",
    doneNeedsHead: "Qué te pedirá la contraseña nueva",
    doneNeeds1: "Tu panel de simply, en cada navegador donde lo tenías abierto.",
    doneNeeds2: "La extensión del navegador y el plugin de Obsidian.",
    doneNeeds3: "El comando brain en una terminal.",
    doneNeeds4: "Cualquier app que configuraste pegando la contraseña.",
    doneKeptHead: "Qué sigue conectado",
    doneKept:
      "Las apps que conectaste con tu enlace de simply e iniciando sesión. Cada una tiene su propio acceso, así que siguen funcionando. Los tokens de acceso de los miembros del equipo también.",
    doneLeak:
      "Si otra persona sabía la contraseña anterior, las apps que haya conectado así también siguen conectadas. Esta página no puede desconectarlas.",
    doneDisconnectButton: "Desconectar herramientas de IA…",
    doneShow: "Mostrar mi contraseña nueva",
    doneHide: "Ocultarla",
    failNotSentTitle: "No se cambió nada",
    failNotSentBody:
      "Tu memoria de simply conserva la contraseña anterior y tus recuerdos están a salvo. Puedes intentarlo de nuevo.",
    failNotSentLabel: "La contraseña que elegiste no está en uso",
    failDetail: "Qué pasó: {detail}",
    failUnsureTitle: "Puede que tu contraseña nueva ya esté en uso",
    failUnsureBody:
      "Enviamos el cambio, pero tu memoria de simply aún no lo confirma. Guarda la contraseña de abajo antes de hacer cualquier otra cosa. Puede ser la que funciona ahora. Tus recuerdos están a salvo.",
    failUnsureRetry:
      "Puede tardar unos minutos, así que primero comprueba otra vez. Si todavía no la acepta, inténtalo de nuevo: enviar la misma contraseña dos veces no causa ningún problema.",
    failUnsureFootnote:
      "Esta computadora todavía no se actualizó, así que también puede pedirte una contraseña. Si lo hace, usa la de arriba.",
    failUnsureLeave: "Dejarlo por ahora",
    recheckButton: "Comprobar otra vez",
    recheckConfirmed:
      "Tu memoria de simply ya acepta la contraseña nueva, así que esa parte está lista. Esta computadora aún no la guardó. Inténtalo de nuevo para terminar; en tu memoria de simply no cambia nada.",
    recheckUnconfirmed:
      "Tu memoria de simply aún no acepta la contraseña nueva. Espera un minuto y comprueba otra vez.",
    recheckUnreachable:
      "No pudimos conectarnos a tu memoria de simply, así que todavía no lo sabemos. Revisa tu conexión y comprueba otra vez.",
    failLocalTitle: "Tu contraseña cambió, pero no se guardó en esta computadora",
    failLocalTitlePartial: "Tu contraseña cambió, pero algo en esta computadora todavía tiene la anterior",
    failLocalBody:
      "Tu memoria de simply usa la contraseña nueva. Esta computadora no pudo guardarla, así que no puede abrir tu memoria de simply hasta que te conectes otra vez con la nueva. Guárdala ahora, si no lo hiciste.",
    failLocalCli:
      "El comando brain de tu terminal todavía tiene la contraseña anterior. Ejecuta brain setup para ponerle la nueva.",
    failLocalDashboard:
      "La ventana de simply que ya está abierta todavía usa la contraseña anterior. Ciérrala y vuelve a abrirla.",
    failLocalReconnect: "Conectar esta computadora otra vez",
    leaveWarn:
      "Esta es la última pantalla que muestra esta contraseña. Si no la guardaste en un lugar seguro, hazlo ahora.",
    leaveConfirm: "Ya la guardé: salir",
    leaveKeep: "Quedarme aquí",
  },
  passwordChangedElsewhere: {
    title: "Tu contraseña se cambió en otra computadora",
    lede: "Tu memoria de simply tiene una contraseña nueva, así que la guardada en esta computadora ya no la abre. No se perdió ni se eliminó nada. Esta computadora solo necesita la nueva.",
    body: "La encontrarás donde la guardaste al cambiarla. Es el mismo simply, en la misma dirección.",
    findAgain: "Buscar otra memoria de simply",
    findAgainHint: "Inicia sesión en Cloudflare y la busca, por si ahora te conectas a otra distinta.",
    footnote:
      "¿No tienes la nueva o no la cambiaste tú? Elegir otra contraseña desactiva la anterior para siempre.",
  },
  cloudflare: {
    title: "Crea o conecta tu cuenta de Cloudflare",
    lede: "Cloudflare alojará esta nueva memoria de simply en una cuenta que controlas tú. Inicia sesión en una cuenta de Cloudflare que ya tengas o crea una gratuita.",
    signIn: "Iniciar sesión con Cloudflare",
    footnote:
      "Cloudflare se encarga del inicio de sesión, y simply nunca ve tu contraseña de Cloudflare. Usamos el acceso solo para esta instalación, lo devolvemos cuando termina y no guardamos ningún registro sobre ti.",
    waitingTitle: "Termina de iniciar sesión con Cloudflare",
    waitingLede: "Inicia sesión o crea tu cuenta. La instalación continúa aquí cuando termines.",
    watchingSignIn: "Esperando a que termines de iniciar sesión en Cloudflare",
    pickerTitle: "Elige una cuenta de Cloudflare",
    pickerLede: "Elige la cuenta que alojará esta memoria de simply y será su dueña.",
  },
  guard: {
    existingBrainTitle: "Encontramos la memoria de simply que ya tienes",
    existingBrainConnect: "Conectarme a ella",
    conflictTitle: "Ese nombre ya está en uso",
    conflictChooseAnother: "Elegir otra cuenta",
  },
  progress: {
    title: "Creando tu memoria de simply",
    lede: "Normalmente tarda unos minutos. Deja esta página abierta mientras creamos tu memoria de simply; verás cada paso cuando termine.",
    stepSpace: "Preparando tu cuenta de Cloudflare",
    stepMemory: "Creando un almacenamiento seguro para tus recuerdos",
    stepRecall: "Preparando la búsqueda de tus recuerdos",
    stepFinish: "Últimas comprobaciones",
    stepInProgress: "en curso",
    stepDone: "listo",
    stepFailed: "falló",
  },
  tools: {
    title: "Conecta tus apps de IA",
    lede: "Conecta una app una sola vez, y podrá guardar y leer en tu memoria de simply.",
    autoSetup: "Agrega automáticamente a la app los datos de conexión de esta computadora.",
    notOnComputer: "No está instalada en esta computadora. Puedes conectarla después desde Conexiones.",
    doneRestart: "Listo. Reinicia la herramienta para empezar a usar tu memoria de simply.",
    cliSub:
      "Opcional: permite que scripts y herramientas de desarrollo de esta computadora usen tu memoria de simply.",
    setupCli: "Configurar CLI",
    settingUp: "Configurando…",
    cliDone: "Listo. Está instalada y lista para usar.",
    cliOtherBrain:
      "La CLI de simply de esta computadora está configurada para otra memoria de simply ({host}). ¿Cambiarla a esta?",
    cliOtherBrainHooks: "El guardado automático de sesiones de esta computadora también usará esta memoria de simply.",
    cliSwitch: "Cambiar",
    cliKeep: "Conservar la actual",
    cliKept: "Quedó como estaba. La CLI sigue usando la otra memoria de simply.",
    installing: "Instalando…",
    installed: "Instalada ✓",
    cliDoneHere:
      "Listo. Está instalada en la carpeta de la app de simply: {location}. No cambió nada más en esta computadora.",
    cliInstalling: "Instalando… puede tardar un minuto.",
    cliOffline:
      "Tus datos de conexión se guardaron, pero la descarga no terminó. Revisa tu conexión a internet e inténtalo de nuevo.",
    cliNeedsMac:
      "Tus datos de conexión se guardaron. Para instalar esto hace falta macOS 13.5 o posterior, así que no se instaló en esta Mac. Tu memoria de simply sigue funcionando en la app.",
    cliNeedsLinux:
      "Tus datos de conexión se guardaron. Para instalar esto hace falta una versión de Linux más reciente que la de esta computadora, así que no se instaló. Tu memoria de simply sigue funcionando en la app.",
    cliCantRun:
      "Tus datos de conexión se guardaron. Esto no puede funcionar en esta computadora, así que no se instaló. Tu memoria de simply sigue funcionando en la app.",
    cliFailed:
      "Tus datos de conexión se guardaron, pero esta vez no se pudo instalar. Tu memoria de simply sigue funcionando en la app. Inténtalo de nuevo.",
    notAvailable: "No disponible",
    pasteInSettings: "Copia el enlace y pégalo en los conectores de la configuración.",
    claudeCode: "Claude Code",
    cursor: "Cursor",
    devin: "Devin",
    codex: "Codex CLI",
    opencode: "OpenCode",
    saveSessions: "Guardar mis sesiones automáticamente",
    saveSessionsHint:
      "Cuando conectas una app de abajo, también recupera lo que necesita de tu memoria de simply al empezar cada sesión y guarda un resumen corto al terminar. Esto envía texto de tus conversaciones a tu propia memoria de simply.",
    saveSessionsDownload:
      "La primera vez, Conectar descarga un componente necesario, una sola vez (unos {mb} MB).",
    saveSessionsNeedsMac:
      "El guardado automático de sesiones necesita macOS 13.5 o posterior, así que está desactivado en esta Mac. Todo lo demás funciona.",
    saveSessionsNeedsLinux:
      "El guardado automático de sesiones necesita una versión de Linux más reciente que la de esta computadora, así que está desactivado. Todo lo demás funciona.",
    saveSessionsCantRun:
      "El guardado automático de sesiones no puede funcionar en esta computadora, así que está desactivado. Todo lo demás funciona.",
    runtimeSettingUp: "Configurando… (una sola vez, unos {mb} MB)",
    runtimeProgress: "Configurando… {percent}% (una sola vez, unos {mb} MB)",
    doneWithHooks:
      "Listo. Reinicia la herramienta. Recuperará tu contexto al empezar una sesión y la guardará al terminar.",
    hooksOffline:
      "Conectada. El guardado automático necesita una descarga única que no terminó. Revisa tu conexión a internet y haz clic en Conectar otra vez.",
    hooksNeedsNewerMac:
      "Conectada. El guardado automático de sesiones necesita macOS 13.5 o posterior, así que no se activó. Todo lo demás funciona.",
    hooksNeedsNewerLinux:
      "Conectada. El guardado automático de sesiones necesita una versión de Linux más reciente que la de esta computadora, así que no se activó. Todo lo demás funciona.",
    hooksCantRun:
      "Conectada. El guardado automático de sesiones no puede funcionar en esta computadora, así que no se activó. Todo lo demás funciona.",
    hooksFailed:
      "Conectada, pero esta vez no se pudo configurar el guardado automático. Haz clic en Conectar otra vez para reintentarlo.",
    hooksNeedsAttention:
      "Conectada. El guardado automático no se activó: uno de los archivos de configuración de esta herramienta tiene algo que esta app no puede cambiar con seguridad, así que quedó tal como estaba. Todo lo demás funciona.",
    hooksOtherBrain:
      "Conectada. El guardado automático no se activó: esta computadora ya guarda las sesiones en otra memoria de simply, y eso quedó como estaba. Para usar esta, haz clic en Configurar CLI en la fila de la CLI de simply, elige Cambiar y vuelve a hacer clic aquí en Conectar otra vez.",
    connectAgain: "Conectar otra vez",
    cliTitle: "CLI de simply",
    chatgpt: "ChatGPT",
    claudeWeb: "Claude (web y escritorio)",
  },
  details: {
    title: "Conexiones",
    lede: "En esta ventana conectas cosas a tu memoria de simply. Tus recuerdos están en el panel, que se abre en su propia ventana.",
    notSetupTitle: "Aún sin configurar",
    notSetupLede:
      "Primero termina de crear o conectar tu memoria de simply. Los datos de conexión aparecerán aquí cuando esté lista.",
    addressLabel: "La dirección de tu simply",
    addressDesc: "Tu panel web privado y el lugar donde conectas herramientas nuevas. Guárdala en un lugar seguro.",
    mcpLabel: "Tu enlace de conexión (para herramientas de IA)",
    mcpDesc: "Pégalo en cualquier herramienta de IA que admita conectores.",
    passwordLabel: "Tu contraseña",
    passwordDesc:
      "La llave de tu memoria de simply. No se muestra aquí, pero esta computadora guarda una copia: en su almacenamiento seguro y en el archivo de configuración del comando brain, si lo configuraste. Cloudflare no puede volver a leerla. Si quieres otra, puedes cambiarla ahora.",
    passwordButton: "Cambiar mi contraseña",
    disconnectLabel: "Desconecta tus herramientas de IA",
    disconnectDesc:
      "Cada herramienta de IA que inició sesión con tu enlace de conexión recibió su propio acceso, aparte de tu contraseña. Esto los cierra todos a la vez. No afecta lo que conectaste pegando tu contraseña: para cerrar eso, cambia tu contraseña. Tus recuerdos y tu contraseña quedan como están.",
    disconnectButton: "Desconectar herramientas de IA…",
    disconnectConfirmDesc:
      "Habrá que volver a conectar todas las herramientas de IA que iniciaron sesión con tu enlace de conexión, en esta computadora y en cualquier otra, y cada una te pedirá tu contraseña.",
    disconnectConfirm: "Sí, desconectarlas todas",
    disconnectKeep: "Dejarlas conectadas",
    disconnectWorking: "Desconectando…",
    disconnectDone: "Desconectadas. Cada herramienta pedirá conectarse otra vez la próxima vez que la uses.",
    disconnectDoneNone:
      "Ninguna herramienta había iniciado sesión con tu enlace de conexión, así que no había nada que cerrar. No afecta a las herramientas que usan tu contraseña: para cerrar esas, cambia tu contraseña.",
    disconnectFailed:
      "No se pudieron cerrar algunas conexiones de apps de IA. Las que ya se cerraron siguen cerradas. Inténtalo de nuevo para cerrar las demás.",
    connectToolsTitle: "Conecta tus herramientas de IA",
    connectToolsDesc:
      "Las herramientas de esta computadora se conectan con un clic. Para cualquier otra, pega tu enlace de conexión en la configuración de conectores de la herramienta. Te pedirá tu contraseña la primera vez.",
    integrationsTitle: "Integraciones",
    integrationsDesc: "Trae notas y páginas de las herramientas que ya usas.",
    navConnection: "Conexión",
    navTools: "Herramientas de IA",
    navIntegrations: "Integraciones",
    navComputer: "Esta computadora",
    updateLabel: "Hay una versión más reciente de la memoria de simply ({version})",
    updateDesc:
      "Actualiza para tener las últimas mejoras. Tus recuerdos, tu contraseña y tus herramientas conectadas se conservan.",
    updateDescOther:
      "Tiene que actualizarla quien configuró esta memoria de simply. La actualización se hace en su propia cuenta de Cloudflare, así que no se puede hacer desde esta computadora. Mientras tanto, nada de lo que guardaste se ve afectado.",
    updateDescLegacy:
      "Esta memoria de simply tiene una versión anterior que todavía no puede decirle a esta app quién eres, así que la actualización se ofrece a cualquiera que abra esta ventana. Solo funciona en la cuenta de Cloudflare donde se creó la memoria de simply. Si no es tu cuenta, se detendrá y te lo dirá. Al actualizarla una vez, aprende a responder y esta nota desaparece.",
    updateButton: "Actualizar mi memoria de simply",
    allSetTitle: "Todo listo",
    allSetLede: "Mira y busca tus recuerdos en tu panel.",
    allSetTeamLede: "Invita a tu equipo desde el panel.",
    teamCardLabel: "La memoria de simply de tu equipo",
    teamCardBody:
      "Tú configuraste este equipo. Abre el panel y elige Equipo para invitar a las personas. Cada una recibe su propio token de acceso. Sus recuerdos privados siguen siendo privados; los que elija compartir los ve todo el equipo.",
    teamCardBodyAdmin:
      "Puedes invitar a las personas desde la sección Equipo del panel. Solo quien configuró esta memoria de simply puede cambiar su contraseña, porque está en su cuenta de Cloudflare.",
    teamCardBodyMember:
      "Te conectaste como miembro del equipo. Tus recuerdos personales siguen siendo privados. Los que elijas compartir los puede encontrar todo el equipo. Si este token de acceso deja de funcionar, pide uno nuevo a quien administra el equipo.",
    openDashboard: "Abrir tu panel",
    starOnGitHub: "Dale una estrella en GitHub",
  },
  integrations: {
    extensionTitle: "Extensión del navegador",
    extensionSub:
      "Guarda cualquier página o texto seleccionado. Pega tu dirección y tu contraseña al configurarla.",
    getExtension: "Obtener la extensión",
    obsidianTitle: "Sincronización con Obsidian",
    obsidianSub: "Mantén sincronizadas las notas de tu bóveda y tu memoria de simply.",
    openObsidian: "Abrir en Obsidian",
    getPlugin: "Obtener el plugin",
    connectedPlain: "Conectado.",
    connectedTo: "Conectado a {workspace}.",
    syncNow: "Sincronizar ahora",
    syncing: "Sincronizando…",
    manage: "Administrar",
    setUp: "Configurar",
    appsTitle: "Apps",
    back: "Todas las integraciones",
    categoryKnowledge: "Conocimiento",
    categoryCalendar: "Calendarios",
    categoryEmail: "Correo",
    categoryOther: "Otros",
  },
  logout: {
    button: "Cerrar sesión en esta computadora",
    confirm: "Sí, cerrar sesión",
    keep: "Mantener la sesión abierta",
    desc: "Puedes volver a conectarte con la dirección y la contraseña, o con el token de acceso que te dieron para una memoria de simply de un equipo.",
  },
  workerUpdate: {
    title: "Actualiza tu memoria de simply",
    ledeWithVersion:
      "Hay una versión más reciente de tu memoria de simply (versión {version}) lista para instalar. Tus recuerdos, tu contraseña y tus herramientas conectadas se conservan. No se restablece nada.",
    ledeGeneric:
      "Hay una versión más reciente de tu memoria de simply lista para instalar. Tus recuerdos, tu contraseña y tus herramientas conectadas se conservan. No se restablece nada.",
    notice: "Iniciarás sesión en Cloudflare una vez para autorizar la actualización. Tarda alrededor de un minuto.",
    signInUpdate: "Iniciar sesión y actualizar",
    waitingLede:
      "Termina de iniciar sesión en Cloudflare en la ventana del navegador que se acaba de abrir y vuelve aquí.",
    updatingTitle: "Actualizando tu memoria de simply",
    updatingLede: "Normalmente tarda un minuto. Deja esta ventana abierta mientras termina la actualización.",
    stepMemory: "Actualizando el almacenamiento de recuerdos",
    stepRecall: "Renovando la búsqueda inteligente",
    stepFinish: "Terminando",
    doneTitle: "Tu memoria de simply está al día",
    doneLede:
      "Todo está en la última versión. Tus recuerdos, tu contraseña y tus herramientas conectadas no cambiaron.",
    whatsNew: {
      title: "Novedades de la versión 4.0",
      undo: "Ahora se conserva cada cambio de un recuerdo, así que puedes deshacerlo tú o pedírselo a tu IA.",
      trash: "Los recuerdos olvidados esperan 14 días en la papelera antes de eliminarse para siempre.",
      notRecorded:
        "Las ediciones anteriores a esta actualización no se registraron, así que solo puedes deshacer desde hoy.",
    },
    doneMajorLine:
      "Ahora los recuerdos olvidados esperan {days} días en la papelera, y desde hoy puedes deshacer los cambios.",
  },
  email: {
    subject: "Los datos de tu memoria de simply",
    bodyAddress: "La dirección de tu simply (tu panel privado):",
    bodyMcp: "Tu enlace de conexión (pégalo en herramientas de IA que admitan conectores):",
  },
  mascot: {
    dismiss: "Cerrar",
    welcome: {
      intro: "Te damos la bienvenida a simply. Elige una opción de abajo para empezar.",
      guard: "¿Ya tienes una memoria de simply? Usa ese botón. Crear otra aquí podría dejar sin efecto su contraseña.",
    },
    password: {
      intro: "Doce caracteres o más, y directo a un administrador de contraseñas.",
      breached: "Esa ya se filtró, pero tiene arreglo. Prueba con otra o genera una.",
    },
    cloudflare: {
      why: "La única cuenta que necesitas: Cloudflare, gratis y realmente tuya.",
      waiting: "Tómate tu tiempo en Cloudflare, aquí estaré cuando vuelvas.",
      pickerWhy: "Hay varias cuentas. Elige con cuidado, porque la memoria se crea ahí de verdad.",
    },
    progress: {
      intro: "Estamos creando tu espacio. En este paso solo tienes que esperar.",
    },
    tools: {
      intro: "Copia la línea de la app que usas y pégala donde indica la fila.",
    },
    details: {
      allSetSolo: "Ese fue el último paso. Tu memoria de simply está lista.",
      allSetTeam: "Ese fue el último paso. La memoria de simply de tu equipo está lista.",
      allSetMember: "Ya estás dentro. Tus recuerdos son privados hasta que decidas compartirlos.",
    },
    connect: {
      fork: "¿Es tuya? Inicia sesión con Cloudflare y la encontramos. ¿Te invitaron? Usa tu token.",
    },
    discover: {
      searching: "Buscando memorias de simply en tu cuenta de Cloudflare.",
    },
    brainPicker: {
      one: "Encontramos una, ¿es esta? Si no, abajo puedes escribir la dirección.",
      many: "Encontramos varias. La dirección es lo que las distingue.",
    },
    unlock: {
      hint: "Aquí va tu contraseña, o el token de tu invitación si te unes a un equipo.",
    },
    manualEntry: {
      combined: "Pega la dirección exacta. ¿También tienes un token? Va abajo, en el campo de la contraseña.",
      insecureHttp: "Dice http, no https: es un error común. Agrega la “s” y puedes continuar.",
    },
    existingTeam: {
      repeatQuestion:
        "¿Ves esto otra vez? Quizá ya respondiste en otro lugar y el cambio aún no llega a esta memoria de simply.",
    },
    rotation: {
      intro: "No se pierde nada. Con una contraseña nueva vuelves a entrar.",
    },
    error: {
      provisioningHonest:
        "Se detuvo a medias y puede haber partes ya creadas. Puedes reintentar; si se repite, revisa el panel de Cloudflare.",
      wrongCredentialMemberAware:
        "No coincide: ¿un token viejo o un error al escribir? Si usas un token, no la restablezcas; pide uno nuevo a quien administra tu equipo.",
      cfSignIn: "No se pudo entrar a Cloudflare. Intenta iniciar sesión otra vez. No se cambió nada.",
      discoverFailed: "La búsqueda automática no funcionó. Escribir la dirección abajo sirve igual.",
      rotateNotSent: "No cambió nada, tu contraseña anterior sigue funcionando. Puedes reintentar.",
      rotateUnsure:
        "Se envió, pero tu memoria de simply no lo confirmó a tiempo. Guarda la contraseña que ves; puedes reintentar sin riesgo.",
      rotateBlocked: "Tu memoria de simply está ocupada con una reconstrucción. Continúala en Ajustes avanzados.",
      rotateLocal: "Tu memoria de simply ya usa la contraseña nueva. Solo falta actualizar esta computadora.",
      staleLocal: "La contraseña de tu memoria de simply cambió en otro lugar. No se dañó nada; solo falta aquí.",
      disconnectPartial: "Algunas no se cerraron, pero las que sí siguen cerradas. Reintenta para cerrar las demás.",
      clipboard: "Esta vez no se pudo copiar. Selecciona el texto y cópialo tú.",
    },
  },
};
