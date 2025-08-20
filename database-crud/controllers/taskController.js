const Task = require('../models/Task');

class TaskController {
    // Crear una nueva tarea
    static async createTask(req, res) {
        try {
            const { title, description, completed } = req.body;
            
            if (!title) {
                return res.status(400).json({
                    success: false,
                    message: 'El título es obligatorio'
                });
            }

            const newTask = await Task.create({ title, description, completed });
            
            res.status(201).json({
                success: true,
                data: newTask,
                message: 'Tarea creada correctamente'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Obtener todas las tareas
    static async getAllTasks(req, res) {
        try {
            const tasks = await Task.findAll();
            
            res.status(200).json({
                success: true,
                data: tasks,
                count: tasks.length
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Obtener una tarea por ID
    static async getTaskById(req, res) {
        try {
            const { id } = req.params;
            const task = await Task.findById(parseInt(id));
            
            res.status(200).json({
                success: true,
                data: task
            });
        } catch (error) {
            if (error.message === 'Tarea no encontrada') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Actualizar una tarea
    static async updateTask(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const updatedTask = await Task.update(parseInt(id), updateData);
            
            res.status(200).json({
                success: true,
                data: updatedTask,
                message: 'Tarea actualizada correctamente'
            });
        } catch (error) {
            if (error.message === 'Tarea no encontrada') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Eliminar una tarea
    static async deleteTask(req, res) {
        try {
            const { id } = req.params;
            const result = await Task.delete(parseInt(id));
            
            res.status(200).json({
                success: true,
                message: result.message
            });
        } catch (error) {
            if (error.message === 'Tarea no encontrada') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Marcar tarea como completada
    static async markTaskAsCompleted(req, res) {
        try {
            const { id } = req.params;
            const updatedTask = await Task.markAsCompleted(parseInt(id));
            
            res.status(200).json({
                success: true,
                data: updatedTask,
                message: 'Tarea marcada como completada'
            });
        } catch (error) {
            if (error.message === 'Tarea no encontrada') {
                return res.status(404).json({
                    success: false,
                    message: error.message
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Obtener tareas por estado
    static async getTasksByStatus(req, res) {
        try {
            const { status } = req.params;
            const completed = status === 'completed';
            const tasks = await Task.findByStatus(completed);
            
            res.status(200).json({
                success: true,
                data: tasks,
                count: tasks.length,
                status: status
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Buscar tareas por título
    static async searchTasks(req, res) {
        try {
            const { q } = req.query;
            
            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'El parámetro de búsqueda "q" es obligatorio'
                });
            }

            const tasks = await Task.searchByTitle(q);
            
            res.status(200).json({
                success: true,
                data: tasks,
                count: tasks.length,
                searchTerm: q
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = TaskController;
