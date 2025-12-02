import { initDB, getUserById, updateUser } from "/JS/BD.js";

let dbInstance = null;
let currentUserData = null;

document.addEventListener("DOMContentLoaded", async () => {
  console.log("========== INICIANDO PROFILE ==========");

  // Verificar si hay usuario logueado
  const idUsuario = localStorage.getItem("id_usuario");
  
  if (!idUsuario) {
    console.error("No hay usuario logueado");
    alert("Debes iniciar sesión primero");
    window.location.href = "index.html";
    return;
  }

  try {
    // Inicializar BD
    console.log("Inicializando BD...");
    dbInstance = await initDB();
    console.log("BD inicializada:", dbInstance.name);

    // Obtener datos del usuario
    console.log("Obteniendo datos del usuario ID:", idUsuario);
    const usuario = await getUserById(parseInt(idUsuario));
    
    if (!usuario) {
      console.error("Usuario no encontrado");
      alert("Error: Usuario no encontrado");
      window.location.href = "index.html";
      return;
    }

    currentUserData = usuario;
    console.log("Datos del usuario obtenidos:", usuario);
    mostrarDatosUsuario(usuario);

  } catch (error) {
    console.error("Error al cargar perfil:", error);
    alert("Error al cargar los datos del perfil");
  }

  // Configurar eventos de los botones
  setupEventListeners();

  console.log("PROFILE.JS LISTO");
});

function setupEventListeners() {
  const updateButton = document.getElementById("updateButton");
  const modal = document.getElementById("updateModal");
  const closeModal = document.getElementById("closeModal");
  const cancelButton = document.getElementById("cancelButton");
  const updateForm = document.getElementById("updateForm");
  const logoutButton = document.getElementById("logoutButton");

  // Abrir modal
  if (updateButton) {
    updateButton.addEventListener("click", () => {
      console.log("Abriendo modal de actualización");
      openUpdateModal();
    });
  }

  // Cerrar modal
  if (closeModal) {
    closeModal.addEventListener("click", () => {
      closeUpdateModal();
    });
  }

  if (cancelButton) {
    cancelButton.addEventListener("click", () => {
      closeUpdateModal();
    });
  }

  // Cerrar modal al hacer click fuera
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeUpdateModal();
      }
    });
  }

  // Enviar formulario
  if (updateForm) {
    updateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await handleUpdateSubmit();
    });
  }

  // Cerrar sesión
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      console.log("Cerrando sesión...");
      
      // Confirmar antes de cerrar sesión
      if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
        // Limpiar localStorage
        localStorage.removeItem("currentUser");
        localStorage.removeItem("id_usuario");
        
        console.log("Sesión cerrada, redirigiendo al login...");
        
        // Redirigir al login
        window.location.href = "index.html";
      }
    });
  }
}

function openUpdateModal() {
  const modal = document.getElementById("updateModal");
  
  if (!currentUserData) {
    showModalMessage("Error al cargar datos", "error");
    return;
  }

  // Llenar el formulario con los datos actuales
  document.getElementById("editEdad").value = currentUserData.edad || "";
  document.getElementById("editPeso").value = currentUserData.peso || "";
  document.getElementById("editAltura").value = currentUserData.altura || "";
  document.getElementById("editTipoSangre").value = currentUserData.tipoSangre || "";
  document.getElementById("editPecho").value = currentUserData.pecho || "";
  document.getElementById("editCintura").value = currentUserData.cintura || "";
  document.getElementById("editCadera").value = currentUserData.cadera || "";
  document.getElementById("editBrazo").value = currentUserData.brazo || "";
  document.getElementById("editPresion").value = currentUserData.presionArterial || "";
  document.getElementById("editFrecuencia").value = currentUserData.frecuenciaCardiaca || "";
  
  // Objetivos de entrenamiento
  document.getElementById("editObjetivo").value = currentUserData.objetivoEntrenamiento || "";
  
  // Intensidad (radio buttons)
  if (currentUserData.intensidadEntrenamiento) {
    const intensidadRadio = document.querySelector(`input[name="editIntensidad"][value="${currentUserData.intensidadEntrenamiento}"]`);
    if (intensidadRadio) {
      intensidadRadio.checked = true;
    }
  }

  // Mostrar modal
  modal.classList.add("show");
  document.body.style.overflow = "hidden"; // Prevenir scroll del body
}

function closeUpdateModal() {
  const modal = document.getElementById("updateModal");
  const modalMessage = document.getElementById("modalMessage");
  
  modal.classList.remove("show");
  document.body.style.overflow = ""; // Restaurar scroll
  
  // Limpiar mensaje
  if (modalMessage) {
    modalMessage.classList.remove("show", "success", "error");
    modalMessage.textContent = "";
  }
}

async function handleUpdateSubmit() {
  console.log("Procesando actualización de datos...");

  const idUsuario = localStorage.getItem("id_usuario");
  
  if (!idUsuario || !currentUserData) {
    showModalMessage("Error: No se pudo identificar al usuario", "error");
    return;
  }

  // Obtener valores del formulario
  const edad = document.getElementById("editEdad").value;
  const peso = document.getElementById("editPeso").value;
  const altura = document.getElementById("editAltura").value;
  const tipoSangre = document.getElementById("editTipoSangre").value;
  const pecho = document.getElementById("editPecho").value;
  const cintura = document.getElementById("editCintura").value;
  const cadera = document.getElementById("editCadera").value;
  const brazo = document.getElementById("editBrazo").value;
  const presionArterial = document.getElementById("editPresion").value;
  const frecuenciaCardiaca = document.getElementById("editFrecuencia").value;
  
  // Objetivos de entrenamiento
  const objetivoEntrenamiento = document.getElementById("editObjetivo").value;
  const intensidadRadio = document.querySelector('input[name="editIntensidad"]:checked');
  const intensidadEntrenamiento = intensidadRadio ? intensidadRadio.value : "";

  // Validaciones básicas
  if (peso && (isNaN(peso) || parseFloat(peso) <= 0)) {
    showModalMessage("El peso debe ser un número válido mayor a 0", "error");
    return;
  }

  if (altura && (isNaN(altura) || parseFloat(altura) <= 0)) {
    showModalMessage("La altura debe ser un número válido mayor a 0", "error");
    return;
  }

  try {
    // Crear objeto con datos actualizados
    const datosActualizados = {
      ...currentUserData,
      edad: edad ? parseInt(edad) : currentUserData.edad,
      peso: peso ? parseFloat(peso) : currentUserData.peso,
      altura: altura ? parseFloat(altura) : currentUserData.altura,
      tipoSangre: tipoSangre || currentUserData.tipoSangre,
      pecho: pecho ? parseFloat(pecho) : currentUserData.pecho,
      cintura: cintura ? parseFloat(cintura) : currentUserData.cintura,
      cadera: cadera ? parseFloat(cadera) : currentUserData.cadera,
      brazo: brazo ? parseFloat(brazo) : currentUserData.brazo,
      presionArterial: presionArterial || currentUserData.presionArterial,
      frecuenciaCardiaca: frecuenciaCardiaca ? parseInt(frecuenciaCardiaca) : currentUserData.frecuenciaCardiaca,
      objetivoEntrenamiento: objetivoEntrenamiento || currentUserData.objetivoEntrenamiento,
      intensidadEntrenamiento: intensidadEntrenamiento || currentUserData.intensidadEntrenamiento,
      fechaActualizacion: new Date().toISOString()
    };

    console.log("Datos a actualizar:", datosActualizados);

    // Actualizar en la base de datos
    await updateUser(parseInt(idUsuario), datosActualizados);
    
    console.log("Usuario actualizado exitosamente");

    // Actualizar datos en memoria
    currentUserData = datosActualizados;

    // Actualizar localStorage
    const currentSession = JSON.parse(localStorage.getItem("currentUser") || "{}");
    currentSession.peso = datosActualizados.peso;
    currentSession.altura = datosActualizados.altura;
    currentSession.edad = datosActualizados.edad;
    currentSession.objetivoEntrenamiento = datosActualizados.objetivoEntrenamiento;
    currentSession.intensidadEntrenamiento = datosActualizados.intensidadEntrenamiento;
    localStorage.setItem("currentUser", JSON.stringify(currentSession));

    // Mostrar mensaje de éxito
    showModalMessage("✅ Datos actualizados correctamente", "success");

    // Actualizar vista después de 1 segundo
    setTimeout(() => {
      mostrarDatosUsuario(datosActualizados);
      closeUpdateModal();
    }, 1500);

  } catch (error) {
    console.error("Error al actualizar datos:", error);
    showModalMessage("❌ Error al actualizar los datos: " + error, "error");
  }
}

function showModalMessage(msg, type) {
  const modalMessage = document.getElementById("modalMessage");
  
  if (modalMessage) {
    modalMessage.textContent = msg;
    modalMessage.className = `message show ${type}`;
    
    // Auto-ocultar mensajes de error después de 5 segundos
    if (type === "error") {
      setTimeout(() => {
        modalMessage.classList.remove("show");
      }, 5000);
    }
  }
  
  console.log(`[${type.toUpperCase()}] ${msg}`);
}

function mostrarDatosUsuario(usuario) {
  console.log("Mostrando datos del usuario...");
  
  let datosIncompletos = false;

  // Header del perfil
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const profileAvatar = document.getElementById("profileAvatar");

  if (profileName && usuario.nombre) {
    profileName.textContent = usuario.nombre;
  }

  if (profileEmail && usuario.email) {
    profileEmail.textContent = usuario.email;
  }

  if (profileAvatar && usuario.nombre) {
    const inicial = usuario.nombre.charAt(0).toUpperCase();
    profileAvatar.textContent = inicial;
  }

  // Datos básicos
  mostrarDato("dataEdad", usuario.edad, "años", () => datosIncompletos = true);
  mostrarDato("dataPeso", usuario.peso, "kg", () => datosIncompletos = true);
  mostrarDato("dataAltura", usuario.altura, "cm", () => datosIncompletos = true);
  mostrarDato("dataTipoSangre", usuario.tipoSangre, "", () => datosIncompletos = true);

  // Objetivos de entrenamiento
  const objetivosMap = {
    "bajar-peso": "Bajar de peso",
    "aumentar-masa": "Aumentar masa muscular",
    "mejorar-resistencia": "Mejorar resistencia",
    "definicion": "Definición muscular",
    "mantener": "Mantener condición física",
    "flexibilidad": "Aumentar flexibilidad"
  };
  
  const intensidadesMap = {
    "baja": "Baja",
    "media": "Media",
    "alta": "Alta"
  };

  mostrarDato("dataObjetivo", usuario.objetivoEntrenamiento ? objetivosMap[usuario.objetivoEntrenamiento] : null, "", () => datosIncompletos = true);
  mostrarDato("dataIntensidad", usuario.intensidadEntrenamiento ? intensidadesMap[usuario.intensidadEntrenamiento] : null, "", () => datosIncompletos = true);

  // Medidas corporales
  mostrarDato("dataPecho", usuario.pecho, "cm", () => datosIncompletos = true);
  mostrarDato("dataCintura", usuario.cintura, "cm", () => datosIncompletos = true);
  mostrarDato("dataCadera", usuario.cadera, "cm", () => datosIncompletos = true);
  mostrarDato("dataBrazo", usuario.brazo, "cm", () => datosIncompletos = true);

  // Datos cardiovasculares
  mostrarDato("dataPresion", usuario.presionArterial, "mmHg", () => datosIncompletos = true);
  mostrarDato("dataFrecuencia", usuario.frecuenciaCardiaca, "bpm", () => datosIncompletos = true);

  // Mostrar alerta si hay datos incompletos
  if (datosIncompletos) {
    const alertMessage = document.getElementById("alertMessage");
    if (alertMessage) {
      alertMessage.classList.add("show");
    }
  }

  console.log("Datos mostrados. Datos incompletos:", datosIncompletos);
}

function mostrarDato(elementId, valor, unidad, onEmpty) {
  const elemento = document.getElementById(elementId);
  
  if (!elemento) {
    console.warn(`Elemento ${elementId} no encontrado`);
    return;
  }

  // Limpiar skeleton
  elemento.innerHTML = "";

  if (valor !== undefined && valor !== null && valor !== "") {
    // Tiene valor
    elemento.classList.remove("empty");
    
    if (unidad) {
      elemento.innerHTML = `${valor}<span class="data-unit">${unidad}</span>`;
    } else {
      elemento.textContent = valor;
    }
  } else {
    // No tiene valor
    elemento.classList.add("empty");
    elemento.textContent = "No registrado";
    
    if (onEmpty && typeof onEmpty === "function") {
      onEmpty();
    }
  }
}

// ============================================
// SISTEMA DE INFORMES SEMANALES
// Agregar al final de profile.js
// ============================================

// Configurar botón de informe
document.addEventListener('DOMContentLoaded', function() {
    const reportButton = document.getElementById('reportButton');
    const reportModal = document.getElementById('reportModal');
    const closeReportModal = document.getElementById('closeReportModal');
    
    if (reportButton) {
        reportButton.addEventListener('click', generateWeeklyReport);
    }
    
    if (closeReportModal) {
        closeReportModal.addEventListener('click', () => {
            reportModal.classList.remove('show');
            document.body.style.overflow = '';
        });
    }
    
    if (reportModal) {
        reportModal.addEventListener('click', (e) => {
            if (e.target === reportModal) {
                reportModal.classList.remove('show');
                document.body.style.overflow = '';
            }
        });
    }
});

// Función principal para generar el informe
function generateWeeklyReport() {
    const idUsuario = localStorage.getItem("id_usuario");
    const savedRoutineKey = `routine_${idUsuario}`;
    const savedRoutine = localStorage.getItem(savedRoutineKey);
    
    const modal = document.getElementById('reportModal');
    const content = document.getElementById('reportContent');
    
    if (!savedRoutine) {
        content.innerHTML = `
            <div class="no-report">
                <div class="no-report-icon">📭</div>
                <h3>No hay rutina activa</h3>
                <p>Primero debes generar una rutina de entrenamiento para ver tu informe semanal.</p>
                <button onclick="window.location.href='routines.html'" class="btn btn-save" style="margin-top: 20px;">
                    Ir a Rutinas
                </button>
            </div>
        `;
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        return;
    }
    
    const routine = JSON.parse(savedRoutine);
    const report = analyzeRoutine(routine);
    
    content.innerHTML = generateReportHTML(report, routine);
    
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    
    // Animar la barra de progreso
    setTimeout(() => {
        const progressBar = document.querySelector('.progress-fill');
        if (progressBar) {
            progressBar.style.width = report.progressPercentage + '%';
        }
    }, 100);
}

// Analizar la rutina y obtener estadísticas
function analyzeRoutine(routine) {
    let totalExercises = 0;
    let completedExercises = 0;
    let totalDays = routine.length;
    let completedDays = 0;
    
    const exercisesByCategory = {
        cardio: { completed: 0, total: 0 },
        fuerza: { completed: 0, total: 0 },
        funcional: { completed: 0, total: 0 },
        flexibilidad: { completed: 0, total: 0 }
    };
    
    const muscleGroups = {};
    const completedExercisesList = [];
    const pendingExercisesList = [];
    
    routine.forEach((day, dayIndex) => {
        let dayCompleted = true;
        
        day.ejercicios.forEach((ejercicio, exIndex) => {
            totalExercises++;
            
            // Contar por categoría
            if (exercisesByCategory[ejercicio.categoria]) {
                exercisesByCategory[ejercicio.categoria].total++;
            }
            
            // Contar músculos trabajados
            if (ejercicio.musculos) {
                ejercicio.musculos.forEach(musculo => {
                    if (!muscleGroups[musculo]) {
                        muscleGroups[musculo] = { completed: 0, total: 0 };
                    }
                    muscleGroups[musculo].total++;
                });
            }
            
            if (ejercicio.completado) {
                completedExercises++;
                
                if (exercisesByCategory[ejercicio.categoria]) {
                    exercisesByCategory[ejercicio.categoria].completed++;
                }
                
                if (ejercicio.musculos) {
                    ejercicio.musculos.forEach(musculo => {
                        if (muscleGroups[musculo]) {
                            muscleGroups[musculo].completed++;
                        }
                    });
                }
                
                completedExercisesList.push({
                    nombre: ejercicio.nombre,
                    dia: day.dia,
                    series: ejercicio.series,
                    repeticiones: ejercicio.repeticiones
                });
            } else {
                dayCompleted = false;
                pendingExercisesList.push({
                    nombre: ejercicio.nombre,
                    dia: day.dia
                });
            }
        });
        
        if (dayCompleted && day.ejercicios.length > 0) {
            completedDays++;
        }
    });
    
    const progressPercentage = totalExercises > 0 
        ? Math.round((completedExercises / totalExercises) * 100) 
        : 0;
    
    // Calcular tiempo estimado de entrenamiento
    const estimatedMinutes = routine.reduce((total, day) => {
        const duration = day.duracion.match(/\d+/g);
        return total + (duration ? parseInt(duration[0]) : 0);
    }, 0);
    
    // Determinar el músculo más trabajado
    let mostWorkedMuscle = null;
    let maxMuscleWork = 0;
    Object.keys(muscleGroups).forEach(muscle => {
        if (muscleGroups[muscle].completed > maxMuscleWork) {
            maxMuscleWork = muscleGroups[muscle].completed;
            mostWorkedMuscle = muscle;
        }
    });
    
    return {
        totalExercises,
        completedExercises,
        totalDays,
        completedDays,
        progressPercentage,
        exercisesByCategory,
        muscleGroups,
        completedExercisesList,
        pendingExercisesList,
        estimatedMinutes,
        mostWorkedMuscle
    };
}

// Generar HTML del informe
function generateReportHTML(report, routine) {
    const userData = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Mapeo de nombres de objetivos
    const objectiveNames = {
        "bajar-peso": "Bajar de peso",
        "aumentar-masa": "Aumentar masa muscular",
        "mejorar-resistencia": "Mejorar resistencia",
        "definicion": "Definición muscular",
        "mantener": "Mantener condición física",
        "flexibilidad": "Aumentar flexibilidad"
    };
    
    const intensityNames = {
        "baja": "Baja",
        "media": "Media",
        "alta": "Alta"
    };
    
    const objetivo = objectiveNames[userData.objetivoEntrenamiento] || "No definido";
    const intensidad = intensityNames[userData.intensidadEntrenamiento] || "No definida";
    
    let html = `
        <!-- Resumen General -->
        <div class="report-section">
            <div class="report-section-title">
                <span>📈</span>
                Resumen General
            </div>
            <p style="color: #666; margin-bottom: 15px;">
                <strong>Objetivo:</strong> ${objetivo} | 
                <strong>Intensidad:</strong> ${intensidad}
            </p>
            <div class="report-stats">
                <div class="stat-card">
                    <div class="stat-value">${report.completedExercises}/${report.totalExercises}</div>
                    <div class="stat-label">Ejercicios Completados</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${report.completedDays}/${report.totalDays}</div>
                    <div class="stat-label">Días Completados</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${report.estimatedMinutes}</div>
                    <div class="stat-label">Minutos Totales</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${report.progressPercentage}%</div>
                    <div class="stat-label">Progreso Total</div>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: 0%;">
                    ${report.progressPercentage}%
                </div>
            </div>
        </div>
        
        <!-- Ejercicios por Categoría -->
        <div class="report-section">
            <div class="report-section-title">
                <span>🎯</span>
                Ejercicios por Categoría
            </div>
            <div class="report-stats">
    `;
    
    Object.keys(report.exercisesByCategory).forEach(category => {
        const data = report.exercisesByCategory[category];
        if (data.total > 0) {
            const percentage = Math.round((data.completed / data.total) * 100);
            const categoryNames = {
                cardio: 'Cardio',
                fuerza: 'Fuerza',
                funcional: 'Funcional',
                flexibilidad: 'Flexibilidad'
            };
            
            const categoryIcons = {
                cardio: '🏃',
                fuerza: '💪',
                funcional: '🎯',
                flexibilidad: '🧘'
            };
            
            html += `
                <div class="stat-card">
                    <div style="font-size: 32px; margin-bottom: 10px;">${categoryIcons[category]}</div>
                    <div class="stat-label">${categoryNames[category]}</div>
                    <div class="stat-value" style="font-size: 24px; margin-top: 5px;">
                        ${data.completed}/${data.total}
                    </div>
                    <div style="font-size: 14px; color: #667eea; font-weight: 600; margin-top: 5px;">
                        ${percentage}%
                    </div>
                </div>
            `;
        }
    });
    
    html += `
            </div>
        </div>
    `;
    
    // Grupos musculares trabajados
    if (Object.keys(report.muscleGroups).length > 0) {
        html += `
            <div class="report-section">
                <div class="report-section-title">
                    <span>💪</span>
                    Grupos Musculares Trabajados
                </div>
                <div class="report-stats">
        `;
        
        const topMuscles = Object.entries(report.muscleGroups)
            .sort((a, b) => b[1].completed - a[1].completed)
            .slice(0, 6);
        
        topMuscles.forEach(([muscle, data]) => {
            const percentage = Math.round((data.completed / data.total) * 100);
            html += `
                <div class="stat-card">
                    <div class="stat-label">${muscle}</div>
                    <div class="stat-value" style="font-size: 24px;">
                        ${data.completed}/${data.total}
                    </div>
                    <div style="font-size: 14px; color: #667eea; font-weight: 600; margin-top: 5px;">
                        ${percentage}%
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
                ${report.mostWorkedMuscle ? `
                    <p style="text-align: center; color: #667eea; font-weight: 600; margin-top: 15px;">
                        🏆 Músculo más trabajado: ${report.mostWorkedMuscle}
                    </p>
                ` : ''}
            </div>
        `;
    }
    
    // Ejercicios completados
    if (report.completedExercisesList.length > 0) {
        html += `
            <div class="report-section">
                <div class="report-section-title">
                    <span>✅</span>
                    Ejercicios Completados (${report.completedExercisesList.length})
                </div>
                <ul class="exercise-list">
        `;
        
        report.completedExercisesList.forEach(ejercicio => {
            html += `
                <li class="completed">
                    <div>
                        <strong>${ejercicio.nombre}</strong>
                        <div style="font-size: 12px; color: #666; margin-top: 3px;">
                            ${ejercicio.dia} • ${ejercicio.series} series × ${ejercicio.repeticiones}
                        </div>
                    </div>
                    <span style="color: #26de81; font-size: 20px;">✓</span>
                </li>
            `;
        });
        
        html += `
                </ul>
            </div>
        `;
    }
    
    // Ejercicios pendientes
    if (report.pendingExercisesList.length > 0) {
        html += `
            <div class="report-section">
                <div class="report-section-title">
                    <span>⏳</span>
                    Ejercicios Pendientes (${report.pendingExercisesList.length})
                </div>
                <ul class="exercise-list">
        `;
        
        report.pendingExercisesList.forEach(ejercicio => {
            html += `
                <li class="pending">
                    <div>
                        <strong>${ejercicio.nombre}</strong>
                        <div style="font-size: 12px; color: #666; margin-top: 3px;">
                            ${ejercicio.dia}
                        </div>
                    </div>
                    <span style="color: #ff6b81; font-size: 20px;">○</span>
                </li>
            `;
        });
        
        html += `
                </ul>
            </div>
        `;
    }
    
    // Recomendaciones
    html += generateRecommendations(report, userData);
    
    return html;
}

// Generar recomendaciones personalizadas
function generateRecommendations(report, userData) {
    let recommendations = [];
    
    // Recomendación por progreso
    if (report.progressPercentage === 100) {
        recommendations.push({
            title: "¡Excelente trabajo! 🎉",
            text: "Has completado el 100% de tu rutina semanal. ¡Felicitaciones! Estás demostrando gran compromiso con tus objetivos. Considera generar una nueva rutina para seguir progresando."
        });
    } else if (report.progressPercentage >= 70) {
        recommendations.push({
            title: "¡Muy buen progreso! 💪",
            text: `Has completado el ${report.progressPercentage}% de tu rutina. Estás muy cerca de completar la semana. ¡Sigue así!`
        });
    } else if (report.progressPercentage >= 40) {
        recommendations.push({
            title: "Progreso moderado 📊",
            text: `Llevas un ${report.progressPercentage}% completado. Intenta mantener la consistencia para alcanzar tus objetivos. Pequeños pasos cada día hacen la diferencia.`
        });
    } else if (report.progressPercentage > 0) {
        recommendations.push({
            title: "¡Comienza fuerte! 🚀",
            text: `Has iniciado tu rutina con ${report.completedExercises} ejercicios completados. La consistencia es clave. Establece horarios fijos para entrenar.`
        });
    } else {
        recommendations.push({
            title: "¡Es hora de empezar! ⏰",
            text: "Aún no has completado ningún ejercicio esta semana. El primer paso es el más importante. ¡Empieza hoy mismo!"
        });
    }
    
    // Recomendación por objetivo
    const objetivo = userData.objetivoEntrenamiento;
    
    if (objetivo === "bajar-peso") {
        const cardioCompleted = report.exercisesByCategory.cardio?.completed || 0;
        if (cardioCompleted < 2) {
            recommendations.push({
                title: "Aumenta el cardio 🏃",
                text: "Para tu objetivo de bajar peso, intenta completar al menos 3 sesiones de cardio por semana. El cardio es fundamental para quemar calorías."
            });
        }
    } else if (objetivo === "aumentar-masa") {
        const fuerzaCompleted = report.exercisesByCategory.fuerza?.completed || 0;
        if (fuerzaCompleted < 3) {
            recommendations.push({
                title: "Enfócate en fuerza 💪",
                text: "Para ganar masa muscular, asegúrate de completar todos tus ejercicios de fuerza. La consistencia en el entrenamiento de pesas es clave."
            });
        }
    } else if (objetivo === "flexibilidad") {
        const flexCompleted = report.exercisesByCategory.flexibilidad?.completed || 0;
        if (flexCompleted === 0) {
            recommendations.push({
                title: "No olvides la flexibilidad 🧘",
                text: "La flexibilidad requiere práctica constante. Dedica tiempo a tus ejercicios de estiramiento y movilidad."
            });
        }
    }
    
    // Recomendación por días completados
    if (report.completedDays === 0 && report.totalDays > 0) {
        recommendations.push({
            title: "Completa un día entero 📅",
            text: "Intenta completar todos los ejercicios de al menos un día de entrenamiento. Esto te dará motivación para continuar."
        });
    }
    
    // Recomendación por balance
    const categories = Object.values(report.exercisesByCategory);
    const hasImbalance = categories.some(cat => 
        cat.total > 0 && (cat.completed / cat.total) < 0.3
    );
    
    if (hasImbalance && report.completedExercises > 0) {
        recommendations.push({
            title: "Balancea tu entrenamiento ⚖️",
            text: "Intenta no descuidar ninguna categoría de ejercicios. Un entrenamiento balanceado te dará mejores resultados."
        });
    }
    
    let html = `
        <div class="report-section">
            <div class="report-section-title">
                <span>💡</span>
                Recomendaciones Personalizadas
            </div>
    `;
    
    recommendations.forEach(rec => {
        html += `
            <div class="recommendation-card">
                <h4>${rec.title}</h4>
                <p>${rec.text}</p>
            </div>
        `;
    });
    
    html += `</div>`;
    
    return html;
}