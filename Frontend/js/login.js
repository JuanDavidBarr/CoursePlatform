// Lógica de la página de login

document.addEventListener('DOMContentLoaded', () => {
    // Si ya está autenticado, redirigir al dashboard
    if (Auth.isAuthenticated()) {
        window.location.href = 'dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const showRegister = document.getElementById('showRegister');

    // Manejar envío del formulario de login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // Ocultar mensaje de error
            errorMessage.style.display = 'none';

            // Llamar a la API
            const response = await API.login(email, password);

            // Guardar token
            Auth.setToken(response.token, response.email);

            // Redirigir al dashboard
            window.location.href = 'dashboard.html';

        } catch (error) {
            // Mostrar error
            errorMessage.textContent = error.message || 'Error al iniciar sesión';
            errorMessage.style.display = 'block';
        }
    });

    // Manejar registro (simple)
    showRegister.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const email = prompt('Ingresa tu email:');
        const password = prompt('Ingresa tu contraseña (mínimo 6 caracteres):');

        if (email && password) {
            try {
                await API.register(email, password);
                alert('Registro exitoso. Ahora puedes iniciar sesión.');
            } catch (error) {
                alert('Error al registrar: ' + error.message);
            }
        }
    });
});