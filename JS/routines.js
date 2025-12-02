import { initDB, getUserById, getUserMaquinasWithDetails } from "/JS/BD.js";

let dbInstance = null;
let userData = null;
let userMachines = [];
let availableExercises = [];
let currentRoutine = null; // Nueva variable para guardar la rutina actual

// Base de datos completa de ejercicios
const exercisesDatabase = [
  // CARDIO
  { id: 1, nombre: "Carrera en Caminadora", maquina: "Caminadora", categoria: "cardio", tipo: "cardiovascular", musculos: ["Piernas", "Core"], series: "1", repeticiones: "20-30 min", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 2, nombre: "Ciclismo Estático", maquina: "Bicicleta Estática", categoria: "cardio", tipo: "cardiovascular", musculos: ["Cuádriceps", "Isquiotibiales", "Glúteos"], series: "1", repeticiones: "20-40 min", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 3, nombre: "Elíptica Completa", maquina: "Elíptica", categoria: "cardio", tipo: "cardiovascular", musculos: ["Piernas", "Brazos", "Core"], series: "1", repeticiones: "15-30 min", intensidadRecomendada: ["media", "alta"] },
  { id: 4, nombre: "Remo Cardiovascular", maquina: "Máquina de Remo", categoria: "cardio", tipo: "cardiovascular", musculos: ["Espalda", "Piernas", "Core", "Brazos"], series: "1", repeticiones: "15-20 min", intensidadRecomendada: ["media", "alta"] },
  
  // FUERZA - Pecho
  { id: 5, nombre: "Press de Pecho con Máquina", maquina: "Press de Pecho", categoria: "fuerza", tipo: "empuje", musculos: ["Pectoral", "Deltoides", "Tríceps"], series: "3-4", repeticiones: "8-12", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 6, nombre: "Press de Banca con Barra", maquina: "Barra Olímpica", categoria: "fuerza", tipo: "empuje", musculos: ["Pectoral", "Deltoides", "Tríceps"], series: "3-5", repeticiones: "6-10", intensidadRecomendada: ["media", "alta"] },
  
  // FUERZA - Piernas
  { id: 7, nombre: "Press de Piernas", maquina: "Press de Piernas", categoria: "fuerza", tipo: "piernas", musculos: ["Cuádriceps", "Glúteos", "Isquiotibiales"], series: "3-4", repeticiones: "10-15", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 8, nombre: "Extensión de Piernas", maquina: "Extensión de Piernas", categoria: "fuerza", tipo: "piernas", musculos: ["Cuádriceps"], series: "3-4", repeticiones: "12-15", intensidadRecomendada: ["baja", "media"] },
  { id: 9, nombre: "Curl de Piernas", maquina: "Curl de Piernas", categoria: "fuerza", tipo: "piernas", musculos: ["Isquiotibiales"], series: "3-4", repeticiones: "12-15", intensidadRecomendada: ["baja", "media"] },
  { id: 10, nombre: "Sentadilla con Barra", maquina: "Barra Olímpica", categoria: "fuerza", tipo: "piernas", musculos: ["Cuádriceps", "Glúteos", "Isquiotibiales", "Core"], series: "4-5", repeticiones: "6-10", intensidadRecomendada: ["media", "alta"] },
  
  // ESPALDA
  { id: 11, nombre: "Jalón al Pecho", maquina: "Polea Alta", categoria: "fuerza", tipo: "jalon", musculos: ["Dorsales", "Romboides", "Bíceps"], series: "3-4", repeticiones: "10-12", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 12, nombre: "Remo en Polea Baja", maquina: "Polea Baja", categoria: "fuerza", tipo: "jalon", musculos: ["Dorsales", "Romboides", "Trapecio"], series: "3-4", repeticiones: "10-12", intensidadRecomendada: ["media", "alta"] },
  
  // FUNCIONAL
  { id: 13, nombre: "Suspensiones TRX", maquina: "TRX", categoria: "funcional", tipo: "jalon", musculos: ["Espalda", "Core", "Brazos"], series: "3-4", repeticiones: "8-15", intensidadRecomendada: ["media", "alta"] },
  { id: 14, nombre: "Lanzamientos con Balón", maquina: "Balón Medicinal", categoria: "funcional", tipo: "potencia", musculos: ["Piernas", "Core", "Hombros"], series: "3-4", repeticiones: "10-15", intensidadRecomendada: ["media", "alta"] },
  { id: 15, nombre: "Ondas con Cuerda", maquina: "Cuerda de Batalla", categoria: "funcional", tipo: "cardiovascular", musculos: ["Hombros", "Brazos", "Core"], series: "3-4", repeticiones: "30-45 seg", intensidadRecomendada: ["alta"] },
  
  // MANCUERNAS
  { id: 16, nombre: "Curl de Bíceps", maquina: "Mancuernas", categoria: "fuerza", tipo: "jalon", musculos: ["Bíceps"], series: "3-4", repeticiones: "10-15", intensidadRecomendada: ["baja", "media", "alta"] },
  { id: 17, nombre: "Press de Hombros", maquina: "Mancuernas", categoria: "fuerza", tipo: "empuje", musculos: ["Deltoides", "Tríceps"], series: "3-4", repeticiones: "8-12", intensidadRecomendada: ["media", "alta"] },
  
  // FLEXIBILIDAD
  { id: 18, nombre: "Foam Roller", maquina: "Foam Roller", categoria: "flexibilidad", tipo: "recuperacion", musculos: ["Todos"], series: "1-2", repeticiones: "10 min", intensidadRecomendada: ["baja"] },
  { id: 19, nombre: "Yoga en Colchoneta", maquina: "Colchonetas", categoria: "flexibilidad", tipo: "movilidad", musculos: ["Todos"], series: "3-5", repeticiones: "Flujo", intensidadRecomendada: ["baja", "media"] },
  { id: 20, nombre: "Salto al Cajón", maquina: "Caja Pliométrica", categoria: "funcional", tipo: "potencia", musculos: ["Cuádriceps", "Glúteos", "Pantorrillas"], series: "3-4", repeticiones: "8-12", intensidadRecomendada: ["media", "alta"] }
];

// Mapeo de objetivos a nombres legibles
const objectiveNames = {
  "bajar-peso": "Bajar de peso",
  "aumentar-masa": "Aumentar masa muscular",
  "mejorar-resistencia": "Mejorar resistencia",
  "definicion": "Definición muscular",
  "mantener": "Mantener condición física",
  "flexibilidad": "Aumentar flexibilidad"
};

// Mapeo de intensidades
const intensityNames = {
  "baja": "Baja",
  "media": "Media",
  "alta": "Alta"
};

document.addEventListener("DOMContentLoaded", async () => {
  console.log("========== ROUTINES CARGADO ==========");

  const idUsuario = localStorage.getItem("id_usuario");
  if (!idUsuario) {
    showNoData("Debes iniciar sesión primero");
    setTimeout(() => (window.location.href = "index.html"), 2000);
    return;
  }

  try {
    dbInstance = await initDB();
    console.log("BD inicializada");

    // Cargar datos del usuario
    userData = await getUserById(parseInt(idUsuario));
    console.log("Datos del usuario:", userData);

    if (!userData.objetivoEntrenamiento || !userData.intensidadEntrenamiento) {
      showNoData("Primero debes configurar tus objetivos de entrenamiento", true);
      return;
    }

    // Cargar máquinas del usuario
    userMachines = await getUserMaquinasWithDetails(parseInt(idUsuario));
    console.log("Máquinas del usuario:", userMachines);

    if (userMachines.length === 0) {
      showNoData("Primero debes seleccionar tu equipamiento disponible", true, true);
      return;
    }

    // Filtrar ejercicios disponibles
    filterAvailableExercises();
    
    // Mostrar información del usuario
    displayUserInfo();

    // Intentar cargar rutina guardada
    loadSavedRoutine();

    // Configurar botón de generar
    setupGenerateButton();

  } catch (error) {
    console.error("Error:", error);
    showNoData("Error al cargar datos");
  }
});

function filterAvailableExercises() {
  const machineNames = userMachines.map((m) => m.nombreMaquina);
  availableExercises = exercisesDatabase.filter((ex) =>
    machineNames.includes(ex.maquina) &&
    ex.intensidadRecomendada.includes(userData.intensidadEntrenamiento)
  );
  console.log(`${availableExercises.length} ejercicios disponibles`);
}

function displayUserInfo() {
  document.getElementById("userObjective").textContent = 
    objectiveNames[userData.objetivoEntrenamiento] || "No definido";
  
  document.getElementById("userIntensity").textContent = 
    intensityNames[userData.intensidadEntrenamiento] || "No definida";
  
  document.getElementById("userMachines").textContent = userMachines.length;
}

// NUEVA FUNCIÓN: Cargar rutina guardada
function loadSavedRoutine() {
  const idUsuario = localStorage.getItem("id_usuario");
  const savedRoutineKey = `routine_${idUsuario}`;
  const savedUserConfig = `routine_config_${idUsuario}`;
  
  const savedRoutine = localStorage.getItem(savedRoutineKey);
  const savedConfig = localStorage.getItem(savedUserConfig);
  
  if (savedRoutine && savedConfig) {
    const config = JSON.parse(savedConfig);
    
    // Verificar si los objetivos han cambiado
    if (config.objetivo === userData.objetivoEntrenamiento && 
        config.intensidad === userData.intensidadEntrenamiento) {
      
      currentRoutine = JSON.parse(savedRoutine);
      console.log("Rutina cargada desde localStorage");
      displayRoutine(currentRoutine);
      
      // Cambiar el texto del botón si la rutina está completa
      if (isRoutineCompleted(currentRoutine)) {
        updateGenerateButtonText(true);
      }
    } else {
      console.log("Configuración ha cambiado, se necesita nueva rutina");
      localStorage.removeItem(savedRoutineKey);
      localStorage.removeItem(savedUserConfig);
    }
  }
}

// NUEVA FUNCIÓN: Verificar si la rutina está completa
function isRoutineCompleted(routine) {
  return routine.every(day => 
    day.ejercicios.every(ejercicio => ejercicio.completado === true)
  );
}

// NUEVA FUNCIÓN: Actualizar texto del botón
function updateGenerateButtonText(isCompleted) {
  const btn = document.getElementById("generateButton");
  if (isCompleted) {
    btn.innerHTML = '🔄 Generar Nueva Rutina';
  } else {
    btn.innerHTML = '✨ Generar Rutina Personalizada';
  }
}

function setupGenerateButton() {
  const btn = document.getElementById("generateButton");
  btn.addEventListener("click", generateRoutine);
}

function generateRoutine() {
  const loadingIndicator = document.getElementById("loadingIndicator");
  const generateButton = document.getElementById("generateButton");

  // Mostrar loading
  loadingIndicator.style.display = "block";
  generateButton.disabled = true;

  setTimeout(() => {
    const routine = createPersonalizedRoutine();
    saveRoutine(routine);
    displayRoutine(routine);
    loadingIndicator.style.display = "none";
    generateButton.disabled = false;
    updateGenerateButtonText(false);
  }, 1500);
}

// NUEVA FUNCIÓN: Guardar rutina en localStorage
function saveRoutine(routine) {
  const idUsuario = localStorage.getItem("id_usuario");
  const savedRoutineKey = `routine_${idUsuario}`;
  const savedUserConfig = `routine_config_${idUsuario}`;
  
  // Guardar rutina con estado de completado
  currentRoutine = routine.map(day => ({
    ...day,
    ejercicios: day.ejercicios.map(ej => ({
      ...ej,
      completado: false
    }))
  }));
  
  localStorage.setItem(savedRoutineKey, JSON.stringify(currentRoutine));
  
  // Guardar configuración actual
  const config = {
    objetivo: userData.objetivoEntrenamiento,
    intensidad: userData.intensidadEntrenamiento
  };
  localStorage.setItem(savedUserConfig, JSON.stringify(config));
  
  console.log("Rutina guardada en localStorage");
}

// CONTINUACIÓN DEL CÓDIGO...

function createPersonalizedRoutine() {
  const objetivo = userData.objetivoEntrenamiento;
  const intensidad = userData.intensidadEntrenamiento;

  let routine = [];

  // LÓGICA SEGÚN OBJETIVO
  if (objetivo === "bajar-peso") {
    routine = createWeightLossRoutine(intensidad);
  } else if (objetivo === "aumentar-masa") {
    routine = createMuscleGainRoutine(intensidad);
  } else if (objetivo === "mejorar-resistencia") {
    routine = createEnduranceRoutine(intensidad);
  } else if (objetivo === "definicion") {
    routine = createDefinitionRoutine(intensidad);
  } else if (objetivo === "mantener") {
    routine = createMaintenanceRoutine(intensidad);
  } else if (objetivo === "flexibilidad") {
    routine = createFlexibilityRoutine(intensidad);
  }

  return routine;
}

// RUTINA PARA BAJAR DE PESO
function createWeightLossRoutine(intensidad) {
  const cardio = availableExercises.filter(ex => ex.categoria === "cardio");
  const fuerza = availableExercises.filter(ex => ex.categoria === "fuerza");
  const funcional = availableExercises.filter(ex => ex.categoria === "funcional");

  return [
    {
      dia: "Día 1: Cardio + Core",
      enfoque: "Quema de calorías",
      duracion: "45-60 min",
      ejercicios: [
        ...selectUniqueRandom(cardio, 1),
        ...selectUniqueRandom(funcional, 2)
      ],
      tips: "Mantén un ritmo constante y controla tu frecuencia cardíaca. Hidratación es clave."
    },
    {
      dia: "Día 2: Fuerza Total",
      enfoque: "Construcción muscular",
      duracion: "40-50 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "empuje", 2),
        ...selectUniqueByType(fuerza, "piernas", 2),
        ...selectUniqueByType(fuerza, "jalon", 1)
      ],
      tips: "El músculo quema calorías en reposo. Fortalécete para acelerar tu metabolismo."
    },
    {
      dia: "Día 3: HIIT Funcional",
      enfoque: "Alta intensidad",
      duracion: "30-40 min",
      ejercicios: [
        ...selectUniqueRandom(funcional, 2),
        ...selectUniqueRandom(cardio, 1),
        ...selectUniqueRandom(fuerza, 2)
      ],
      tips: "Trabaja en circuitos: 40 seg trabajo, 20 seg descanso. Repite 3-4 rondas."
    },
    {
      dia: "Día 4: Recuperación Activa",
      enfoque: "Movilidad y cardio suave",
      duracion: "30 min",
      ejercicios: [
        ...selectUniqueByCategory(availableExercises, "flexibilidad", 2),
        ...selectUniqueRandom(cardio, 1, ["baja"])
      ],
      tips: "Día de recuperación. Mantén intensidad baja y enfócate en la técnica."
    },
    {
      dia: "Día 5: Full Body",
      enfoque: "Todo el cuerpo",
      duracion: "50-60 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "piernas", 2),
        ...selectUniqueByType(fuerza, "empuje", 1),
        ...selectUniqueByType(fuerza, "jalon", 1),
        ...selectUniqueRandom(cardio, 1)
      ],
      tips: "Entrena todo el cuerpo. Descansa 60 seg entre series."
    }
  ];
}

// RUTINA PARA AUMENTAR MASA
function createMuscleGainRoutine(intensidad) {
  const fuerza = availableExercises.filter(ex => ex.categoria === "fuerza");

  return [
    {
      dia: "Día 1: Pecho + Tríceps",
      enfoque: "Empuje superior",
      duracion: "60-70 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "empuje", 3),
        ...selectUniqueByMuscle(fuerza, "Tríceps", 2)
      ],
      tips: "Enfócate en la conexión mente-músculo. Descansa 90-120 seg entre series."
    },
    {
      dia: "Día 2: Espalda + Bíceps",
      enfoque: "Jalón superior",
      duracion: "60-70 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "jalon", 3),
        ...selectUniqueByMuscle(fuerza, "Bíceps", 2)
      ],
      tips: "Tira con los codos, no con las manos. Contrae escápulas al final del movimiento."
    },
    {
      dia: "Día 3: Piernas Completas",
      enfoque: "Tren inferior",
      duracion: "70-80 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "piernas", 4)
      ],
      tips: "El día más importante. Come bien antes. Usa cinturón en ejercicios pesados."
    },
    {
      dia: "Día 4: Hombros + Core",
      enfoque: "Deltoides",
      duracion: "50-60 min",
      ejercicios: [
        ...selectUniqueByMuscle(fuerza, "Deltoides", 3),
        ...selectUniqueRandom(availableExercises.filter(ex => ex.categoria === "funcional"), 2)
      ],
      tips: "Calienta muy bien los hombros. No uses impulso, movimientos controlados."
    },
    {
      dia: "Día 5: Full Body Potencia",
      enfoque: "Todo el cuerpo",
      duracion: "60 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "piernas", 2),
        ...selectUniqueByType(fuerza, "empuje", 1),
        ...selectUniqueByType(fuerza, "jalon", 1)
      ],
      tips: "Ejercicios compuestos pesados. 5-8 reps por serie."
    }
  ];
}

// RUTINA PARA RESISTENCIA
function createEnduranceRoutine(intensidad) {
  const cardio = availableExercises.filter(ex => ex.categoria === "cardio");
  const funcional = availableExercises.filter(ex => ex.categoria === "funcional");
  const fuerza = availableExercises.filter(ex => ex.categoria === "fuerza");

  return [
    {
      dia: "Día 1: Cardio Largo",
      enfoque: "Resistencia aeróbica",
      duracion: "45-60 min",
      ejercicios: [
        ...selectUniqueRandom(cardio, 2)
      ],
      tips: "Mantén ritmo constante en zona 2-3 (60-75% FCmax). Conversación posible."
    },
    {
      dia: "Día 2: Circuito Funcional",
      enfoque: "Resistencia muscular",
      duracion: "40-50 min",
      ejercicios: [
        ...selectUniqueRandom(funcional, 3),
        ...selectUniqueRandom(fuerza, 2)
      ],
      tips: "Altas repeticiones (15-20), poco descanso (30 seg). 4-5 rondas."
    },
    {
      dia: "Día 3: Intervalos",
      enfoque: "HIIT",
      duracion: "30-40 min",
      ejercicios: [
        ...selectUniqueRandom(cardio, 2),
        ...selectUniqueRandom(funcional, 1)
      ],
      tips: "Intervalos: 2 min intenso, 1 min suave. Repite 8-10 veces."
    },
    {
      dia: "Día 4: Fuerza-Resistencia",
      enfoque: "Fuerza con volumen",
      duracion: "50 min",
      ejercicios: [
        ...selectUniqueRandom(fuerza, 4)
      ],
      tips: "12-15 reps, descanso corto (45 seg). Construye resistencia muscular."
    },
    {
      dia: "Día 5: Resistencia Mixta",
      enfoque: "Todo junto",
      duracion: "60 min",
      ejercicios: [
        ...selectUniqueRandom(cardio, 1),
        ...selectUniqueRandom(funcional, 2),
        ...selectUniqueRandom(fuerza, 2)
      ],
      tips: "Combina todo. Mantén intensidad moderada-alta sostenible."
    }
  ];
}

// RUTINA PARA DEFINICIÓN
function createDefinitionRoutine(intensidad) {
  const fuerza = availableExercises.filter(ex => ex.categoria === "fuerza");
  const cardio = availableExercises.filter(ex => ex.categoria === "cardio");
  const funcional = availableExercises.filter(ex => ex.categoria === "funcional");

  return [
    {
      dia: "Día 1: Superior + Cardio",
      enfoque: "Definición superior",
      duracion: "50-60 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "empuje", 2),
        ...selectUniqueByType(fuerza, "jalon", 2),
        ...selectUniqueRandom(cardio, 1)
      ],
      tips: "10-12 reps, descanso 60 seg. Termina con 15 min cardio moderado."
    },
    {
      dia: "Día 2: Piernas + HIIT",
      enfoque: "Tonificación inferior",
      duracion: "50-60 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "piernas", 3),
        ...selectUniqueRandom(funcional, 2)
      ],
      tips: "Alto volumen, descanso medio. HIIT al final 15 min."
    },
    {
      dia: "Día 3: Circuito Full Body",
      enfoque: "Quema + tonificación",
      duracion: "45 min",
      ejercicios: [
        ...selectUniqueRandom(fuerza, 4),
        ...selectUniqueRandom(funcional, 1)
      ],
      tips: "Circuito: hace todos los ejercicios seguidos, descansa 2 min. 3-4 rondas."
    },
    {
      dia: "Día 4: Cardio + Core",
      enfoque: "Quema de grasa",
      duracion: "40 min",
      ejercicios: [
        ...selectUniqueRandom(cardio, 1),
        ...selectUniqueRandom(funcional, 3)
      ],
      tips: "Cardio 25 min, luego core intenso 15 min."
    },
    {
      dia: "Día 5: Definición Total",
      enfoque: "Todo el cuerpo",
      duracion: "55 min",
      ejercicios: [
        ...selectUniqueByType(fuerza, "piernas", 1),
        ...selectUniqueByType(fuerza, "empuje", 1),
        ...selectUniqueByType(fuerza, "jalon", 1),
        ...selectUniqueRandom(funcional, 1),
        ...selectUniqueRandom(cardio, 1)
      ],
      tips: "Ejercicios variados. 12-15 reps. Mantén ritmo alto."
    }
  ];
}

// RUTINA PARA MANTENIMIENTO
function createMaintenanceRoutine(intensidad) {
  const all = availableExercises;

  return [
    {
      dia: "Día 1: Full Body Balanceado",
      enfoque: "Todo el cuerpo",
      duracion: "45 min",
      ejercicios: [
        ...selectUniqueByCategory(all, "fuerza", 3),
        ...selectUniqueByCategory(all, "cardio", 1)
      ],
      tips: "Entrenamiento balanceado. 10-12 reps, descanso normal."
    },
    {
      dia: "Día 2: Cardio + Movilidad",
      enfoque: "Cardiovascular",
      duracion: "40 min",
      ejercicios: [
        ...selectUniqueByCategory(all, "cardio", 1),
        ...selectUniqueByCategory(all, "flexibilidad", 1),
        ...selectUniqueByCategory(all, "funcional", 1)
      ],
      tips: "Mantén tu capacidad cardiovascular. Ritmo moderado."
    },
    {
      dia: "Día 3: Fuerza General",
      enfoque: "Mantenimiento muscular",
      duracion: "45 min",
      ejercicios: [
        ...selectUniqueByCategory(all, "fuerza", 4)
      ],
      tips: "No busques PRs, mantén tu fuerza actual. Técnica perfecta."
    }
  ];
}

// RUTINA PARA FLEXIBILIDAD
function createFlexibilityRoutine(intensidad) {
  const flexibilidad = availableExercises.filter(ex => ex.categoria === "flexibilidad");
  const funcional = availableExercises.filter(ex => ex.categoria === "funcional");
  const cardio = availableExercises.filter(ex => ex.categoria === "cardio");

  return [
    {
      dia: "Día 1: Yoga & Movilidad",
      enfoque: "Flexibilidad completa",
      duracion: "45 min",
      ejercicios: [
        ...selectUniqueRandom(flexibilidad, 2),
        ...selectUniqueRandom(funcional, 1)
      ],
      tips: "Movimientos lentos y controlados. Respira profundamente."
    },
    {
      dia: "Día 2: Funcional Suave",
      enfoque: "Movilidad activa",
      duracion: "40 min",
      ejercicios: [
        ...selectUniqueRandom(funcional, 3),
        ...selectUniqueRandom(cardio, 1, ["baja"])
      ],
      tips: "Enfócate en rango de movimiento completo."
    },
    {
      dia: "Día 3: Estiramiento Profundo",
      enfoque: "Recuperación",
      duracion: "30 min",
      ejercicios: [
        ...selectUniqueRandom(flexibilidad, 2)
      ],
      tips: "Mantén cada estiramiento 30-60 seg. No rebotes."
    }
  ];
}

// FUNCIONES AUXILIARES MEJORADAS PARA EVITAR DUPLICADOS

// Variable global para rastrear ejercicios ya usados en la rutina actual
let usedExerciseIds = new Set();

// Reiniciar el tracking de ejercicios usados
function resetUsedExercises() {
  usedExerciseIds.clear();
}

// NUEVA: Selección aleatoria sin duplicados
function selectUniqueRandom(array, count, intensityFilter = null) {
  let filtered = array.filter(ex => !usedExerciseIds.has(ex.id));
  
  if (intensityFilter) {
    filtered = filtered.filter(ex => 
      ex.intensidadRecomendada.some(i => intensityFilter.includes(i))
    );
  }
  
  const shuffled = filtered.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(count, shuffled.length));
  
  // Marcar como usados
  selected.forEach(ex => usedExerciseIds.add(ex.id));
  
  return selected;
}

// NUEVA: Selección por tipo sin duplicados
function selectUniqueByType(array, type, count) {
  const filtered = array.filter(ex => ex.tipo === type && !usedExerciseIds.has(ex.id));
  return selectUniqueRandom(filtered, count);
}

// NUEVA: Selección por músculo sin duplicados
function selectUniqueByMuscle(array, muscle, count) {
  const filtered = array.filter(ex => 
    ex.musculos.some(m => m.includes(muscle)) && !usedExerciseIds.has(ex.id)
  );
  return selectUniqueRandom(filtered, count);
}

// NUEVA: Selección por categoría sin duplicados
function selectUniqueByCategory(array, category, count) {
  const filtered = array.filter(ex => ex.categoria === category && !usedExerciseIds.has(ex.id));
  return selectUniqueRandom(filtered, count);
}

function displayRoutine(routine) {
  const container = document.getElementById("routinesContainer");
  container.innerHTML = "";

  routine.forEach((day, dayIndex) => {
    const dayCard = createDayCard(day, dayIndex);
    container.appendChild(dayCard);
  });
}

function createDayCard(day, dayIndex) {
  const card = document.createElement("div");
  card.className = "routine-card";

  const exercisesList = day.ejercicios
    .map((ex, index) => `
      <div class="exercise-item ${ex.completado ? 'completed' : ''}" data-day="${dayIndex}" data-exercise="${index}">
        <div class="exercise-number">${index + 1}</div>
        <div class="exercise-info">
          <div class="exercise-name">${ex.nombre}</div>
          <div class="exercise-details">${ex.series} series × ${ex.repeticiones}</div>
          <div class="exercise-machine">🏋️ ${ex.maquina}</div>
        </div>
        <div class="exercise-checkbox">
          <input type="checkbox" 
                 id="ex-${dayIndex}-${index}" 
                 ${ex.completado ? 'checked' : ''}
                 onchange="toggleExerciseComplete(${dayIndex}, ${index})">
          <label for="ex-${dayIndex}-${index}">✓</label>
        </div>
      </div>
    `)
    .join("");

  card.innerHTML = `
    <div class="routine-header">
      <div>
        <div class="routine-day">${day.dia}</div>
        <div class="routine-focus">${day.enfoque}</div>
      </div>
      <div class="routine-duration">⏱️ ${day.duracion}</div>
    </div>
    <div class="exercises-list">
      ${exercisesList}
    </div>
    <div class="routine-tips">
      <div class="routine-tips-title">💡 Consejo del día</div>
      <div class="routine-tips-content">${day.tips}</div>
    </div>
  `;

  return card;
}

// NUEVA FUNCIÓN: Marcar ejercicio como completado
window.toggleExerciseComplete = function(dayIndex, exerciseIndex) {
  if (!currentRoutine) return;
  
  // Actualizar estado
  currentRoutine[dayIndex].ejercicios[exerciseIndex].completado = 
    !currentRoutine[dayIndex].ejercicios[exerciseIndex].completado;
  
  // Guardar en localStorage
  const idUsuario = localStorage.getItem("id_usuario");
  const savedRoutineKey = `routine_${idUsuario}`;
  localStorage.setItem(savedRoutineKey, JSON.stringify(currentRoutine));
  
  // Actualizar visualmente
  const exerciseItem = document.querySelector(`[data-day="${dayIndex}"][data-exercise="${exerciseIndex}"]`);
  if (exerciseItem) {
    exerciseItem.classList.toggle('completed');
  }
  
  // Verificar si toda la rutina está completa
  if (isRoutineCompleted(currentRoutine)) {
    updateGenerateButtonText(true);
    showCompletionMessage();
  }
  
  console.log("Ejercicio actualizado:", currentRoutine[dayIndex].ejercicios[exerciseIndex]);
};

// NUEVA FUNCIÓN: Mostrar mensaje de completado
function showCompletionMessage() {
  const container = document.getElementById("routinesContainer");
  
  const message = document.createElement("div");
  message.className = "completion-message";
  message.innerHTML = `
    <div class="completion-icon">🎉</div>
    <h3>¡Felicitaciones!</h3>
    <p>Has completado toda tu rutina semanal. Puedes generar una nueva rutina cuando estés listo.</p>
  `;
  
  container.insertBefore(message, container.firstChild);
  
  // Scroll suave hacia el mensaje
  message.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showNoData(message, showHealthButton = false, showEquipmentButton = false) {
  const container = document.getElementById("routinesContainer");
  
  let buttons = "";
  if (showHealthButton) {
    buttons += `<button onclick="window.location.href='healthData.html'" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 12px 30px; border-radius: 10px; font-weight: 600; cursor: pointer; margin: 10px;">Configurar Objetivos</button>`;
  }
  if (showEquipmentButton) {
    buttons += `<button onclick="window.location.href='equipment.html'" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 12px 30px; border-radius: 10px; font-weight: 600; cursor: pointer; margin: 10px;">Seleccionar Equipamiento</button>`;
  }
  
  container.innerHTML = `
    <div class="no-routine">
      <div class="no-routine-icon">⚠️</div>
      <h2>${message}</h2>
      <p>Completa tu perfil para generar rutinas personalizadas</p>
      ${buttons}
    </div>
  `;
}

// Modificar la función de generación para resetear ejercicios usados
const originalGenerateRoutine = generateRoutine;
generateRoutine = function() {
  resetUsedExercises(); // Resetear antes de generar nueva rutina
  originalGenerateRoutine();
};

// Agregar estilos CSS adicionales necesarios
const style = document.createElement('style');
style.textContent = `
  .exercise-item {
    position: relative;
    transition: all 0.3s;
  }
  
  .exercise-item.completed {
    opacity: 0.6;
    background: linear-gradient(135deg, #d4edda, #c3e6cb) !important;
  }
  
  .exercise-item.completed .exercise-name {
    text-decoration: line-through;
    color: #28a745;
  }
  
  .exercise-checkbox {
    position: absolute;
    top: 15px;
    right: 15px;
  }
  
  .exercise-checkbox input[type="checkbox"] {
    display: none;
  }
  
  .exercise-checkbox label {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: 2px solid #667eea;
    border-radius: 50%;
    cursor: pointer;
    transition: all 0.3s;
    background: white;
    color: transparent;
    font-size: 18px;
    font-weight: bold;
  }
  
  .exercise-checkbox input[type="checkbox"]:checked + label {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    transform: scale(1.1);
  }
  
  .exercise-checkbox label:hover {
    transform: scale(1.1);
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }
  
  .completion-message {
    background: linear-gradient(135deg, #26de81, #20bf6b);
    color: white;
    padding: 30px;
    border-radius: 20px;
    text-align: center;
    margin-bottom: 30px;
    box-shadow: 0 10px 30px rgba(38, 222, 129, 0.3);
    animation: slideDown 0.5s ease-out;
  }
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .completion-icon {
    font-size: 64px;
    margin-bottom: 15px;
  }
  
  .completion-message h3 {
    font-size: 28px;
    margin-bottom: 10px;
  }
  
  .completion-message p {
    font-size: 16px;
    opacity: 0.9;
  }
`;
document.head.appendChild(style);