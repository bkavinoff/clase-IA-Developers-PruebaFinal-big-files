const Task = require('../models/Task');
const { pool, testConnection, closePool } = require('../config/database');

// Mock de la base de datos para tests
jest.mock('../config/database', () => ({
    pool: {
        execute: jest.fn()
    },
    testConnection: jest.fn(),
    closePool: jest.fn()
}));

describe('Task Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await closePool();
    });

    describe('create', () => {
        it('debería crear una tarea correctamente', async () => {
            const mockTaskData = {
                title: 'Test Task',
                description: 'Test Description',
                completed: false
            };

            const mockResult = {
                insertId: 1
            };

            pool.execute.mockResolvedValueOnce([mockResult]);

            const result = await Task.create(mockTaskData);

            expect(pool.execute).toHaveBeenCalledWith(
                'INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)',
                ['Test Task', 'Test Description', false]
            );

            expect(result).toEqual({
                id: 1,
                title: 'Test Task',
                description: 'Test Description',
                completed: false,
                created_at: expect.any(Date),
                updated_at: expect.any(Date)
            });
        });

        it('debería crear una tarea con valores por defecto', async () => {
            const mockTaskData = {
                title: 'Test Task'
            };

            const mockResult = {
                insertId: 1
            };

            pool.execute.mockResolvedValueOnce([mockResult]);

            const result = await Task.create(mockTaskData);

            expect(pool.execute).toHaveBeenCalledWith(
                'INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)',
                ['Test Task', undefined, false]
            );

            expect(result.completed).toBe(false);
        });

        it('debería lanzar error si no se proporciona título', async () => {
            const mockTaskData = {
                description: 'Test Description'
            };

            await expect(Task.create(mockTaskData)).rejects.toThrow('El título es obligatorio');
        });

        it('debería manejar errores de base de datos', async () => {
            const mockTaskData = {
                title: 'Test Task'
            };

            pool.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Task.create(mockTaskData)).rejects.toThrow('Error al crear la tarea: Database error');
        });
    });

    describe('findAll', () => {
        it('debería obtener todas las tareas', async () => {
            const mockTasks = [
                { id: 1, title: 'Task 1', completed: false },
                { id: 2, title: 'Task 2', completed: true }
            ];

            pool.execute.mockResolvedValueOnce([mockTasks]);

            const result = await Task.findAll();

            expect(pool.execute).toHaveBeenCalledWith(
                'SELECT * FROM tasks ORDER BY created_at DESC'
            );
            expect(result).toEqual(mockTasks);
        });

        it('debería manejar errores de base de datos', async () => {
            pool.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Task.findAll()).rejects.toThrow('Error al obtener las tareas: Database error');
        });
    });

    describe('findById', () => {
        it('debería obtener una tarea por ID', async () => {
            const mockTask = { id: 1, title: 'Test Task', completed: false };

            pool.execute.mockResolvedValueOnce([[mockTask]]);

            const result = await Task.findById(1);

            expect(pool.execute).toHaveBeenCalledWith(
                'SELECT * FROM tasks WHERE id = ?',
                [1]
            );
            expect(result).toEqual(mockTask);
        });

        it('debería lanzar error si la tarea no existe', async () => {
            pool.execute.mockResolvedValueOnce([[]]);

            await expect(Task.findById(999)).rejects.toThrow('Tarea no encontrada');
        });

        it('debería manejar errores de base de datos', async () => {
            pool.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Task.findById(1)).rejects.toThrow('Error al obtener la tarea: Database error');
        });
    });

    describe('update', () => {
        it('debería actualizar una tarea correctamente', async () => {
            const mockExistingTask = { id: 1, title: 'Old Title', completed: false };
            const mockUpdatedTask = { id: 1, title: 'New Title', completed: true };

            // Mock para findById
            pool.execute.mockResolvedValueOnce([[mockExistingTask]]);
            
            // Mock para UPDATE
            pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);
            
            // Mock para findById después de actualizar
            pool.execute.mockResolvedValueOnce([[mockUpdatedTask]]);

            const result = await Task.update(1, { title: 'New Title', completed: true });

            expect(result).toEqual(mockUpdatedTask);
        });

        it('debería lanzar error si la tarea no existe', async () => {
            pool.execute.mockResolvedValueOnce([[]]);

            await expect(Task.update(999, { title: 'New Title' })).rejects.toThrow('Tarea no encontrada');
        });

        it('debería lanzar error si no hay datos para actualizar', async () => {
            const mockExistingTask = { id: 1, title: 'Old Title', completed: false };

            pool.execute.mockResolvedValueOnce([[mockExistingTask]]);

            await expect(Task.update(1, {})).rejects.toThrow('No hay datos para actualizar');
        });

        it('debería manejar errores de base de datos', async () => {
            const mockExistingTask = { id: 1, title: 'Old Title', completed: false };

            pool.execute.mockResolvedValueOnce([[mockExistingTask]]);
            pool.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Task.update(1, { title: 'New Title' })).rejects.toThrow('Error al actualizar la tarea: Database error');
        });
    });

    describe('delete', () => {
        it('debería eliminar una tarea correctamente', async () => {
            const mockExistingTask = { id: 1, title: 'Test Task', completed: false };

            // Mock para findById
            pool.execute.mockResolvedValueOnce([[mockExistingTask]]);
            
            // Mock para DELETE
            pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

            const result = await Task.delete(1);

            expect(pool.execute).toHaveBeenCalledWith(
                'DELETE FROM tasks WHERE id = ?',
                [1]
            );
            expect(result).toEqual({ message: 'Tarea eliminada correctamente' });
        });

        it('debería lanzar error si la tarea no existe', async () => {
            pool.execute.mockResolvedValueOnce([[]]);

            await expect(Task.delete(999)).rejects.toThrow('Tarea no encontrada');
        });

        it('debería manejar errores de base de datos', async () => {
            const mockExistingTask = { id: 1, title: 'Test Task', completed: false };

            pool.execute.mockResolvedValueOnce([[mockExistingTask]]);
            pool.execute.mockRejectedValueOnce(new Error('Database error'));

            await expect(Task.delete(1)).rejects.toThrow('Error al eliminar la tarea: Database error');
        });
    });

    describe('markAsCompleted', () => {
        it('debería marcar una tarea como completada', async () => {
            const mockUpdatedTask = { id: 1, title: 'Test Task', completed: true };

            // Mock para findById
            pool.execute.mockResolvedValueOnce([[{ id: 1, title: 'Test Task', completed: false }]]);
            
            // Mock para UPDATE
            pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);
            
            // Mock para findById después de actualizar
            pool.execute.mockResolvedValueOnce([[mockUpdatedTask]]);

            const result = await Task.markAsCompleted(1);

            expect(result).toEqual(mockUpdatedTask);
        });
    });

    describe('findByStatus', () => {
        it('debería obtener tareas por estado', async () => {
            const mockTasks = [
                { id: 1, title: 'Completed Task', completed: true }
            ];

            pool.execute.mockResolvedValueOnce([mockTasks]);

            const result = await Task.findByStatus(true);

            expect(pool.execute).toHaveBeenCalledWith(
                'SELECT * FROM tasks WHERE completed = ? ORDER BY created_at DESC',
                [true]
            );
            expect(result).toEqual(mockTasks);
        });
    });

    describe('searchByTitle', () => {
        it('debería buscar tareas por título', async () => {
            const mockTasks = [
                { id: 1, title: 'Test Task', completed: false }
            ];

            pool.execute.mockResolvedValueOnce([mockTasks]);

            const result = await Task.searchByTitle('Test');

            expect(pool.execute).toHaveBeenCalledWith(
                'SELECT * FROM tasks WHERE title LIKE ? ORDER BY created_at DESC',
                ['%Test%']
            );
            expect(result).toEqual(mockTasks);
        });
    });
});
