import { initDB, getUserMaquinasWithDetails } from "/JS/BD.js";

let dbInstance = null;
let allExercises = [];
let userMachines = [];
let filteredExercises = [];

// Base de datos completa de ejercicios con imágenes/videos de YouTube
const exercisesDatabase = [
  // CARDIO
  {
    id: 1,
    nombre: "Carrera en Caminadora",
    maquina: "Caminadora",
    categoria: "cardio",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/kQSF7YmBDxw",
    imagenUrl: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c",
    descripcion: "Ejercicio cardiovascular básico para mejorar resistencia y quemar calorías.",
    pasos: [
      "Sube a la caminadora y coloca los pies en los laterales",
      "Inicia con velocidad baja (3-4 km/h) para calentar",
      "Aumenta gradualmente la velocidad según tu nivel",
      "Mantén una postura erguida y mira al frente",
      "Usa el apoyo de manos solo para equilibrio inicial",
      "Enfría bajando la velocidad progresivamente"
    ],
    tips: [
      "Comienza con 10-15 minutos si eres principiante",
      "Mantén los hombros relajados",
      "No te apoyes constantemente en los pasamanos",
      "Hidrátate antes y después"
    ],
    series: "20-30 min",
    repeticiones: "Continuo",
    musculos: ["Piernas", "Core", "Sistema cardiovascular"]
  },
  {
    id: 2,
    nombre: "Ciclismo Estático",
    maquina: "Bicicleta Estática",
    categoria: "cardio",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/XfJhRZrxvq4",
    imagenUrl: "https://images.unsplash.com/photo-1508215885820-4585e56e52c1",
    descripcion: "Ejercicio de bajo impacto ideal para mejorar resistencia cardiovascular.",
    pasos: [
      "Ajusta el asiento a la altura de tu cadera",
      "Coloca los pies en los pedales con correas",
      "Ajusta la resistencia según tu nivel",
      "Mantén la espalda recta y abdomen contraído",
      "Pedalea con movimiento fluido y constante",
      "Varía la intensidad con intervalos"
    ],
    tips: [
      "Las rodillas no deben extenderse completamente",
      "Alterna entre sentado y de pie para variedad",
      "Usa intervalos: 1 min rápido, 2 min moderado",
      "Mantén los hombros relajados"
    ],
    series: "20-40 min",
    repeticiones: "Continuo",
    musculos: ["Cuádriceps", "Isquiotibiales", "Glúteos", "Pantorrillas"]
  },
  {
    id: 3,
    nombre: "Elíptica Completa",
    maquina: "Elíptica",
    categoria: "cardio",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/TKmNZEOQ1J0",
    imagenUrl: "https://images.unsplash.com/photo-1599058917212-d750089bc07e",
    descripcion: "Ejercicio de cuerpo completo que combina movimiento de brazos y piernas.",
    pasos: [
      "Sube colocando primero un pie y luego el otro",
      "Agarra las manijas móviles",
      "Inicia con resistencia baja",
      "Empuja con los brazos mientras pedaleas",
      "Mantén el core activado durante todo el ejercicio",
      "Alterna dirección (hacia adelante y atrás)"
    ],
    tips: [
      "No te apoyes en la consola",
      "Distribuye el peso uniformemente",
      "Mantén talones apoyados en los pedales",
      "Usa brazos activamente, no solo piernas"
    ],
    series: "15-30 min",
    repeticiones: "Continuo",
    musculos: ["Piernas completas", "Brazos", "Core", "Hombros"]
  },
  {
    id: 4,
    nombre: "Remo Cardiovascular",
    maquina: "Máquina de Remo",
    categoria: "cardio",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/zQ82RYIFLN8",
    imagenUrl: "https://images.unsplash.com/photo-1519505907962-0a6cb0167c73",
    descripcion: "Ejercicio de cuerpo completo que trabaja 85% de los músculos.",
    pasos: [
      "Siéntate con pies asegurados en los reposapiés",
      "Agarra el mango con ambas manos",
      "Inicia con piernas flexionadas, brazos extendidos",
      "Empuja con piernas primero",
      "Cuando piernas están casi rectas, tira con brazos",
      "Vuelve a la posición inicial de forma controlada"
    ],
    tips: [
      "Secuencia: Piernas → Core → Brazos (ida)",
      "Secuencia: Brazos → Core → Piernas (vuelta)",
      "Mantén espalda recta en todo momento",
      "Respira: exhala al tirar, inhala al volver"
    ],
    series: "15-20 min",
    repeticiones: "20-30 paladas/min",
    musculos: ["Espalda", "Piernas", "Core", "Brazos", "Hombros"]
  },

  // FUERZA - Pecho
  {
    id: 5,
    nombre: "Press de Pecho con Máquina",
    maquina: "Press de Pecho",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/xUm0BiZCWlQ",
    imagenUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b",
    descripcion: "Ejercicio fundamental para desarrollar pecho, hombros y tríceps.",
    pasos: [
      "Ajusta el asiento para que las manijas estén a altura del pecho",
      "Siéntate con espalda bien apoyada",
      "Agarra las manijas con agarre firme",
      "Empuja hacia adelante exhalando",
      "Extiende casi completamente sin bloquear codos",
      "Regresa controladamente inhalando"
    ],
    tips: [
      "No arquees la espalda",
      "Mantén escápulas retraídas",
      "Evita bloquear completamente los codos",
      "Controla el movimiento de regreso"
    ],
    series: "3-4",
    repeticiones: "8-12",
    musculos: ["Pectoral mayor", "Deltoides anterior", "Tríceps"]
  },
  {
    id: 6,
    nombre: "Press de Banca con Barra",
    maquina: "Barra Olímpica",
    categoria: "fuerza",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/rT7DgCr-3pg",
    imagenUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e",
    descripcion: "Ejercicio compuesto rey para desarrollo de pecho.",
    pasos: [
      "Acuéstate en banco plano con pies firmes en el suelo",
      "Agarra la barra con separación mayor al ancho de hombros",
      "Baja la barra controladamente hacia el pecho medio",
      "Toca ligeramente el pecho",
      "Empuja explosivamente hacia arriba",
      "No bloquees completamente los codos arriba"
    ],
    tips: [
      "Siempre usa spotter con pesos pesados",
      "Mantén glúteos en el banco",
      "Retrae escápulas (hombros atrás y abajo)",
      "La barra debe bajar en línea recta"
    ],
    series: "3-5",
    repeticiones: "6-10",
    musculos: ["Pectoral", "Deltoides", "Tríceps", "Core"]
  },

  // FUERZA - Piernas
  {
    id: 7,
    nombre: "Press de Piernas",
    maquina: "Press de Piernas",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/IZxyjW7MPJQ",
    imagenUrl: "https://images.unsplash.com/photo-1434682772747-f16d3ea162c3",
    descripcion: "Ejercicio fundamental para cuádriceps, glúteos e isquiotibiales.",
    pasos: [
      "Siéntate con espalda completamente apoyada",
      "Coloca pies en plataforma al ancho de hombros",
      "Libera los seguros laterales",
      "Baja controladamente flexionando rodillas",
      "Llega hasta 90 grados de flexión",
      "Empuja con todo el pie, enfatizando talones"
    ],
    tips: [
      "No despegues la espalda baja del respaldo",
      "Rodillas deben seguir línea de los pies",
      "No bloquees rodillas completamente arriba",
      "Respira: inhala bajando, exhala subiendo"
    ],
    series: "3-4",
    repeticiones: "10-15",
    musculos: ["Cuádriceps", "Glúteos", "Isquiotibiales"]
  },
  {
    id: 8,
    nombre: "Extensión de Piernas",
    maquina: "Extensión de Piernas",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/YyvSfVjQeL0",
    imagenUrl: "https://images.unsplash.com/photo-1434682881908-b43d0467b798",
    descripcion: "Ejercicio de aislamiento para cuádriceps.",
    pasos: [
      "Ajusta respaldo para que rodillas queden al borde del asiento",
      "Coloca tobillos detrás de la almohadilla",
      "Agarra las manijas laterales",
      "Extiende piernas hasta casi completar",
      "Contrae cuádriceps arriba 1 segundo",
      "Baja controladamente"
    ],
    tips: [
      "No uses impulso para subir",
      "Mantén espalda pegada al respaldo",
      "Evita bloqueo completo de rodillas",
      "Control total en la fase negativa"
    ],
    series: "3-4",
    repeticiones: "12-15",
    musculos: ["Cuádriceps (4 músculos)"]
  },
  {
    id: 9,
    nombre: "Curl de Piernas Acostado",
    maquina: "Curl de Piernas",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/ELOCsoDSmrg",
    imagenUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61",
    descripcion: "Ejercicio de aislamiento para isquiotibiales.",
    pasos: [
      "Acuéstate boca abajo en la máquina",
      "Coloca tobillos bajo la almohadilla",
      "Agarra las manijas",
      "Flexiona rodillas llevando talones hacia glúteos",
      "Contrae isquiotibiales arriba",
      "Extiende controladamente sin bloquear"
    ],
    tips: [
      "No levantes cadera del banco",
      "Movimiento lento y controlado",
      "Evita arquear espalda baja",
      "Enfoca en contracción del músculo"
    ],
    series: "3-4",
    repeticiones: "12-15",
    musculos: ["Isquiotibiales", "Gemelos"]
  },
  {
    id: 10,
    nombre: "Sentadilla con Barra",
    maquina: "Barra Olímpica",
    categoria: "fuerza",
    dificultad: "dificil",
    videoUrl: "https://www.youtube.com/embed/ultWZbUMPL8",
    imagenUrl: "https://images.unsplash.com/photo-1574680096145-d05b474e2155",
    descripcion: "Rey de los ejercicios de piernas. Trabaja todo el cuerpo.",
    pasos: [
      "Coloca barra en trapecios (no en cuello)",
      "Pies al ancho de hombros, ligeramente hacia afuera",
      "Desciende como si te sentaras, pecho arriba",
      "Rodillas siguen línea de los pies",
      "Baja hasta muslos paralelos al suelo",
      "Empuja con talones para subir"
    ],
    tips: [
      "Mantén mirada al frente",
      "Core siempre activado",
      "Rodillas no deben pasar la punta de los pies",
      "Usa cinturón de pesas con cargas pesadas"
    ],
    series: "4-5",
    repeticiones: "6-10",
    musculos: ["Cuádriceps", "Glúteos", "Isquiotibiales", "Core", "Espalda"]
  },

  // ESPALDA
  {
    id: 11,
    nombre: "Jalón al Pecho",
    maquina: "Polea Alta",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/JEb-dwU3VF4",
    imagenUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b",
    descripcion: "Ejercicio principal para desarrollar espalda ancha.",
    pasos: [
      "Siéntate y ajusta almohadillas sobre muslos",
      "Agarra barra con agarre ancho",
      "Inclínate ligeramente hacia atrás",
      "Tira de la barra hacia el pecho superior",
      "Contrae escápulas al final del movimiento",
      "Sube controladamente hasta extensión completa"
    ],
    tips: [
      "No uses impulso del cuerpo",
      "Enfócate en tirar con los codos",
      "Mantén pecho hacia afuera",
      "No te inclines demasiado atrás"
    ],
    series: "3-4",
    repeticiones: "10-12",
    musculos: ["Dorsales", "Romboides", "Bíceps", "Deltoides posterior"]
  },
  {
    id: 12,
    nombre: "Remo en Polea Baja",
    maquina: "Polea Baja",
    categoria: "fuerza",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/UCXxvVItLoM",
    imagenUrl: "https://images.unsplash.com/photo-1526403646408-57b94dc15399",
    descripcion: "Ejercicio para grosor de espalda media.",
    pasos: [
      "Siéntate con pies apoyados en plataforma",
      "Agarra manija con ambas manos",
      "Mantén espalda recta, ligera inclinación adelante",
      "Tira del mango hacia abdomen bajo",
      "Contrae escápulas juntándolas",
      "Extiende brazos controladamente"
    ],
    tips: [
      "No uses impulso de espalda",
      "Mantén core activado",
      "Codos pegados al cuerpo",
      "Enfoca en apretar escápulas"
    ],
    series: "3-4",
    repeticiones: "10-12",
    musculos: ["Dorsales", "Romboides", "Trapecio", "Bíceps"]
  },

  // FUNCIONAL
  {
    id: 13,
    nombre: "Suspensiones TRX",
    maquina: "TRX",
    categoria: "funcional",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/gMvjg1khf7A",
    imagenUrl: "https://images.unsplash.com/photo-1599058917212-d750089bc07e",
    descripcion: "Ejercicio de peso corporal que trabaja estabilidad y fuerza.",
    pasos: [
      "Ajusta correas a largo medio",
      "Agarra manijas con palmas hacia abajo",
      "Inclínate hacia atrás con cuerpo recto",
      "Tira de tu cuerpo hacia las manijas",
      "Mantén core activado todo el tiempo",
      "Baja controladamente a posición inicial"
    ],
    tips: [
      "Mantén cuerpo en línea recta",
      "No arquees espalda",
      "Cuanto más inclinado, más difícil",
      "Aprieta glúteos durante todo el ejercicio"
    ],
    series: "3-4",
    repeticiones: "8-15",
    musculos: ["Espalda", "Core", "Brazos", "Hombros"]
  },
  {
    id: 14,
    nombre: "Lanzamientos con Balón Medicinal",
    maquina: "Balón Medicinal",
    categoria: "funcional",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/1tZ5ccjSZXc",
    imagenUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    descripcion: "Ejercicio explosivo para potencia y core.",
    pasos: [
      "Sostén balón a altura del pecho",
      "Párate con pies al ancho de hombros",
      "Baja a media sentadilla",
      "Explota hacia arriba lanzando el balón alto",
      "Atrapa el balón al bajar",
      "Absorbe el impacto con piernas"
    ],
    tips: [
      "Usa la fuerza de las piernas",
      "Lanza verticalmente, no hacia adelante",
      "Mantén core activado",
      "Aterriza suavemente"
    ],
    series: "3-4",
    repeticiones: "10-15",
    musculos: ["Piernas", "Core", "Hombros", "Brazos"]
  },
  {
    id: 15,
    nombre: "Ondas con Cuerda de Batalla",
    maquina: "Cuerda de Batalla",
    categoria: "funcional",
    dificultad: "dificil",
    videoUrl: "https://www.youtube.com/embed/8ZZkKwGJJxs",
    imagenUrl: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f",
    descripcion: "Ejercicio cardiovascular intenso que trabaja todo el cuerpo.",
    pasos: [
      "Agarra un extremo de cada cuerda",
      "Párate en posición atlética, rodillas ligeramente flexionadas",
      "Alterna brazos creando ondas en las cuerdas",
      "Mantén ritmo constante y rápido",
      "Core siempre activado",
      "Continúa por intervalos de tiempo"
    ],
    tips: [
      "No uses solo los brazos, involucra todo el cuerpo",
      "Mantén postura baja y estable",
      "Respira de forma constante",
      "Prueba diferentes patrones: alternas, simultáneas, laterales"
    ],
    series: "3-4",
    repeticiones: "30-45 seg",
    musculos: ["Hombros", "Brazos", "Core", "Piernas"]
  },

  // MANCUERNAS
  {
    id: 16,
    nombre: "Curl de Bíceps con Mancuernas",
    maquina: "Mancuernas",
    categoria: "fuerza",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/ykJmrZ5v0Oo",
    imagenUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e",
    descripcion: "Ejercicio clásico para desarrollo de bíceps.",
    pasos: [
      "Párate con pies al ancho de hombros",
      "Sostén mancuernas con palmas hacia adelante",
      "Mantén codos pegados al torso",
      "Flexiona codos llevando mancuernas al hombro",
      "Contrae bíceps arriba",
      "Baja controladamente hasta extensión completa"
    ],
    tips: [
      "No balancees el cuerpo",
      "Mantén codos fijos en su posición",
      "Control en la bajada (fase negativa)",
      "Puedes alternar brazos o hacerlo simultáneo"
    ],
    series: "3-4",
    repeticiones: "10-15",
    musculos: ["Bíceps", "Braquial", "Antebrazo"]
  },
  {
    id: 17,
    nombre: "Press de Hombros con Mancuernas",
    maquina: "Mancuernas",
    categoria: "fuerza",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/qEwKCR5JCog",
    imagenUrl: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712",
    descripcion: "Ejercicio fundamental para deltoides completos.",
    pasos: [
      "Siéntate en banco con respaldo vertical",
      "Sostén mancuernas a altura de hombros",
      "Palmas hacia adelante",
      "Empuja mancuernas hacia arriba hasta casi extender",
      "Junta ligeramente mancuernas arriba",
      "Baja controladamente a posición inicial"
    ],
    tips: [
      "Mantén espalda apoyada en el respaldo",
      "No arquees espalda baja",
      "Core activado durante todo el ejercicio",
      "Evita bloqueo completo de codos"
    ],
    series: "3-4",
    repeticiones: "8-12",
    musculos: ["Deltoides", "Tríceps", "Trapecio superior"]
  },

  // FLEXIBILIDAD
  {
    id: 18,
    nombre: "Estiramiento con Foam Roller",
    maquina: "Foam Roller",
    categoria: "flexibilidad",
    dificultad: "facil",
    videoUrl: "https://www.youtube.com/embed/dJy9vCfJj6o",
    imagenUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b",
    descripcion: "Liberación miofascial para recuperación muscular.",
    pasos: [
      "Coloca foam roller bajo el músculo a trabajar",
      "Usa tu peso corporal para aplicar presión",
      "Rueda lentamente sobre el músculo",
      "Detente en puntos de tensión 20-30 seg",
      "Respira profundamente durante el proceso",
      "Trabaja diferentes áreas: espalda, piernas, glúteos"
    ],
    tips: [
      "No ruedes directamente sobre articulaciones",
      "Si duele mucho, reduce la presión",
      "Hazlo después del entrenamiento",
      "Movimientos lentos y controlados"
    ],
    series: "1-2",
    repeticiones: "1-2 min por músculo",
    musculos: ["Todos los grupos musculares"]
  },
  {
    id: 19,
    nombre: "Yoga en Colchoneta",
    maquina: "Colchonetas",
    categoria: "flexibilidad",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/v7AYKMP6rOE",
    imagenUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    descripcion: "Secuencia de yoga para flexibilidad y movilidad.",
    pasos: [
      "Comienza en posición de perro boca abajo",
      "Fluye hacia plancha",
      "Baja a cobra o perro boca arriba",
      "Regresa a perro boca abajo",
      "Lleva pie adelante a estocada baja",
      "Alterna lados y repite secuencia"
    ],
    tips: [
      "Respira profundamente con cada movimiento",
      "No fuerces las posiciones",
      "Mantén cada pose 5 respiraciones",
      "Escucha a tu cuerpo"
    ],
    series: "3-5 rondas",
    repeticiones: "Flujo continuo",
    musculos: ["Flexibilidad completa", "Core", "Balance"]
  },
  {
    id: 20,
    nombre: "Salto al Cajón Pliométrico",
    maquina: "Caja Pliométrica",
    categoria: "funcional",
    dificultad: "media",
    videoUrl: "https://www.youtube.com/embed/NBY9-kTuHEk",
    imagenUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    descripcion: "Ejercicio explosivo para potencia de piernas.",
    pasos: [
      "Párate frente a la caja, pies al ancho de hombros",
      "Flexiona rodillas y lleva brazos atrás",
      "Salta explosivamente sobre la caja",
      "Aterriza suavemente con rodillas flexionadas",
      "Extiende completamente al pararte en la caja",
      "Baja de forma controlada"
    ],
    tips: [
      "Comienza con altura baja",
      "Aterriza con todo el pie en la caja",
      "No saltes de regreso, baja con control",
      "Descansa entre repeticiones para máxima explosividad"
    ],
    series: "3-4",
    repeticiones: "8-12",
    musculos: ["Cuádriceps", "Glúteos", "Pantorrillas", "Core"]
  }
];

document.addEventListener("DOMContentLoaded", async () => {
  console.log("========== EXERCISES CARGADO ==========");

  const idUsuario = localStorage.getItem("id_usuario");
  if (!idUsuario) {
    showNoMachines("Debes iniciar sesión primero");
    setTimeout(() => (window.location.href = "index.html"), 2000);
    return;
  }

  try {
    dbInstance = await initDB();
    console.log("BD inicializada");

    // Cargar máquinas del usuario
    userMachines = await getUserMaquinasWithDetails(parseInt(idUsuario));
    console.log("Máquinas del usuario:", userMachines);

    if (userMachines.length === 0) {
      showNoMachines();
      return;
    }

    // Filtrar ejercicios según máquinas disponibles
    filterExercisesByUserMachines();
    displayExercises(filteredExercises);

    // Configurar filtros y búsqueda
    setupFilters();
    setupSearch();
    setupModal();
  } catch (error) {
    console.error("Error:", error);
    showNoMachines("Error al cargar ejercicios");
  }
});

function filterExercisesByUserMachines() {
  const machineNames = userMachines.map((m) => m.nombreMaquina);
  console.log("Nombres de máquinas disponibles:", machineNames);

  filteredExercises = exercisesDatabase.filter((exercise) =>
    machineNames.includes(exercise.maquina)
  );

  allExercises = [...filteredExercises];
  console.log(`${filteredExercises.length} ejercicios disponibles`);
}

function displayExercises(exercises) {
  const container = document.getElementById("exercisesContainer");

  if (exercises.length === 0) {
    container.innerHTML = `
      <div class="no-exercises">
        <div class="no-exercises-icon">🔍</div>
        <h2>No se encontraron ejercicios</h2>
        <p>Intenta con otro filtro o búsqueda</p>
      </div>
    `;
    return;
  }

  const grid = document.createElement("div");
  grid.className = "exercises-grid";

  exercises.forEach((exercise) => {
    const card = createExerciseCard(exercise);
    grid.appendChild(card);
  });

  container.innerHTML = "";
  container.appendChild(grid);
}

function createExerciseCard(exercise) {
  const card = document.createElement("div");
  card.className = "exercise-card";

  const difficultyClass =
    exercise.dificultad === "facil"
      ? "difficulty-easy"
      : exercise.dificultad === "media"
      ? "difficulty-medium"
      : "difficulty-hard";

  const difficultyText =
    exercise.dificultad === "facil"
      ? "Fácil"
      : exercise.dificultad === "media"
      ? "Intermedio"
      : "Avanzado";

  card.innerHTML = `
    ${exercise.videoUrl ? 
      `<iframe class="exercise-video" src="${exercise.videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>` 
      : 
      `<img src="${exercise.imagenUrl}" alt="${exercise.nombre}" class="exercise-image" onerror="this.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400'">`
    }
    <div class="exercise-content">
      <div class="exercise-header">
        <div>
          <div class="exercise-name">${exercise.nombre}</div>
          <div class="exercise-machine">🏋️ ${exercise.maquina}</div>
        </div>
        <div class="exercise-difficulty ${difficultyClass}">${difficultyText}</div>
      </div>
      <div class="exercise-description">${exercise.descripcion}</div>
      <div class="exercise-details">
        <div class="detail-item">
          <span class="detail-icon">🔄</span>
          <span>${exercise.series} series</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔢</span>
          <span>${exercise.repeticiones} reps</span>
        </div>
      </div>
    </div>
  `;

  card.addEventListener("click", () => openExerciseModal(exercise));
  return card;
}

function openExerciseModal(exercise) {
  const modal = document.getElementById("exerciseModal");
  const modalMedia = document.getElementById("modalMedia");
  const modalBody = document.getElementById("modalBody");

  // Media (video o imagen)
  if (exercise.videoUrl) {
    modalMedia.innerHTML = `
      <iframe class="modal-video" src="${exercise.videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    `;
  } else {
    modalMedia.innerHTML = `
      <img src="${exercise.imagenUrl}" alt="${exercise.nombre}" class="modal-image" onerror="this.src='https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800'">
    `;
  }

  // Contenido del modal
  modalBody.innerHTML = `
    <h2 class="modal-title">${exercise.nombre}</h2>
    
    <div class="modal-section">
      <div class="modal-section-title">📋 Descripción</div>
      <div class="modal-section-content">${exercise.descripcion}</div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">🎯 Músculos trabajados</div>
      <div class="modal-section-content">${exercise.musculos.join(", ")}</div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">📝 Pasos para realizar el ejercicio</div>
      <ol class="steps-list">
        ${exercise.pasos.map((paso) => `<li>${paso}</li>`).join("")}
      </ol>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">💡 Consejos importantes</div>
      <ul class="tips-list">
        ${exercise.tips.map((tip) => `<li>${tip}</li>`).join("")}
      </ul>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">📊 Recomendaciones</div>
      <div class="modal-section-content">
        <strong>Series:</strong> ${exercise.series}<br>
        <strong>Repeticiones:</strong> ${exercise.repeticiones}<br>
        <strong>Dificultad:</strong> ${exercise.dificultad === "facil" ? "Fácil" : exercise.dificultad === "media" ? "Intermedio" : "Avanzado"}
      </div>
    </div>
  `;

  modal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function setupModal() {
  const modal = document.getElementById("exerciseModal");
  const closeBtn = document.getElementById("closeModal");

  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  function closeModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
  }
}

function setupFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remover active de todos
      filterButtons.forEach((b) => b.classList.remove("active"));
      // Agregar active al clickeado
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      let filtered = [...allExercises];

      if (filter !== "todos") {
        filtered = allExercises.filter((ex) => ex.categoria === filter);
      }

      displayExercises(filtered);
    });
  });
}

function setupSearch() {
  const searchInput = document.getElementById("searchInput");

  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();

    if (searchTerm === "") {
      displayExercises(allExercises);
      return;
    }

    const filtered = allExercises.filter(
      (ex) =>
        ex.nombre.toLowerCase().includes(searchTerm) ||
        ex.maquina.toLowerCase().includes(searchTerm) ||
        ex.descripcion.toLowerCase().includes(searchTerm) ||
        ex.musculos.some((m) => m.toLowerCase().includes(searchTerm))
    );

    displayExercises(filtered);
  });
}

function showNoMachines(message = null) {
  const container = document.getElementById("exercisesContainer");
  container.innerHTML = `
    <div class="no-exercises">
      <div class="no-exercises-icon">⚠️</div>
      <h2>${message || "No has seleccionado equipamiento"}</h2>
      <p>Selecciona las máquinas disponibles en tu gimnasio para ver los ejercicios recomendados</p>
      <button onclick="window.location.href='equipment.html'">
        Seleccionar Equipamiento
      </button>
    </div>
  `;
}