// Variables globales
let allCourses = []; // Guardará todos los cursos
let currentCourseId = null; // Para saber si estamos editando un curso

// Cuando carga la página
document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar autenticación
    Auth.requireAuth();

    // 2. Mostrar email del usuario en el header
    const userEmail = Auth.getUserEmail();
    document.getElementById('userEmail').textContent = userEmail;

    // 3. Configurar eventos de botones
    setupEventListeners();

    // 4. Cargar cursos
    loadCourses();
});

// ========================================
// CONFIGURAR EVENTOS
// ========================================
function setupEventListeners() {
    // Botón de logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        Auth.logout();
    });

    // Botón crear curso
    document.getElementById('createCourseBtn').addEventListener('click', () => {
        openModal(); // Abrir modal en modo "crear"
    });

    // Botón cancelar en modal
    document.getElementById('cancelBtn').addEventListener('click', () => {
        closeModal();
    });

    // Enviar formulario de curso
    document.getElementById('courseForm').addEventListener('submit', handleCourseFormSubmit);

    // Filtro por estado
    document.getElementById('statusFilter').addEventListener('change', (e) => {
        filterCourses(e.target.value);
    });
}

// ========================================
// CARGAR CURSOS DESDE LA API
// ========================================
async function loadCourses() {
    const loadingMessage = document.getElementById('loadingMessage');
    const coursesList = document.getElementById('coursesList');
    const emptyMessage = document.getElementById('emptyMessage');

    try {
        // Mostrar mensaje de carga
        loadingMessage.style.display = 'block';
        coursesList.innerHTML = '';
        emptyMessage.style.display = 'none';

        // Llamar a la API
        const courses = await API.getCourses();
        
        // Guardar en variable global
        allCourses = courses || [];

        // Ocultar mensaje de carga
        loadingMessage.style.display = 'none';

        // Mostrar cursos o mensaje vacío
        if (allCourses.length === 0) {
            emptyMessage.style.display = 'block';
        } else {
            renderCourses(allCourses);
        }

    } catch (error) {
        loadingMessage.style.display = 'none';
        coursesList.innerHTML = `<p style="color: red;">Error al cargar cursos: ${error.message}</p>`;
    }
}

// ========================================
// RENDERIZAR LISTA DE CURSOS
// ========================================
function renderCourses(courses) {
    const coursesList = document.getElementById('coursesList');
    const emptyMessage = document.getElementById('emptyMessage');

    if (courses.length === 0) {
        coursesList.innerHTML = '';
        emptyMessage.style.display = 'block';
        return;
    }

    emptyMessage.style.display = 'none';

    // Crear HTML para cada curso
    coursesList.innerHTML = courses.map(course => {
        const statusText = course.status === 0 ? 'Draft' : 'Published';
        const statusClass = course.status === 0 ? 'status-draft' : 'status-published';
        
        return `
            <div class="course-card" data-id="${course.id}">
                <div class="course-header">
                    <h3>${course.title}</h3>
                    <span class="badge ${statusClass}">${statusText}</span>
                </div>
                
                <div class="course-meta">
                    <small>Creado: ${formatDate(course.createdAt)}</small>
                    ${course.updatedAt !== course.createdAt ? `<small>Actualizado: ${formatDate(course.updatedAt)}</small>` : ''}
                </div>
                
                <div class="course-actions">
                    <button onclick="viewCourse('${course.id}')" class="btn btn-primary btn-sm">Ver Detalles</button>
                    <button onclick="editCourse('${course.id}')" class="btn btn-secondary btn-sm">Editar</button>
                    <button onclick="togglePublish('${course.id}', ${course.status})" class="btn btn-secondary btn-sm">
                        ${course.status === 0 ? 'Publicar' : 'Despublicar'}
                    </button>
                    <button onclick="deleteCourse('${course.id}')" class="btn btn-danger btn-sm">Eliminar</button>
                </div>
            </div>
        `;
    }).join('');
}

// ========================================
// FILTRAR CURSOS POR ESTADO
// ========================================
function filterCourses(statusFilter) {
    if (statusFilter === '') {
        // Mostrar todos
        renderCourses(allCourses);
    } else {
        // Filtrar por estado
        const filtered = allCourses.filter(c => c.status === parseInt(statusFilter));
        renderCourses(filtered);
    }
}

// ========================================
// ABRIR/CERRAR MODAL
// ========================================
function openModal(course = null) {
    const modal = document.getElementById('courseModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('courseForm');
    
    // Resetear formulario
    form.reset();
    
    if (course) {
        // Modo EDITAR
        modalTitle.textContent = 'Editar Curso';
        document.getElementById('courseTitle').value = course.title;
        document.getElementById('courseStatus').value = course.status;
        currentCourseId = course.id;
    } else {
        // Modo CREAR
        modalTitle.textContent = 'Crear Curso';
        currentCourseId = null;
    }
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('courseModal').style.display = 'none';
    currentCourseId = null;
}

// ========================================
// MANEJAR ENVÍO DEL FORMULARIO
// ========================================
async function handleCourseFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('courseTitle').value;
    const status = parseInt(document.getElementById('courseStatus').value);
    
    const courseData = { title, status };
    
    try {
        if (currentCourseId) {
            // ACTUALIZAR curso existente
            await API.updateCourse(currentCourseId, courseData);
            alert('Curso actualizado correctamente');
        } else {
            // CREAR nuevo curso
            await API.createCourse(courseData);
            alert('Curso creado correctamente');
        }
        
        closeModal();
        loadCourses(); // Recargar lista
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========================================
// VER DETALLES DEL CURSO
// ========================================
function viewCourse(courseId) {
    // Redirigir a la página de detalles con el ID en la URL
    window.location.href = `course-detail.html?id=${courseId}`;
}

// ========================================
// EDITAR CURSO
// ========================================
function editCourse(courseId) {
    const course = allCourses.find(c => c.id === courseId);
    if (course) {
        openModal(course);
    }
}

// ========================================
// PUBLICAR/DESPUBLICAR CURSO
// ========================================
async function togglePublish(courseId, currentStatus) {
    const action = currentStatus === 0 ? 'publicar' : 'despublicar';
    
    if (!confirm(`¿Estás seguro de ${action} este curso?`)) {
        return;
    }
    
    try {
        if (currentStatus === 0) {
            // Publicar (Draft → Published)
            await API.publishCourse(courseId);
            alert('Curso publicado correctamente');
        } else {
            // Despublicar (Published → Draft)
            const course = allCourses.find(c => c.id === courseId);
            await API.updateCourse(courseId, { 
                title: course.title, 
                status: 0 // Draft
            });
            alert('Curso despublicado correctamente');
        }
        
        loadCourses(); // Recargar lista
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========================================
// ELIMINAR CURSO
// ========================================
async function deleteCourse(courseId) {
    if (!confirm('¿Estás seguro de eliminar este curso? Esta acción no se puede deshacer.')) {
        return;
    }
    
    try {
        await API.deleteCourse(courseId);
        alert('Curso eliminado correctamente');
        loadCourses(); // Recargar lista
        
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
        day: 'numeric'
    });
}