const express = require('express');
const TaskController = require('../controllers/taskController');

const router = express.Router();

// Rutas CRUD básicas
router.post('/', TaskController.createTask);                    // Crear tarea
router.get('/', TaskController.getAllTasks);                    // Obtener todas las tareas
router.get('/search', TaskController.searchTasks);             // Buscar tareas por título
router.get('/status/:status', TaskController.getTasksByStatus); // Obtener tareas por estado
router.get('/:id', TaskController.getTaskById);                // Obtener tarea por ID
router.put('/:id', TaskController.updateTask);                 // Actualizar tarea
router.patch('/:id/complete', TaskController.markTaskAsCompleted); // Marcar como completada
router.delete('/:id', TaskController.deleteTask);              // Eliminar tarea

module.exports = router;
