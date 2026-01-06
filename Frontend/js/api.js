// Módulo para hacer peticiones a la API

const API = {
    // Método genérico para hacer peticiones
    async request(url, options = {}) {
        try {
            const response = await fetch(url, options);
            
            // Si es 401 (no autorizado), redirigir al login
            if (response.status === 401) {
                Auth.logout();
                return null;
            }

            // Si es 204 (No Content), no hay body que parsear
            if (response.status === 204) {
                return { success: true };
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error en la petición');
            }

            return data;
        } catch (error) {
            console.error('Error en API:', error);
            throw error;
        }
    },

    // AUTH - Login
    async login(email, password) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LOGIN;
        return this.request(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
    },

    // AUTH - Register
    async register(email, password) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.REGISTER;
        return this.request(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
    },

    // COURSES - Get all
    async getCourses() {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSES;
        return this.request(url, {
            method: 'GET',
            headers: Auth.getAuthHeaders()
        });
    },

    // COURSES - Get by ID
    async getCourseById(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_BY_ID(id);
        return this.request(url, {
            method: 'GET',
            headers: Auth.getAuthHeaders()
        });
    },

    // COURSES - Get with lessons
    async getCourseWithLessons(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_WITH_LESSONS(id);
        return this.request(url, {
            method: 'GET',
            headers: Auth.getAuthHeaders()
        });
    },

    // COURSES - Get summary
    async getCourseSummary(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_SUMMARY(id);
        return this.request(url, {
            method: 'GET',
            headers: Auth.getAuthHeaders()
        });
    },

    // COURSES - Create
    async createCourse(courseData) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSES;
        return this.request(url, {
            method: 'POST',
            headers: Auth.getAuthHeaders(),
            body: JSON.stringify(courseData)
        });
    },

    // COURSES - Update
    async updateCourse(id, courseData) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_BY_ID(id);
        return this.request(url, {
            method: 'PUT',
            headers: Auth.getAuthHeaders(),
            body: JSON.stringify(courseData)
        });
    },

    // COURSES - Delete
    async deleteCourse(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_BY_ID(id);
        return this.request(url, {
            method: 'DELETE',
            headers: Auth.getAuthHeaders()
        });
    },

    // COURSES - Publish
    async publishCourse(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COURSE_PUBLISH(id);
        return this.request(url, {
            method: 'POST',
            headers: Auth.getAuthHeaders()
        });
    },

    // LESSONS - Get by course
    async getLessonsByCourse(courseId) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LESSONS_BY_COURSE(courseId);
        return this.request(url, {
            method: 'GET',
            headers: Auth.getAuthHeaders()
        });
    },

    // LESSONS - Create
    async createLesson(lessonData) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LESSONS;
        return this.request(url, {
            method: 'POST',
            headers: Auth.getAuthHeaders(),
            body: JSON.stringify(lessonData)
        });
    },

    // LESSONS - Update
    async updateLesson(id, lessonData) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LESSON_BY_ID(id);
        return this.request(url, {
            method: 'PUT',
            headers: Auth.getAuthHeaders(),
            body: JSON.stringify(lessonData)
        });
    },

    // LESSONS - Delete
    async deleteLesson(id) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LESSON_BY_ID(id);
        return this.request(url, {
            method: 'DELETE',
            headers: Auth.getAuthHeaders()
        });
    },

    // LESSONS - Reorder
    async reorderLessons(courseId, lessons) {
        const url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.LESSONS_REORDER;
        return this.request(url, {
            method: 'POST',
            headers: Auth.getAuthHeaders(),
            body: JSON.stringify({ courseId, lessons })
        });
    }
};

// Exportar
window.API = API;