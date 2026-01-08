/**
 * Validación de formularios accesible
 * Cumple con WCAG 2.2 para mensajes de error claros y validación en tiempo real
 */

document.addEventListener('DOMContentLoaded', function() {
    // Validación del formulario de inicio de sesión
    const loginForm = document.getElementById('login-form');
    
    if (loginForm) {
        // Elementos del formulario
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const emailError = document.getElementById('email-error');
        const passwordError = document.getElementById('password-error');
        const togglePasswordBtn = document.getElementById('toggle-password');
        
        // Validación en tiempo real
        emailInput.addEventListener('input', validateEmail);
        passwordInput.addEventListener('input', validatePassword);
        
        // Toggle para mostrar/ocultar contraseña
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
        }
        
        // Validación al enviar el formulario
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const isEmailValid = validateEmail();
            const isPasswordValid = validatePassword();
            
            if (isEmailValid && isPasswordValid) {
                // Simular envío exitoso
                showSuccessMessage();
                // Redirigir al dashboard después de 1.5 segundos
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                // Enfocar el primer campo con error
                if (!isEmailValid) {
                    emailInput.focus();
                } else if (!isPasswordValid) {
                    passwordInput.focus();
                }
                
                // Mostrar mensaje de error general
                showErrorMessage('Por favor, corrige los errores en el formulario antes de enviar.');
            }
        });
        
        // Validar también al perder el foco
        emailInput.addEventListener('blur', validateEmail);
        passwordInput.addEventListener('blur', validatePassword);
    }
    
    // Función para validar email
    function validateEmail() {
        const email = emailInput.value.trim();
        let isValid = true;
        
        // Limpiar mensaje anterior
        emailError.textContent = '';
        emailError.classList.remove('show');
        emailInput.setAttribute('aria-invalid', 'false');
        
        // Validar que no esté vacío
        if (!email) {
            emailError.textContent = 'El correo electrónico es obligatorio.';
            emailError.classList.add('show');
            emailInput.setAttribute('aria-invalid', 'true');
            isValid = false;
        }
        // Validar formato
        else if (!isValidEmail(email)) {
            emailError.textContent = 'Por favor, ingresa un correo electrónico válido (ejemplo: nombre@dominio.com).';
            emailError.classList.add('show');
            emailInput.setAttribute('aria-invalid', 'true');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Función para validar contraseña
    function validatePassword() {
        const password = passwordInput.value;
        let isValid = true;
        
        // Limpiar mensaje anterior
        passwordError.textContent = '';
        passwordError.classList.remove('show');
        passwordInput.setAttribute('aria-invalid', 'false');
        
        // Validar que no esté vacía
        if (!password) {
            passwordError.textContent = 'La contraseña es obligatoria.';
            passwordError.classList.add('show');
            passwordInput.setAttribute('aria-invalid', 'true');
            isValid = false;
        }
        // Validar longitud mínima
        else if (password.length < 8) {
            passwordError.textContent = 'La contraseña debe tener al menos 8 caracteres.';
            passwordError.classList.add('show');
            passwordInput.setAttribute('aria-invalid', 'true');
            isValid = false;
        }
        // Validar complejidad
        else if (!hasLetterAndNumber(password)) {
            passwordError.textContent = 'La contraseña debe contener al menos una letra y un número.';
            passwordError.classList.add('show');
            passwordInput.setAttribute('aria-invalid', 'true');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Función para mostrar/ocultar contraseña
    function togglePasswordVisibility() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Cambiar ícono y texto alternativo
        const icon = togglePasswordBtn.querySelector('i');
        if (type === 'text') {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
            togglePasswordBtn.setAttribute('aria-label', 'Ocultar contraseña');
        } else {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
            togglePasswordBtn.setAttribute('aria-label', 'Mostrar contraseña');
        }
    }
    
    // Funciones auxiliares de validación
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function hasLetterAndNumber(str) {
        const hasLetter = /[a-zA-Z]/.test(str);
        const hasNumber = /\d/.test(str);
        return hasLetter && hasNumber;
    }
    
    // Mostrar mensaje de éxito
    function showSuccessMessage() {
        const message = document.createElement('div');
        message.setAttribute('role', 'alert');
        message.setAttribute('aria-live', 'polite');
        message.className = 'success-message';
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--success-color);
            color: white;
            padding: var(--spacing-md);
            border-radius: var(--border-radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        message.innerHTML = `
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>Inicio de sesión exitoso. Redirigiendo al dashboard...</span>
        `;
        
        document.body.appendChild(message);
        
        // Eliminar mensaje después de 3 segundos
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => message.remove(), 300);
        }, 3000);
    }
    
    // Mostrar mensaje de error general
    function showErrorMessage(text) {
        const message = document.createElement('div');
        message.setAttribute('role', 'alert');
        message.setAttribute('aria-live', 'assertive');
        message.className = 'error-message-global';
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--error-color);
            color: white;
            padding: var(--spacing-md);
            border-radius: var(--border-radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        message.innerHTML = `
            <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
            <span>${text}</span>
        `;
        
        document.body.appendChild(message);
        
        // Eliminar mensaje después de 5 segundos
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => message.remove(), 300);
        }, 5000);
    }
    
    // Animaciones para mensajes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .success-message, .error-message-global {
            display: flex;
            align-items: center;
            gap: var(--spacing-sm);
        }
    `;
    document.head.appendChild(style);
});