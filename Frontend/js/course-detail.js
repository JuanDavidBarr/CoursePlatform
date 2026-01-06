// Lógica de Course Detail

// Variables globales
let currentCourseId = null;
let currentCourse = null;
let allLessons = [];
let currentLessonId = null;

// Cuando carga la página
document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar autenticación
    Auth.requireAuth();

    // 2. Mostrar email del usuario
    const userEmail = Auth.getUserEmail();
    document.getElementById('userEmail').textContent = userEmail;

    // 3. Obtener ID del curso desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    currentCourseId = urlParams.get('id');

    if (!currentCourseId) {
        alert('No se especificó un curso');
        window.location.href = 'dashboard.html';
        return;
    }

    // 4. Configurar eventos
    setupEventListeners();

    // 5. Cargar datos del curso
    loadCourseData();
});

// ========================================
// CONFIGURAR EVENTOS
// ========================================
function setupEventListeners() {
    // Botón logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        Auth.logout();
    });

    // Botón editar curso
    document.getElementById('editCourseBtn').addEventListener('click', () => {
        openEditCourseModal();
    });

    // Botón agregar lección
    document.getElementById('addLessonBtn').addEventListener('click', () => {
        openLessonModal();
    });

    // Modal de lección
    document.getElementById('cancelLessonBtn').addEventListener('click', closeLessonModal);
    document.getElementById('lessonForm').addEventListener('submit', handleLessonFormSubmit);

    // Modal de editar curso
    document.getElementById('cancelEditCourseBtn').addEventListener('click', closeEditCourseModal);
    document.getElementById('editCourseForm').addEventListener('submit', handleEditCourseSubmit);
}

// ========================================
// CARGAR DATOS DEL CURSO
// ========================================
async function loadCourseData() {
    try {
        // Cargar curso con lecciones
        const data = await API.getCourseWithLessons(currentCourseId);
        
        currentCourse = {
            id: data.id,
            title: data.title,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
        };

        // Mostrar información del curso
        document.getElementById('courseTitle').textContent = data.title;
        
        const statusBadge = document.getElementById('courseStatus');
        statusBadge.textContent = data.status === 0 ? 'Draft' : 'Published';
        statusBadge.className = data.status === 0 ? 'badge status-draft' : 'badge status-published';
        
        document.getElementById('courseMeta').innerHTML = `
            <p><strong>Creado:</strong> ${formatDate(data.createdAt)}</p>
            <p><strong>Actualizado:</strong> ${formatDate(data.updatedAt)}</p>
        `;

        // Guardar y mostrar lecciones
        allLessons = data.lessons || [];
        renderLessons();

    } catch (error) {
        alert('Error al cargar el curso: ' + error.message);
        window.location.href = 'dashboard.html';
    }
}

// ========================================
// RENDERIZAR LECCIONES
// ========================================
function renderLessons() {
    const lessonsLoading = document.getElementById('lessonsLoading');
    const lessonsList = document.getElementById('lessonsList');
    const emptyLessons = document.getElementById('emptyLessons');

    lessonsLoading.style.display = 'none';

    if (allLessons.length === 0) {
        lessonsList.innerHTML = '';
        emptyLessons.style.display = 'block';
        return;
    }

    emptyLessons.style.display = 'none';

    // Ordenar por Order
    const sortedLessons = [...allLessons].sort((a, b) => a.order - b.order);

    lessonsList.innerHTML = sortedLessons.map((lesson, index) => `
        <div class="lesson-item">
            <div class="lesson-info">
                <div class="lesson-order">${lesson.order}</div>
                <div>
                    <h4 style="margin: 0; color: #2d3748;">${lesson.title}</h4>
                    <small style="color: #718096;">Creado: ${formatDate(lesson.createdAt)}</small>
                </div>
            </div>
            
            <div class="lesson-actions" style="display: flex; gap: 8px;">
                ${index > 0 ? `<button onclick="moveLesson('${lesson.id}', 'up')" class="btn btn-secondary btn-sm">↑</button>` : ''}
                ${index < sortedLessons.length - 1 ? `<button onclick="moveLesson('${lesson.id}', 'down')" class="btn btn-secondary btn-sm">↓</button>` : ''}
                <button onclick="editLesson('${lesson.id}')" class="btn btn-secondary btn-sm">Editar</button>
                <button onclick="deleteLesson('${lesson.id}')" class="btn btn-danger btn-sm">Eliminar</button>
            </div>
        </div>
    `).join('');
}

// ========================================
// MODAL DE LECCIÓN (CREAR/EDITAR)
// ========================================
function openLessonModal(lesson = null) {
    const modal = document.getElementById('lessonModal');
    const modalTitle = document.getElementById('lessonModalTitle');
    const form = document.getElementById('lessonForm');
    
    form.reset();
    
    if (lesson) {
        // Modo EDITAR
        modalTitle.textContent = 'Editar Lección';
        document.getElementById('lessonTitle').value = lesson.title;
        document.getElementById('lessonOrder').value = lesson.order;
        currentLessonId = lesson.id;
    } else {
        // Modo CREAR - sugerir el siguiente número de orden
        modalTitle.textContent = 'Crear Lección';
        const nextOrder = allLessons.length > 0 
            ? Math.max(...allLessons.map(l => l.order)) + 1 
            : 1;
        document.getElementById('lessonOrder').value = nextOrder;
        currentLessonId = null;
    }
    
    modal.style.display = 'flex';
}

function closeLessonModal() {
    document.getElementById('lessonModal').style.display = 'none';
    currentLessonId = null;
}

// ========================================
// MANEJAR ENVÍO DE FORMULARIO DE LECCIÓN
// ========================================
async function handleLessonFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('lessonTitle').value;
    const order = parseInt(document.getElementById('lessonOrder').value);
    
    const lessonData = {
        courseId: currentCourseId,
        title,
        order
    };
    
    try {
        if (currentLessonId) {
            // ACTUALIZAR lección
            await API.updateLesson(currentLessonId, lessonData);
            alert('Lección actualizada correctamente');
        } else {
            // CREAR lección
            await API.createLesson(lessonData);
            alert('Lección creada correctamente');
        }
        
        closeLessonModal();
        loadCourseData(); // Recargar todo
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========================================
// EDITAR LECCIÓN
// ========================================
function editLesson(lessonId) {
    const lesson = allLessons.find(l => l.id === lessonId);
    if (lesson) {
        openLessonModal(lesson);
    }
}

// ========================================
// ELIMINAR LECCIÓN
// ========================================
async function deleteLesson(lessonId) {
    if (!confirm('¿Estás seguro de eliminar esta lección?')) {
        return;
    }
    
    try {
        await API.deleteLesson(lessonId);
        alert('Lección eliminada correctamente');
        loadCourseData();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========================================
// MOVER LECCIÓN (REORDENAR)
// ========================================
async function moveLesson(lessonId, direction) {
    const sortedLessons = [...allLessons].sort((a, b) => a.order - b.order);
    const currentIndex = sortedLessons.findIndex(l => l.id === lessonId);
    
    if (currentIndex === -1) return;
    
    let newIndex;
    if (direction === 'up' && currentIndex > 0) {
        newIndex = currentIndex - 1;
    } else if (direction === 'down' && currentIndex < sortedLessons.length - 1) {
        newIndex = currentIndex + 1;
    } else {
        return; // No se puede mover
    }
    
    // Intercambiar las posiciones
    const currentLesson = sortedLessons[currentIndex];
    const targetLesson = sortedLessons[newIndex];
    
    // Crear array de reordenamiento
    const reorderData = sortedLessons.map((lesson) => {
        if (lesson.id === currentLesson.id) {
            return { lessonId: lesson.id, newOrder: targetLesson.order };
        } else if (lesson.id === targetLesson.id) {
            return { lessonId: lesson.id, newOrder: currentLesson.order };
        } else {
            return { lessonId: lesson.id, newOrder: lesson.order };
        }
    });
    
    try {
        await API.reorderLessons(currentCourseId, reorderData);
        loadCourseData(); // Recargar
        
    } catch (error) {
        alert('Error al reordenar: ' + error.message);
    }
}

// ========================================
// MODAL DE EDITAR CURSO
// ========================================
function openEditCourseModal() {
    const modal = document.getElementById('editCourseModal');
    document.getElementById('editCourseTitle').value = currentCourse.title;
    document.getElementById('editCourseStatus').value = currentCourse.status;
    modal.style.display = 'flex';
}

function closeEditCourseModal() {
    document.getElementById('editCourseModal').style.display = 'none';
}

async function handleEditCourseSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('editCourseTitle').value;
    const status = parseInt(document.getElementById('editCourseStatus').value);
    
    try {
        await API.updateCourse(currentCourseId, { title, status });
        alert('Curso actualizado correctamente');
        closeEditCourseModal();
        loadCourseData();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========================================
// UTILIDADES
// ========================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}