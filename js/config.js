/* =========================================================
   CONFIGURACIÓN DE LOS PREMIOS
   Todo lo editable está aquí: nombres, fotos, categorías,
   PIN de admin y la base de datos para los votos.
   ========================================================= */
window.AWARDS_CONFIG = {
  title: "Pijubix Awards",
  edition: "2026",
  tagline: "La ceremonia más prestigiosa que nadie pidió. Cero imparcialidad. Cero arrepentimiento.",
  ceremonyDate: "",            // ej. "2026-12-20T20:00:00" (si se deja vacío: "Fecha por anunciar")

  adminPin: "2026",            // CAMBIAR antes de publicar
  allowSelfVote: false,        // ¿se puede votar por uno mismo?

  // Base de datos compartida (Firebase Realtime Database).
  // Vacío = modo demo: los votos solo se guardan en este navegador.
  // Ejemplo: "https://premios-grupo-default-rtdb.firebaseio.com"
  firebaseDbUrl: "https://pijubix-awards-default-rtdb.firebaseio.com",
  dbNamespace: "pijubix-2026",

  // Fotos: van en /img (cuadradas). alias = apodo que se muestra debajo del nombre.
  nominees: [
    { id: "marcos",    name: "Marcos Mojica",    alias: "El Chino",           photo: "img/marcos.webp" },
    { id: "sebastian", name: "Sebastián López",  alias: "Negro",              photo: "img/sebastian.webp" },
    { id: "brian",     name: "Bryan Hurtado",    alias: "Indu vende sábana",  photo: "img/brian.webp" },
    { id: "brandol",   name: "Brandol Branda",   alias: "John Cenando",       photo: "img/brandol.webp" },
    { id: "jose",      name: "José",             alias: "El Otaku Virgen",    photo: "img/jose.webp" },   // falta el apellido
    { id: "david",     name: "David Villarreal", alias: "El Cachondo",        photo: "img/david.webp" }
  ],

  groups: [
    { id: "cancha",      name: "La Cancha",        note: "Fútbol" },
    { id: "caracter",    name: "Carácter",         note: "Conducta y personalidad" },
    { id: "estilo",      name: "Estilo y Calle",   note: "Presencia escénica" },
    { id: "trayectoria", name: "Trayectoria",      note: "Lo que pasó este año" },
    { id: "honor",       name: "Premios de Honor", note: "Las distinciones mayores" }
  ],

  categories: [
    { id: "delantero",    group: "cancha",      title: "Mejor Delantero",
      desc: "Para quien convierte en gol hasta los rebotes ajenos y lo celebra como final de Champions." },
    { id: "medio",        group: "cancha",      title: "Mejor Mediocampista",
      desc: "Al cerebro del equipo. O, al menos, al único que levanta la cabeza antes de pasarla." },
    { id: "defensa",      group: "cancha",      title: "Mejor Defensa",
      desc: "Honra a quien lo detiene todo: balones, delanteros y cualquier intento de jugar bonito." },

    { id: "malvado",      group: "caracter",    title: "El Más Malvado",
      desc: "El villano del año. Sus decisiones no tienen explicación, solo consecuencias." },
    { id: "descarado",    group: "caracter",    title: "El Más Descarado",
      desc: "Pide prestado, no devuelve y aun así pregunta quién trae la comida." },
    { id: "jodedor",      group: "caracter",    title: "El Más Jodedor",
      desc: "Reconocimiento a la constancia en molestar. Sin días libres. Sin remordimiento." },
    { id: "enputito",     group: "caracter",    title: "Enputito 3000",
      desc: "La mecha más corta del grupo. Se enoja en 0.3 segundos y lo niega en 0.2." },

    { id: "sexfashion",   group: "estilo",      title: "Ícono Sexfashion",
      desc: "Estilo, actitud y ese perfume que llega antes que él. La moda le debe una disculpa." },
    { id: "singon",       group: "estilo",      title: "El Más Singón",
      desc: "La trayectoria romántica más activa del año. El jurado se reserva los detalles." },
    { id: "kchondo",      group: "estilo",      title: "El Más Kchondo",
      desc: "Doble sentido de nivel olímpico y camisa siempre opcional. Incluye la mención al más encuerable." },

    { id: "arco",         group: "trayectoria", title: "Mejor Arco de Desarrollo",
      desc: "Al personaje que más evolucionó este año. Para bien o para mal; el jurado no especifica." },
    { id: "nocturno",     group: "trayectoria", title: "Criatura de la Noche",
      desc: "Último en dormirse, primero en escribir a las 3:47 a. m. La luna lo conoce por su nombre." },
    { id: "madrugador",   group: "trayectoria", title: "El Madrugador",
      desc: "Despierta antes que el sol y lo anuncia en el grupo con un “buenos días” que nadie pidió." },
    { id: "cagada",       group: "trayectoria", title: "La Cagada del Año",
      desc: "La decisión más cuestionable de 2026. Hay pruebas. Hay testigos. No hay arrepentimiento." },
    { id: "responsable",  group: "trayectoria", title: "Responsable del Año",
      desc: "Trabajo, semestre y compromisos. El único que entrega a tiempo y todavía lo presume." },

    { id: "patrocinador", group: "honor",       title: "Patrocinador Oficial",
      desc: "A la billetera que sostuvo al grupo. Sin sus aportes, esta ceremonia no existiría. Literal." },
    { id: "amigo",        group: "honor",       title: "Amigo del Año", grand: true,
      desc: "El premio mayor. Para quien estuvo en todas: las buenas, las malas y las que mejor no contamos." }
  ]
};
