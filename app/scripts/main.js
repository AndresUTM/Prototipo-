/**
 * Funcionalidades principales de la Agenda Escolar Accesible
 */

document.addEventListener('DOMContentLoaded', function() {
    // Gestión del tema claro/oscuro
    initTheme();
    
    // Navegación por teclado mejorada
    initKeyboardNavigation();
    
    // Mejoras de accesibilidad dinámicas
    initAccessibilityFeatures();
    
    // Simulación de datos para el dashboard y tareas
    initDemoData();
});

/**
 * Inicializa el sistema de temas (claro/oscuro)
 */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle?.querySelector('i');
    
    // Verificar preferencia del sistema
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    // Aplicar tema guardado o preferencia del sistema
    if (savedTheme === 'dark' || (!savedTheme && prefersDarkScheme.matches)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeIcon) {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }
    }
    
    // Configurar el botón de cambio de tema
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            // Cambiar tema
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Cambiar ícono
            if (themeIcon) {
                if (newTheme === 'dark') {
                    themeIcon.classList.remove('fa-moon');
                    themeIcon.classList.add('fa-sun');
                } else {
                    themeIcon.classList.remove('fa-sun');
                    themeIcon.classList.add('fa-moon');
                }
            }
            
            // Anunciar cambio para lectores de pantalla
            announceToScreenReader(`Cambiado a modo ${newTheme === 'dark' ? 'oscuro' : 'claro'}`);
        });
        
        // Mejorar accesibilidad del botón
        themeToggle.setAttribute('aria-pressed', document.documentElement.getAttribute('data-theme') === 'dark');
        
        // Actualizar estado aria-pressed cuando cambia el tema
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'data-theme') {
                    themeToggle.setAttribute('aria-pressed', 
                        document.documentElement.getAttribute('data-theme') === 'dark');
                }
            });
        });
        
        observer.observe(document.documentElement, { attributes: true });
    }
    
    // Escuchar cambios en la preferencia del sistema
    prefersDarkScheme.addEventListener('change', function(e) {
        if (!localStorage.getItem('theme')) {
            const newTheme = e.matches ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            
            if (themeIcon) {
                if (newTheme === 'dark') {
                    themeIcon.classList.remove('fa-moon');
                    themeIcon.classList.add('fa-sun');
                } else {
                    themeIcon.classList.remove('fa-sun');
                    themeIcon.classList.add('fa-moon');
                }
            }
        }
    });
}

/**
 * Mejora la navegación por teclado
 */
function initKeyboardNavigation() {
    // Agregar manejo de teclado a todos los elementos interactivos
    const interactiveElements = document.querySelectorAll(
        'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    interactiveElements.forEach(element => {
        // Manejar la tecla Enter en elementos que no son botones o enlaces
        if (element.tagName !== 'BUTTON' && element.tagName !== 'A' && element.tagName !== 'INPUT') {
            element.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });
        }
        
        // Agregar indicador visual para foco por teclado
        element.addEventListener('focus', function() {
            this.classList.add('keyboard-focus');
        });
        
        element.addEventListener('blur', function() {
            this.classList.remove('keyboard-focus');
        });
    });
    
    // Atajos de teclado globales
    document.addEventListener('keydown', function(e) {
        // Alt + 1: Ir al contenido principal
        if (e.altKey && e.key === '1') {
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                e.preventDefault();
                mainContent.focus();
                announceToScreenReader('Saltando al contenido principal');
            }
        }
        
        // Alt + 2: Ir al pie de página
        if (e.altKey && e.key === '2') {
            const footer = document.querySelector('footer');
            if (footer) {
                e.preventDefault();
                footer.focus();
                announceToScreenReader('Saltando al pie de página');
            }
        }
        
        // Alt + T: Cambiar tema
        if (e.altKey && e.key === 't') {
            const themeToggle = document.getElementById('theme-toggle');
            if (themeToggle) {
                e.preventDefault();
                themeToggle.click();
            }
        }
        
        // Escape: Cerrar modales o mensajes (si los hubiera)
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
            openModals.forEach(modal => {
                const closeButton = modal.querySelector('[aria-label="Cerrar"]');
                if (closeButton) closeButton.click();
            });
        }
    });
    
    // Estilos para foco por teclado
    const style = document.createElement('style');
    style.textContent = `
        .keyboard-focus {
            outline: 3px solid var(--primary-color) !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.3) !important;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Inicializa características de accesibilidad adicionales
 */
function initAccessibilityFeatures() {
    // Agregar roles ARIA a elementos que lo necesiten
    enhanceAriaRoles();
    
    // Mejorar etiquetas para lectores de pantalla
    enhanceScreenReaderLabels();
    
    // Configurar live regions para actualizaciones dinámicas
    initLiveRegions();
    
    // Manejar cambios de tamaño de texto
    handleTextResize();
}

/**
 * Agrega y mejora roles ARIA
 */
function enhanceAriaRoles() {
    // Identificar banners principales
    const headers = document.querySelectorAll('header');
    headers.forEach(header => {
        if (!header.hasAttribute('role')) {
            header.setAttribute('role', 'banner');
        }
    });
    
    // Identificar navegaciones principales
    const navs = document.querySelectorAll('nav');
    navs.forEach((nav, index) => {
        if (!nav.hasAttribute('aria-label')) {
            const label = nav.querySelector('h1, h2, h3')?.textContent || 'Navegación';
            nav.setAttribute('aria-label', label);
        }
    });
    
    // Identificar footers
    const footers = document.querySelectorAll('footer');
    footers.forEach(footer => {
        if (!footer.hasAttribute('role')) {
            footer.setAttribute('role', 'contentinfo');
        }
    });
    
    // Identificar elementos principales
    const mains = document.querySelectorAll('main');
    mains.forEach(main => {
        if (!main.hasAttribute('role')) {
            main.setAttribute('role', 'main');
        }
    });
}

/**
 * Mejora etiquetas para lectores de pantalla
 */
function enhanceScreenReaderLabels() {
    // Agregar etiquetas descriptivas a iconos decorativos
    const decorativeIcons = document.querySelectorAll('i[aria-hidden="true"]');
    decorativeIcons.forEach(icon => {
        const parent = icon.parentElement;
        if (parent && !parent.hasAttribute('aria-label')) {
            // Intentar extraer texto significativo del icono
            const iconClass = Array.from(icon.classList)
                .find(cls => cls.startsWith('fa-'))
                ?.replace('fa-', '');
            
            if (iconClass) {
                const label = getIconLabel(iconClass);
                parent.setAttribute('aria-label', label);
            }
        }
    });
    
    // Agregar descripciones a formularios complejos
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        if (!form.hasAttribute('aria-describedby')) {
            const heading = form.querySelector('h2, h3');
            if (heading && heading.id) {
                form.setAttribute('aria-describedby', heading.id);
            }
        }
    });
}

/**
 * Inicializa regiones ARIA live para actualizaciones dinámicas
 */
function initLiveRegions() {
    // Crear región live para anuncios
    const liveRegion = document.createElement('div');
    liveRegion.id = 'a11y-live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.classList.add('sr-only');
    document.body.appendChild(liveRegion);
}

/**
 * Maneja cambios en el tamaño del texto
 */
function handleTextResize() {
    // Observar cambios en el tamaño de fuente
    const observer = new ResizeObserver(function(entries) {
        entries.forEach(entry => {
            const fontSize = parseFloat(getComputedStyle(entry.target).fontSize);
            
            // Ajustar diseño si el texto es muy grande
            if (fontSize > 24) { // 24px o más
                document.body.classList.add('large-text');
            } else {
                document.body.classList.remove('large-text');
            }
        });
    });
    
    // Observar el elemento body
    observer.observe(document.body);
}

/**
 * Anuncia un mensaje a los lectores de pantalla
 */
function announceToScreenReader(message, priority = 'polite') {
    const liveRegion = document.getElementById('a11y-live-region');
    if (liveRegion) {
        liveRegion.setAttribute('aria-live', priority);
        liveRegion.textContent = message;
        
        // Limpiar el mensaje después de un tiempo
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }
}

/**
 * Obtiene una etiqueta descriptiva para un ícono
 */
function getIconLabel(iconClass) {
    const labels = {
        'calendar-alt': 'Calendario',
        'sign-in-alt': 'Iniciar sesión',
        'eye': 'Ver',
        'moon': 'Modo oscuro',
        'sun': 'Modo claro',
        'keyboard': 'Teclado',
        'universal-access': 'Accesibilidad',
        'check-circle': 'Completado',
        'exclamation-triangle': 'Advertencia'
    };
    
    return labels[iconClass] || iconClass;
}

/**
 * Inicializa datos de demostración para el dashboard y tareas
 */
function initDemoData() {
    // Solo ejecutar en páginas que necesiten datos de demo
    if (document.body.classList.contains('dashboard-page') || 
        document.body.classList.contains('tasks-page')) {
        
        // Cargar datos de ejemplo
        const demoData = {
            user: {
                name: "Estudiante Demo",
                email: "estudiante@demo.com",
                avatar: "👨‍🎓"
            },
            tasks: [
                { id: 1, title: "Matemáticas: Ejercicios de álgebra", dueDate: "2023-10-15", priority: "high", completed: false },
                { id: 2, title: "Historia: Leer capítulo 5", dueDate: "2023-10-16", priority: "medium", completed: false },
                { id: 3, title: "Ciencias: Proyecto de laboratorio", dueDate: "2023-10-20", priority: "high", completed: false },
                { id: 4, title: "Literatura: Ensayo sobre poesía", dueDate: "2023-10-18", priority: "medium", completed: true },
                { id: 5, title: "Inglés: Presentación oral", dueDate: "2023-10-22", priority: "low", completed: false }
            ],
            schedule: [
                { day: "Lunes", subjects: ["Matemáticas", "Historia", "Ciencias"] },
                { day: "Martes", subjects: ["Literatura", "Inglés", "Educación Física"] },
                { day: "Miércoles", subjects: ["Matemáticas", "Ciencias", "Arte"] },
                { day: "Jueves", subjects: ["Historia", "Inglés", "Música"] },
                { day: "Viernes", subjects: ["Literatura", "Matemáticas", "Tutoría"] }
            ]
        };
        
        // Guardar en localStorage para uso entre páginas
        localStorage.setItem('demoData', JSON.stringify(demoData));
    }
}

/**
 * Obtiene datos de demostración
 */
function getDemoData() {
    const data = localStorage.getItem('demoData');
    return data ? JSON.parse(data) : null;
}

// Exportar funciones para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initTheme,
        initKeyboardNavigation,
        announceToScreenReader,
        getDemoData
    };
}