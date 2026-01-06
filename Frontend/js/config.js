// Configuración de la API
const API_CONFIG = {
    BASE_URL: window.location.hostname === 'localhost' 
        ? 'http://localhost:5115/api'  // Desarrollo local
        : 'http://localhost:5115/api',
    ENDPOINTS: {
        // Auth
        LOGIN: '/Auth/login',
        REGISTER: '/Auth/register',
        
        // Courses
        COURSES: '/Courses',
        COURSE_BY_ID: (id) => `/Courses/${id}`,
        COURSE_WITH_LESSONS: (id) => `/Courses/${id}/with-lessons`,
        COURSE_SUMMARY: (id) => `/Courses/${id}/summary`,
        COURSE_PUBLISH: (id) => `/Courses/${id}/publish`,
        
        // Lessons
        LESSONS: '/Lessons',
        LESSON_BY_ID: (id) => `/Lessons/${id}`,
        LESSONS_BY_COURSE: (courseId) => `/Lessons/course/${courseId}`,
        LESSONS_REORDER: '/Lessons/reorder'
    }
};

// Exportar para usar en otros archivos
window.API_CONFIG = API_CONFIG;