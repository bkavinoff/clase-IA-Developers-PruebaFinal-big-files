const { pool } = require('../config/database');

class Task {
    // Crear una nueva tarea
    static async create(taskData) {
        try {
            const { title, description, completed = false } = taskData;
            
            if (!title) {
                throw new Error('El título es obligatorio');
            }

            const [result] = await pool.execute(
                'INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)',
                [title, description, completed]
            );

            return {
                id: result.insertId,
                title,
                description,
                completed,
                created_at: new Date(),
                updated_at: new Date()
            };
        } catch (error) {
            throw new Error(`Error al crear la tarea: ${error.message}`);
        }
    }

    // Obtener todas las tareas
    static async findAll() {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM tasks ORDER BY created_at DESC'
            );
            return rows;
        } catch (error) {
            throw new Error(`Error al obtener las tareas: ${error.message}`);
        }
    }

    // Obtener una tarea por ID
    static async findById(id) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM tasks WHERE id = ?',
                [id]
            );

            if (rows.length === 0) {
                throw new Error('Tarea no encontrada');
            }

            return rows[0];
        } catch (error) {
            throw new Error(`Error al obtener la tarea: ${error.message}`);
        }
    }

    // Actualizar una tarea
    static async update(id, updateData) {
        try {
            const { title, description, completed } = updateData;
            
            // Verificar que la tarea existe
            const existingTask = await this.findById(id);
            
            // Construir la consulta dinámicamente
            const updates = [];
            const values = [];
            
            if (title !== undefined) {
                updates.push('title = ?');
                values.push(title);
            }
            
            if (description !== undefined) {
                updates.push('description = ?');
                values.push(description);
            }
            
            if (completed !== undefined) {
                updates.push('completed = ?');
                values.push(completed);
            }
            
            if (updates.length === 0) {
                throw new Error('No hay datos para actualizar');
            }
            
            values.push(id);
            
            const [result] = await pool.execute(
                `UPDATE tasks SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                values
            );

            if (result.affectedRows === 0) {
                throw new Error('No se pudo actualizar la tarea');
            }

            return await this.findById(id);
        } catch (error) {
            throw new Error(`Error al actualizar la tarea: ${error.message}`);
        }
    }

    // Eliminar una tarea
    static async delete(id) {
        try {
            // Verificar que la tarea existe
            await this.findById(id);
            
            const [result] = await pool.execute(
                'DELETE FROM tasks WHERE id = ?',
                [id]
            );

            if (result.affectedRows === 0) {
                throw new Error('No se pudo eliminar la tarea');
            }

            return { message: 'Tarea eliminada correctamente' };
        } catch (error) {
            throw new Error(`Error al eliminar la tarea: ${error.message}`);
        }
    }

    // Marcar tarea como completada
    static async markAsCompleted(id) {
        try {
            return await this.update(id, { completed: true });
        } catch (error) {
            throw new Error(`Error al marcar la tarea como completada: ${error.message}`);
        }
    }

    // Obtener tareas por estado
    static async findByStatus(completed) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM tasks WHERE completed = ? ORDER BY created_at DESC',
                [completed]
            );
            return rows;
        } catch (error) {
            throw new Error(`Error al obtener las tareas por estado: ${error.message}`);
        }
    }

    // Buscar tareas por título
    static async searchByTitle(searchTerm) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM tasks WHERE title LIKE ? ORDER BY created_at DESC',
                [`%${searchTerm}%`]
            );
            return rows;
        } catch (error) {
            throw new Error(`Error al buscar tareas: ${error.message}`);
        }
    }
}

module.exports = Task;
