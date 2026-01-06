// Manejo de autenticación y token JWT

const Auth = {
    // Clave para guardar el token en localStorage
    TOKEN_KEY: 'auth_token',
    USER_KEY: 'user_email',

    // Guardar token después del login
    setToken(token, email) {
        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, email);
    },

    // Obtener token guardado
    getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    },

    // Obtener email del usuario
    getUserEmail() {
        return localStorage.getItem(this.USER_KEY);
    },

    // Verificar si hay sesión activa
    isAuthenticated() {
        return !!this.getToken();
    },

    // Cerrar sesión
    logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        window.location.href = 'index.html';
    },

    // Obtener headers con autorización
    getAuthHeaders() {
        const token = this.getToken();
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    },

    // Redirigir al login si no está autenticado
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    }
};

// Exportar para usar en otros archivos
window.Auth = Auth;