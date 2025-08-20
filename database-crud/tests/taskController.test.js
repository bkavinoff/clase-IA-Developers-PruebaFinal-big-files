const TaskController = require('../controllers/taskController');
const Task = require('../models/Task');

// Mock del modelo Task
jest.mock('../models/Task');

describe('TaskController', () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        mockReq = {
            body: {},
            params: {},
            query: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        jest.clearAllMocks();
    });

    describe('createTask', () => {
        it('debería crear una tarea correctamente', async () => {
            const mockTaskData = {
                title: 'Test Task',
                description: 'Test Description',
                completed: false
            };

            const mockCreatedTask = {
                id: 1,
                ...mockTaskData,
                created_at: new Date(),
                updated_at: new Date()
            };

            mockReq.body = mockTaskData;
            Task.create.mockResolvedValue(mockCreatedTask);

            await TaskController.createTask(mockReq, mockRes);

            expect(Task.create).toHaveBeenCalledWith(mockTaskData);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockCreatedTask,
                message: 'Tarea creada correctamente'
            });
        });

        it('debería retornar error 400 si no se proporciona título', async () => {
            mockReq.body = { description: 'Test Description' };

            await TaskController.createTask(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'El título es obligatorio'
            });
        });

        it('debería manejar errores del modelo', async () => {
            mockReq.body = { title: 'Test Task' };
            Task.create.mockRejectedValue(new Error('Database error'));

            await TaskController.createTask(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });
    });

    describe('getAllTasks', () => {
        it('debería obtener todas las tareas', async () => {
            const mockTasks = [
                { id: 1, title: 'Task 1', completed: false },
                { id: 2, title: 'Task 2', completed: true }
            ];

            Task.findAll.mockResolvedValue(mockTasks);

            await TaskController.getAllTasks(mockReq, mockRes);

            expect(Task.findAll).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
                count: 2
            });
        });

        it('debería manejar errores del modelo', async () => {
            Task.findAll.mockRejectedValue(new Error('Database error'));

            await TaskController.getAllTasks(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });
    });

    describe('getTaskById', () => {
        it('debería obtener una tarea por ID', async () => {
            const mockTask = { id: 1, title: 'Test Task', completed: false };
            mockReq.params = { id: '1' };
            Task.findById.mockResolvedValue(mockTask);

            await TaskController.getTaskById(mockReq, mockRes);

            expect(Task.findById).toHaveBeenCalledWith(1);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockTask
            });
        });

        it('debería retornar error 404 si la tarea no existe', async () => {
            mockReq.params = { id: '999' };
            Task.findById.mockRejectedValue(new Error('Tarea no encontrada'));

            await TaskController.getTaskById(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Tarea no encontrada'
            });
        });

        it('debería manejar otros errores del modelo', async () => {
            mockReq.params = { id: '1' };
            Task.findById.mockRejectedValue(new Error('Database error'));

            await TaskController.getTaskById(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });
    });

    describe('updateTask', () => {
        it('debería actualizar una tarea correctamente', async () => {
            const mockUpdatedTask = { id: 1, title: 'Updated Task', completed: true };
            mockReq.params = { id: '1' };
            mockReq.body = { title: 'Updated Task', completed: true };
            Task.update.mockResolvedValue(mockUpdatedTask);

            await TaskController.updateTask(mockReq, mockRes);

            expect(Task.update).toHaveBeenCalledWith(1, { title: 'Updated Task', completed: true });
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockUpdatedTask,
                message: 'Tarea actualizada correctamente'
            });
        });

        it('debería retornar error 404 si la tarea no existe', async () => {
            mockReq.params = { id: '999' };
            mockReq.body = { title: 'Updated Task' };
            Task.update.mockRejectedValue(new Error('Tarea no encontrada'));

            await TaskController.updateTask(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Tarea no encontrada'
            });
        });
    });

    describe('deleteTask', () => {
        it('debería eliminar una tarea correctamente', async () => {
            mockReq.params = { id: '1' };
            Task.delete.mockResolvedValue({ message: 'Tarea eliminada correctamente' });

            await TaskController.deleteTask(mockReq, mockRes);

            expect(Task.delete).toHaveBeenCalledWith(1);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                message: 'Tarea eliminada correctamente'
            });
        });

        it('debería retornar error 404 si la tarea no existe', async () => {
            mockReq.params = { id: '999' };
            Task.delete.mockRejectedValue(new Error('Tarea no encontrada'));

            await TaskController.deleteTask(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Tarea no encontrada'
            });
        });
    });

    describe('markTaskAsCompleted', () => {
        it('debería marcar una tarea como completada', async () => {
            const mockCompletedTask = { id: 1, title: 'Test Task', completed: true };
            mockReq.params = { id: '1' };
            Task.markAsCompleted.mockResolvedValue(mockCompletedTask);

            await TaskController.markTaskAsCompleted(mockReq, mockRes);

            expect(Task.markAsCompleted).toHaveBeenCalledWith(1);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockCompletedTask,
                message: 'Tarea marcada como completada'
            });
        });
    });

    describe('getTasksByStatus', () => {
        it('debería obtener tareas por estado', async () => {
            const mockTasks = [
                { id: 1, title: 'Completed Task', completed: true }
            ];
            mockReq.params = { status: 'completed' };
            Task.findByStatus.mockResolvedValue(mockTasks);

            await TaskController.getTasksByStatus(mockReq, mockRes);

            expect(Task.findByStatus).toHaveBeenCalledWith(true);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
                count: 1,
                status: 'completed'
            });
        });

        it('debería manejar errores del modelo', async () => {
            mockReq.params = { status: 'completed' };
            Task.findByStatus.mockRejectedValue(new Error('Database error'));

            await TaskController.getTasksByStatus(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });
    });

    describe('searchTasks', () => {
        it('debería buscar tareas por título', async () => {
            const mockTasks = [
                { id: 1, title: 'Test Task', completed: false }
            ];
            mockReq.query = { q: 'Test' };
            Task.searchByTitle.mockResolvedValue(mockTasks);

            await TaskController.searchTasks(mockReq, mockRes);

            expect(Task.searchByTitle).toHaveBeenCalledWith('Test');
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
                count: 1,
                searchTerm: 'Test'
            });
        });

        it('debería retornar error 400 si no se proporciona término de búsqueda', async () => {
            mockReq.query = {};

            await TaskController.searchTasks(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'El parámetro de búsqueda "q" es obligatorio'
            });
        });

        it('debería manejar errores del modelo', async () => {
            mockReq.query = { q: 'Test' };
            Task.searchByTitle.mockRejectedValue(new Error('Database error'));

            await TaskController.searchTasks(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });
    });
});
