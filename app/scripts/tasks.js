/**
 * Funcionalidad específica para la gestión de tareas
 * Implementa principios WCAG 2.2 para accesibilidad
 */

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidad de tareas
    initTasksFunctionality();
    
    // Configurar manejo de formularios
    initTaskForm();
    
    // Configurar filtros y búsqueda
    initFiltersAndSearch();
    
    // Configurar vistas y paginación
    initViewAndPagination();
    
    // Configurar atajos de teclado específicos
    initTaskKeyboardShortcuts();
});

/**
 * Inicializa la funcionalidad principal de tareas
 */
function initTasksFunctionality() {
    // Configurar checkboxes de tareas
    setupTaskCheckboxes();
    
    // Configurar botones de acción en tareas
    setupTaskActionButtons();
    
    // Configurar calendario interactivo
    setupInteractiveCalendar();
    
    // Configurar formulario de nueva tarea
    setupNewTaskButton();
    
    // Inicializar contadores de tareas
    updateTaskCounters();
}

/**
 * Configura los checkboxes de tareas con accesibilidad
 */
function setupTaskCheckboxes() {
    const checkboxes = document.querySelectorAll('.task-checkbox-input');
    
    checkboxes.forEach(checkbox => {
        // Configurar cambio de estado
        checkbox.addEventListener('change', function() {
            const taskCard = this.closest('.task-card');
            const statusBadge = taskCard.querySelector('.status-badge');
            
            if (this.checked) {
                taskCard.classList.add('completed');
                if (statusBadge) {
                    statusBadge.textContent = 'Completado';
                    statusBadge.classList.remove('pending', 'overdue');
                    statusBadge.classList.add('completed');
                }
                
                // Anunciar para lectores de pantalla
                announceToScreenReader('Tarea marcada como completada');
            } else {
                taskCard.classList.remove('completed');
                if (statusBadge) {
                    statusBadge.textContent = 'Pendiente';
                    statusBadge.classList.remove('completed', 'overdue');
                    statusBadge.classList.add('pending');
                }
                
                announceToScreenReader('Tarea marcada como pendiente');
            }
            
            // Actualizar contadores
            updateTaskCounters();
        });
        
        // Mejorar accesibilidad del checkbox
        const label = checkbox.nextElementSibling;
        if (label && label.classList.contains('sr-only')) {
            checkbox.setAttribute('aria-labelledby', label.getAttribute('for') + '-title');
        }
    });
}

/**
 * Configura los botones de acción en las tarjetas de tareas
 */
function setupTaskActionButtons() {
    // Botones de editar
    const editButtons = document.querySelectorAll('.edit-task');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const taskCard = this.closest('.task-card');
            const taskTitle = taskCard.querySelector('.task-title').textContent;
            
            // Mostrar formulario de edición
            showTaskForm('edit', taskCard);
            announceToScreenReader(`Editando tarea: ${taskTitle}`);
        });
    });
    
    // Botones de eliminar
    const deleteButtons = document.querySelectorAll('.delete-task');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const taskCard = this.closest('.task-card');
            const taskTitle = taskCard.querySelector('.task-title').textContent;
            
            showDeleteConfirmation(taskCard, taskTitle);
        });
    });
    
    // Botones de compartir
    const shareButtons = document.querySelectorAll('.share-task');
    shareButtons.forEach(button => {
        button.addEventListener('click', function() {
            const taskCard = this.closest('.task-card');
            const taskTitle = taskCard.querySelector('.task-title').textContent;
            
            // Simular compartir (en una implementación real, abriría un modal)
            announceToScreenReader(`Opción para compartir la tarea: ${taskTitle}`);
            
            // Mostrar mensaje temporal
            showTemporaryMessage('Funcionalidad de compartir en desarrollo', 'info');
        });
    });
}

/**
 * Muestra el formulario para crear/editar tareas
 */
function showTaskForm(mode = 'create', taskElement = null) {
    const formSection = document.getElementById('new-task-form-section');
    const form = document.getElementById('task-form');
    const cancelBtn = document.getElementById('cancel-task-btn');
    
    // Mostrar sección del formulario
    formSection.hidden = false;
    formSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Configurar formulario según el modo
    if (mode === 'edit' && taskElement) {
        // Llenar formulario con datos existentes
        const title = taskElement.querySelector('.task-title').textContent;
        const subject = taskElement.querySelector('.task-subject').textContent.replace('📚 ', '');
        const dueDate = taskElement.querySelector('time').getAttribute('datetime');
        const priority = taskElement.classList.contains('priority-high') ? 'high' : 
                        taskElement.classList.contains('priority-medium') ? 'medium' : 'low';
        const description = taskElement.querySelector('.task-description').textContent;
        
        document.getElementById('task-title').value = title;
        document.getElementById('task-subject').value = getSubjectValue(subject);
        document.getElementById('task-due-date').value = dueDate;
        document.getElementById('task-priority').value = priority;
        document.getElementById('task-description').value = description;
        
        // Cambiar texto del botón
        form.querySelector('button[type="submit"]').innerHTML = 
            '<i class="fas fa-save" aria-hidden="true"></i> Actualizar Tarea';
            
        // Guardar referencia a la tarea que se está editando
        form.dataset.editingTaskId = taskElement.id || taskElement.dataset.taskId;
    } else {
        // Resetear formulario para nueva tarea
        form.reset();
        form.querySelector('button[type="submit"]').innerHTML = 
            '<i class="fas fa-save" aria-hidden="true"></i> Guardar Tarea';
        delete form.dataset.editingTaskId;
    }
    
    // Enfocar el primer campo
    document.getElementById('task-title').focus();
    
    // Configurar botón de cancelar
    cancelBtn.onclick = function() {
        formSection.hidden = true;
        announceToScreenReader('Formulario cancelado');
    };
}

/**
 * Convierte el nombre de materia a valor del select
 */
function getSubjectValue(subjectName) {
    const subjectMap = {
        'Matemáticas': 'matematicas',
        'Historia': 'historia',
        'Ciencias': 'ciencias',
        'Literatura': 'literatura',
        'Inglés': 'ingles',
        'Arte': 'arte',
        'Educación Física': 'educacion-fisica'
    };
    
    return subjectMap[subjectName] || '';
}

/**
 * Inicializa el formulario de tareas con validación accesible
 */
function initTaskForm() {
    const form = document.getElementById('task-form');
    
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateTaskForm()) {
            saveTask();
        }
    });
    
    // Validación en tiempo real
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            validateField(this);
        });
    });
}

/**
 * Valida el formulario de tarea
 */
function validateTaskForm() {
    const form = document.getElementById('task-form');
    const fields = form.querySelectorAll('[required]');
    let isValid = true;
    
    // Limpiar errores anteriores
    clearFormErrors();
    
    // Validar cada campo requerido
    fields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validar fecha (no puede ser en el pasado)
    const dateField = document.getElementById('task-due-date');
    if (dateField.value) {
        const selectedDate = new Date(dateField.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showFieldError(dateField, 'La fecha no puede ser en el pasado');
            isValid = false;
        }
    }
    
    return isValid;
}

/**
 * Valida un campo individual
 */
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    
    if (field.required && !value) {
        showFieldError(field, 'Este campo es obligatorio');
        isValid = false;
    } else if (field.type === 'email' && !isValidEmail(value)) {
        showFieldError(field, 'Por favor ingresa un email válido');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Muestra error en un campo del formulario
 */
function showFieldError(field, message) {
    // Buscar o crear contenedor de error
    let errorElement = field.nextElementSibling;
    if (!errorElement || !errorElement.classList.contains('error-message')) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.id = `${field.id}-error`;
        errorElement.setAttribute('role', 'alert');
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    }
    
    // Mostrar mensaje
    errorElement.textContent = message;
    errorElement.classList.add('show');
    
    // Marcar campo como inválido
    field.setAttribute('aria-invalid', 'true');
    field.classList.add('error');
    
    // Enfocar el campo con error
    field.focus();
}

/**
 * Limpia todos los errores del formulario
 */
function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(el => {
        el.classList.remove('show');
        el.textContent = '';
    });
    
    const errorFields = document.querySelectorAll('[aria-invalid="true"]');
    errorFields.forEach(field => {
        field.removeAttribute('aria-invalid');
        field.classList.remove('error');
    });
}

/**
 * Guarda una tarea (nueva o editada)
 */
function saveTask() {
    const form = document.getElementById('task-form');
    const formData = new FormData(form);
    
    // Obtener valores del formulario
    const taskData = {
        title: formData.get('task-title'),
        subject: formData.get('task-subject'),
        dueDate: formData.get('task-due-date'),
        priority: formData.get('task-priority'),
        description: formData.get('task-description') || '',
        tags: formData.get('task-tags') ? formData.get('task-tags').split(',') : []
    };
    
    // Determinar si es edición o creación
    const isEditing = form.dataset.editingTaskId;
    
    if (isEditing) {
        // Actualizar tarea existente
        updateExistingTask(taskData, form.dataset.editingTaskId);
    } else {
        // Crear nueva tarea
        createNewTask(taskData);
    }
    
    // Ocultar formulario
    document.getElementById('new-task-form-section').hidden = true;
    
    // Mostrar mensaje de éxito
    const message = isEditing ? 'Tarea actualizada correctamente' : 'Tarea creada correctamente';
    showTemporaryMessage(message, 'success');
    
    // Actualizar contadores
    updateTaskCounters();
}

/**
 * Crea una nueva tarea en la lista
 */
function createNewTask(taskData) {
    const tasksContainer = document.getElementById('tasks-container');
    
    // Crear ID único para la tarea
    const taskId = 'task-' + Date.now();
    
    // Crear elemento HTML de la tarea
    const taskElement = createTaskElement(taskData, taskId);
    
    // Agregar al inicio de la lista
    tasksContainer.insertBefore(taskElement, tasksContainer.firstChild);
    
    // Anunciar para lectores de pantalla
    announceToScreenReader(`Nueva tarea creada: ${taskData.title}`);
}

/**
 * Actualiza una tarea existente
 */
function updateExistingTask(taskData, taskId) {
    // Encontrar la tarea existente
    const existingTask = document.getElementById(taskId) || 
                        document.querySelector(`[data-task-id="${taskId}"]`);
    
    if (existingTask) {
        // Actualizar contenido de la tarea
        updateTaskElement(existingTask, taskData);
        announceToScreenReader(`Tarea actualizada: ${taskData.title}`);
    }
}

/**
 * Crea un elemento HTML para una tarea
 */
function createTaskElement(taskData, taskId) {
    const priorityClass = `priority-${taskData.priority}`;
    const priorityText = getPriorityText(taskData.priority);
    const subjectText = getSubjectText(taskData.subject);
    
    // Formatear fecha
    const dueDate = new Date(taskData.dueDate);
    const formattedDate = dueDate.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    
    const html = `
        <article class="task-card ${priorityClass}" id="${taskId}" role="article" 
                 aria-labelledby="${taskId}-title" data-task-id="${taskId}">
            <div class="task-card-header">
                <div class="task-checkbox">
                    <input type="checkbox" id="checkbox-${taskId}" class="task-checkbox-input">
                    <label for="checkbox-${taskId}" class="sr-only">
                        Marcar tarea como completada: ${taskData.title}
                    </label>
                </div>
                <div class="task-main-info">
                    <h3 id="${taskId}-title" class="task-title">${taskData.title}</h3>
                    <div class="task-meta">
                        <span class="task-subject">
                            <i class="fas fa-book" aria-hidden="true"></i> ${subjectText}
                        </span>
                        <span class="task-due">
                            <i class="fas fa-calendar-alt" aria-hidden="true"></i>
                            <time datetime="${taskData.dueDate}">Vence: ${formattedDate}</time>
                        </span>
                        <span class="task-priority">
                            <i class="fas fa-flag" aria-hidden="true"></i> ${priorityText}
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="task-card-body">
                <p class="task-description">${taskData.description || 'Sin descripción adicional'}</p>
                
                ${taskData.tags.length > 0 ? `
                <div class="task-tags">
                    ${taskData.tags.map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}
                </div>
                ` : ''}
            </div>
            
            <div class="task-card-footer">
                <div class="task-actions">
                    <button class="task-action-btn edit-task" aria-label="Editar tarea">
                        <i class="fas fa-edit" aria-hidden="true"></i>
                    </button>
                    <button class="task-action-btn delete-task" aria-label="Eliminar tarea">
                        <i class="fas fa-trash" aria-hidden="true"></i>
                    </button>
                    <button class="task-action-btn share-task" aria-label="Compartir tarea">
                        <i class="fas fa-share" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="task-status">
                    <span class="status-badge pending">Pendiente</span>
                </div>
            </div>
        </article>
    `;
    
    // Crear elemento DOM
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    const taskElement = template.content.firstChild;
    
    // Configurar eventos
    setupTaskElementEvents(taskElement);
    
    return taskElement;
}

/**
 * Actualiza un elemento de tarea existente
 */
function updateTaskElement(taskElement, taskData) {
    // Actualizar título
    const titleElement = taskElement.querySelector('.task-title');
    if (titleElement) {
        titleElement.textContent = taskData.title;
        titleElement.id = taskElement.id + '-title';
    }
    
    // Actualizar materia
    const subjectElement = taskElement.querySelector('.task-subject');
    if (subjectElement) {
        subjectElement.innerHTML = `<i class="fas fa-book" aria-hidden="true"></i> ${getSubjectText(taskData.subject)}`;
    }
    
    // Actualizar fecha
    const dueDate = new Date(taskData.dueDate);
    const formattedDate = dueDate.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    
    const dueElement = taskElement.querySelector('.task-due');
    if (dueElement) {
        const timeElement = dueElement.querySelector('time');
        if (timeElement) {
            timeElement.setAttribute('datetime', taskData.dueDate);
            timeElement.textContent = `Vence: ${formattedDate}`;
        }
    }
    
    // Actualizar prioridad
    const priorityElement = taskElement.querySelector('.task-priority');
    if (priorityElement) {
        priorityElement.innerHTML = `<i class="fas fa-flag" aria-hidden="true"></i> ${getPriorityText(taskData.priority)}`;
    }
    
    // Actualizar clase de prioridad
    taskElement.classList.remove('priority-high', 'priority-medium', 'priority-low');
    taskElement.classList.add(`priority-${taskData.priority}`);
    
    // Actualizar descripción
    const descElement = taskElement.querySelector('.task-description');
    if (descElement) {
        descElement.textContent = taskData.description || 'Sin descripción adicional';
    }
    
    // Actualizar etiquetas
    const tagsContainer = taskElement.querySelector('.task-tags');
    if (tagsContainer) {
        if (taskData.tags.length > 0) {
            tagsContainer.innerHTML = taskData.tags
                .map(tag => `<span class="tag">${tag.trim()}</span>`)
                .join('');
        } else {
            tagsContainer.innerHTML = '';
        }
    }
}

/**
 * Configura eventos para un elemento de tarea
 */
function setupTaskElementEvents(taskElement) {
    // Checkbox
    const checkbox = taskElement.querySelector('.task-checkbox-input');
    if (checkbox) {
        checkbox.addEventListener('change', function() {
            const statusBadge = taskElement.querySelector('.status-badge');
            if (this.checked) {
                statusBadge.textContent = 'Completado';
                statusBadge.classList.remove('pending', 'overdue');
                statusBadge.classList.add('completed');
            } else {
                statusBadge.textContent = 'Pendiente';
                statusBadge.classList.remove('completed', 'overdue');
                statusBadge.classList.add('pending');
            }
            updateTaskCounters();
        });
    }
    
    // Botones de acción
    const editBtn = taskElement.querySelector('.edit-task');
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            showTaskForm('edit', taskElement);
        });
    }
    
    const deleteBtn = taskElement.querySelector('.delete-task');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', function() {
            const taskTitle = taskElement.querySelector('.task-title').textContent;
            showDeleteConfirmation(taskElement, taskTitle);
        });
    }
    
    const shareBtn = taskElement.querySelector('.share-task');
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            const taskTitle = taskElement.querySelector('.task-title').textContent;
            announceToScreenReader(`Opción para compartir la tarea: ${taskTitle}`);
            showTemporaryMessage('Funcionalidad de compartir en desarrollo', 'info');
        });
    }
}

/**
 * Obtiene texto de prioridad
 */
function getPriorityText(priority) {
    const priorityMap = {
        'high': 'Alta prioridad',
        'medium': 'Prioridad media',
        'low': 'Baja prioridad'
    };
    return priorityMap[priority] || 'Prioridad no definida';
}

/**
 * Obtiene texto de materia
 */
function getSubjectText(subjectValue) {
    const subjectMap = {
        'matematicas': 'Matemáticas',
        'historia': 'Historia',
        'ciencias': 'Ciencias',
        'literatura': 'Literatura',
        'ingles': 'Inglés',
        'arte': 'Arte',
        'educacion-fisica': 'Educación Física'
    };
    return subjectMap[subjectValue] || 'Otra materia';
}

/**
 * Configura el botón de nueva tarea
 */
function setupNewTaskButton() {
    const newTaskBtn = document.getElementById('new-task-btn');
    if (newTaskBtn) {
        newTaskBtn.addEventListener('click', function() {
            showTaskForm('create');
        });
    }
}

/**
 * Muestra confirmación para eliminar tarea
 */
function showDeleteConfirmation(taskElement, taskTitle) {
    const dialog = document.getElementById('confirm-dialog');
    const message = document.getElementById('dialog-message');
    const confirmBtn = document.getElementById('dialog-confirm-btn');
    const cancelBtn = document.getElementById('dialog-cancel-btn');
    
    // Configurar mensaje
    message.textContent = `¿Estás seguro de que quieres eliminar la tarea "${taskTitle}"? Esta acción no se puede deshacer.`;
    
    // Configurar botón de confirmación
    confirmBtn.onclick = function() {
        deleteTask(taskElement);
        dialog.close();
    };
    
    // Configurar botón de cancelar
    cancelBtn.onclick = function() {
        dialog.close();
        announceToScreenReader('Eliminación cancelada');
    };
    
    // Mostrar modal
    dialog.showModal();
    
    // Enfocar botón de cancelar por defecto (patrón accesible)
    cancelBtn.focus();
    
    // Anunciar para lectores de pantalla
    announceToScreenReader(`Diálogo de confirmación para eliminar tarea: ${taskTitle}`);
}

/**
 * Elimina una tarea
 */
function deleteTask(taskElement) {
    const taskTitle = taskElement.querySelector('.task-title').textContent;
    
    // Eliminar elemento del DOM
    taskElement.remove();
    
    // Actualizar contadores
    updateTaskCounters();
    
    // Anunciar para lectores de pantalla
    announceToScreenReader(`Tarea eliminada: ${taskTitle}`);
    
    // Mostrar mensaje temporal
    showTemporaryMessage('Tarea eliminada correctamente', 'success');
}

/**
 * Actualiza los contadores de tareas
 */
function updateTaskCounters() {
    const totalTasks = document.querySelectorAll('.task-card').length;
    const pendingTasks = document.querySelectorAll('.task-card:not(.completed) .status-badge.pending').length;
    const completedTasks = document.querySelectorAll('.status-badge.completed').length;
    const overdueTasks = document.querySelectorAll('.status-badge.overdue').length;
    
    // Actualizar elementos del DOM
    document.getElementById('total-tasks').textContent = totalTasks;
    document.getElementById('pending-tasks').textContent = pendingTasks;
    document.getElementById('completed-tasks').textContent = completedTasks;
    document.getElementById('overdue-tasks').textContent = overdueTasks;
    
    // Actualizar contador de paginación
    const tasksShown = document.querySelectorAll('#tasks-container .task-card').length;
    document.getElementById('tasks-shown').textContent = tasksShown;
}

/**
 * Inicializa filtros y búsqueda
 */
function initFiltersAndSearch() {
    // Filtro por estado
    const statusFilter = document.getElementById('filter-status');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterTasks);
    }
    
    // Filtro por prioridad
    const priorityFilter = document.getElementById('filter-priority');
    if (priorityFilter) {
        priorityFilter.addEventListener('change', filterTasks);
    }
    
    // Búsqueda
    const searchInput = document.getElementById('task-search');
    if (searchInput) {
        searchInput.addEventListener('input', filterTasks);
    }
}

/**
 * Filtra las tareas según los criterios seleccionados
 */
function filterTasks() {
    const statusFilter = document.getElementById('filter-status').value;
    const priorityFilter = document.getElementById('filter-priority').value;
    const searchTerm = document.getElementById('task-search').value.toLowerCase();
    
    const tasks = document.querySelectorAll('.task-card');
    let visibleCount = 0;
    
    tasks.forEach(task => {
        const status = task.querySelector('.status-badge').textContent.toLowerCase();
        const priority = task.classList.contains('priority-high') ? 'high' :
                        task.classList.contains('priority-medium') ? 'medium' : 'low';
        const title = task.querySelector('.task-title').textContent.toLowerCase();
        const description = task.querySelector('.task-description').textContent.toLowerCase();
        const subject = task.querySelector('.task-subject').textContent.toLowerCase();
        
        // Aplicar filtros
        let showTask = true;
        
        // Filtro por estado
        if (statusFilter !== 'all') {
            if (statusFilter === 'pending' && !status.includes('pendiente')) showTask = false;
            if (statusFilter === 'completed' && !status.includes('completado')) showTask = false;
            if (statusFilter === 'overdue' && !status.includes('vencido')) showTask = false;
        }
        
        // Filtro por prioridad
        if (priorityFilter !== 'all' && priority !== priorityFilter) {
            showTask = false;
        }
        
        // Filtro por búsqueda
        if (searchTerm) {
            const matchesSearch = title.includes(searchTerm) || 
                                 description.includes(searchTerm) || 
                                 subject.includes(searchTerm);
            if (!matchesSearch) showTask = false;
        }
        
        // Mostrar/ocultar tarea
        if (showTask) {
            task.style.display = 'block';
            visibleCount++;
        } else {
            task.style.display = 'none';
        }
    });
    
    // Actualizar contador de tareas mostradas
    document.getElementById('tasks-shown').textContent = visibleCount;
    
    // Anunciar cambio para lectores de pantalla
    if (searchTerm || statusFilter !== 'all' || priorityFilter !== 'all') {
        announceToScreenReader(`Mostrando ${visibleCount} tareas filtradas`);
    }
}

/**
 * Inicializa vista y paginación
 */
function initViewAndPagination() {
    // Botones de vista
    const listViewBtn = document.getElementById('list-view-btn');
    const gridViewBtn = document.getElementById('grid-view-btn');
    
    if (listViewBtn && gridViewBtn) {
        listViewBtn.addEventListener('click', function() {
            setViewMode('list');
        });
        
        gridViewBtn.addEventListener('click', function() {
            setViewMode('grid');
        });
    }
    
    // Paginación
    const paginationBtns = document.querySelectorAll('.pagination-btn:not(:disabled)');
    paginationBtns.forEach(btn => {
        btn.addEventListener('click', handlePagination);
    });
}

/**
 * Establece el modo de vista (lista o cuadrícula)
 */
function setViewMode(mode) {
    const tasksContainer = document.getElementById('tasks-container');
    const listViewBtn = document.getElementById('list-view-btn');
    const gridViewBtn = document.getElementById('grid-view-btn');
    
    if (mode === 'list') {
        tasksContainer.classList.remove('grid-view');
        tasksContainer.classList.add('list-view');
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
        listViewBtn.setAttribute('aria-label', 'Ver como lista (actualmente activo)');
        gridViewBtn.setAttribute('aria-label', 'Ver como cuadrícula');
    } else {
        tasksContainer.classList.remove('list-view');
        tasksContainer.classList.add('grid-view');
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
        gridViewBtn.setAttribute('aria-label', 'Ver como cuadrícula (actualmente activo)');
        listViewBtn.setAttribute('aria-label', 'Ver como lista');
    }
    
    announceToScreenReader(`Cambiado a vista de ${mode === 'list' ? 'lista' : 'cuadrícula'}`);
}

/**
 * Maneja la paginación
 */
function handlePagination(e) {
    const btn = e.currentTarget;
    const currentPage = parseInt(document.getElementById('current-page').textContent);
    const totalPages = parseInt(document.getElementById('total-pages').textContent);
    
    let newPage = currentPage;
    
    if (btn.querySelector('.fa-chevron-left')) {
        // Página anterior
        newPage = Math.max(1, currentPage - 1);
    } else if (btn.querySelector('.fa-chevron-right')) {
        // Página siguiente
        newPage = Math.min(totalPages, currentPage + 1);
    }
    
    // Actualizar página
    document.getElementById('current-page').textContent = newPage;
    
    // Actualizar estado de botones
    const prevBtn = document.querySelector('.pagination-btn .fa-chevron-left').closest('button');
    const nextBtn = document.querySelector('.pagination-btn .fa-chevron-right').closest('button');
    
    prevBtn.disabled = newPage === 1;
    nextBtn.disabled = newPage === totalPages;
    
    // Simular cambio de página (en una implementación real, cargaría nuevas tareas)
    simulatePageChange(newPage);
    
    announceToScreenReader(`Página ${newPage} de ${totalPages}`);
}

/**
 * Simula cambio de página (para demo)
 */
function simulatePageChange(page) {
    const tasks = document.querySelectorAll('.task-card');
    const tasksPerPage = 4;
    const startIndex = (page - 1) * tasksPerPage;
    
    tasks.forEach((task, index) => {
        if (index >= startIndex && index < startIndex + tasksPerPage) {
            task.style.display = 'block';
        } else {
            task.style.display = 'none';
        }
    });
    
    // Actualizar contador
    const visibleTasks = document.querySelectorAll('.task-card[style="display: block;"]').length;
    document.getElementById('tasks-shown').textContent = visibleTasks;
}

/**
 * Configura el calendario interactivo
 */
function setupInteractiveCalendar() {
    const calendarDays = document.querySelectorAll('.calendar-day');
    calendarDays.forEach(day => {
        day.addEventListener('click', function() {
            const dayNumber = this.querySelector('.day-number').textContent;
            
            // Filtrar tareas por fecha
            filterTasksByDate(dayNumber);
            
            // Actualizar indicador visual
            calendarDays.forEach(d => d.classList.remove('selected'));
            this.classList.add('selected');
            
            announceToScreenReader(`Mostrando tareas para el día ${dayNumber} de octubre`);
        });
        
        // Hacer navegable por teclado
        day.setAttribute('tabindex', '0');
        day.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
}

/**
 * Filtra tareas por fecha
 */
function filterTasksByDate(dayNumber) {
    const tasks = document.querySelectorAll('.task-card');
    const month = 'Oct'; // Simplificación para demo
    
    tasks.forEach(task => {
        const dueElement = task.querySelector('.task-due');
        if (dueElement) {
            const dueText = dueElement.textContent;
            const matchesDate = dueText.includes(`${dayNumber} ${month}`);
            
            if (matchesDate) {
                task.style.display = 'block';
                task.classList.add('highlight-date');
            } else {
                task.style.display = 'none';
                task.classList.remove('highlight-date');
            }
        }
    });
    
    // Actualizar contador
    const visibleTasks = document.querySelectorAll('.task-card[style="display: block;"]').length;
    document.getElementById('tasks-shown').textContent = visibleTasks;
}

/**
 * Inicializa atajos de teclado específicos para tareas
 */
function initTaskKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + N: Nueva tarea
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            const newTaskBtn = document.getElementById('new-task-btn');
            if (newTaskBtn) newTaskBtn.click();
        }
        
        // Ctrl/Cmd + F: Enfocar búsqueda
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('task-search');
            if (searchInput) searchInput.focus();
        }
        
        // N: Nueva tarea (sin Ctrl)
        if (e.key === 'N' && !e.ctrlKey && !e.altKey && !e.metaKey) {
            const isInInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
            if (!isInInput) {
                e.preventDefault();
                const newTaskBtn = document.getElementById('new-task-btn');
                if (newTaskBtn) newTaskBtn.click();
            }
        }
        
        // Ctrl/Cmd + Enter: Guardar tarea (si el formulario está abierto)
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            const taskForm = document.getElementById('task-form');
            if (taskForm && !taskForm.hidden) {
                e.preventDefault();
                taskForm.dispatchEvent(new Event('submit'));
            }
        }
    });
}

/**
 * Muestra un mensaje temporal
 */
function showTemporaryMessage(message, type = 'info') {
    const messageElement = document.createElement('div');
    messageElement.className = `temporary-message ${type}`;
    messageElement.setAttribute('role', 'alert');
    messageElement.setAttribute('aria-live', 'assertive');
    messageElement.textContent = message;
    
    // Estilos
    messageElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: var(--spacing-md) var(--spacing-lg);
        border-radius: var(--border-radius-md);
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
    `;
    
    // Color según tipo
    const colors = {
        'success': 'var(--success-color)',
        'error': 'var(--error-color)',
        'warning': 'var(--warning-color)',
        'info': 'var(--primary-color)'
    };
    
    messageElement.style.backgroundColor = colors[type] || colors.info;
    messageElement.style.color = 'white';
    
    // Agregar al DOM
    document.body.appendChild(messageElement);
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        messageElement.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 300);
    }, 3000);
}

/**
 * Anuncia un mensaje a los lectores de pantalla
 */
function announceToScreenReader(message, priority = 'assertive') {
    // Usar la función del main.js si existe
    if (typeof window.announceToScreenReader === 'function') {
        window.announceToScreenReader(message, priority);
        return;
    }
    
    // Implementación alternativa
    const liveRegion = document.getElementById('a11y-live-region');
    if (liveRegion) {
        liveRegion.setAttribute('aria-live', priority);
        liveRegion.textContent = message;
        
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }
}

/**
 * Valida formato de email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}