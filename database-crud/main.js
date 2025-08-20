const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const { promisify } = require('util');
const { testConnection } = require('./config/database');
const taskRoutes = require('./routes/taskRoutes');

const execAsync = promisify(exec);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Rutas
app.use('/api/tasks', taskRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        message: '🚀 API de Tareas funcionando correctamente',
        version: '1.0.0',
        endpoints: {
            tasks: '/api/tasks',
            health: '/health',
            docs: '/docs'
        }
    });
});

// Ruta de salud
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Ruta de documentación
app.get('/docs', (req, res) => {
    res.json({
        title: 'API de Tareas - Documentación',
        description: 'API REST para gestión de tareas con operaciones CRUD completas',
        endpoints: {
            'GET /api/tasks': 'Obtener todas las tareas',
            'POST /api/tasks': 'Crear una nueva tarea',
            'GET /api/tasks/:id': 'Obtener una tarea por ID',
            'PUT /api/tasks/:id': 'Actualizar una tarea',
            'DELETE /api/tasks/:id': 'Eliminar una tarea',
            'PATCH /api/tasks/:id/complete': 'Marcar tarea como completada',
            'GET /api/tasks/status/:status': 'Obtener tareas por estado (completed/pending)',
            'GET /api/tasks/search?q=term': 'Buscar tareas por título'
        },
        example: {
            create: {
                method: 'POST',
                url: '/api/tasks',
                body: {
                    title: 'Mi tarea',
                    description: 'Descripción de la tarea',
                    completed: false
                }
            }
        }
    });
});

// Middleware de manejo de errores
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// Función para verificar si Docker está ejecutándose
async function checkDocker() {
    try {
        await execAsync('docker --version');
        console.log('✅ Docker está disponible');
        return true;
    } catch (error) {
        console.error('❌ Docker no está disponible:', error.message);
        return false;
    }
}

// Función para verificar si Docker Compose está disponible
async function checkDockerCompose() {
    try {
        await execAsync('docker-compose --version');
        console.log('✅ Docker Compose está disponible');
        return true;
    } catch (error) {
        console.error('❌ Docker Compose no está disponible:', error.message);
        return false;
    }
}

// Función para levantar el contenedor MySQL
async function startMySQLContainer() {
    try {
        console.log('🐳 Iniciando contenedor MySQL...');
        await execAsync('docker-compose up -d');
        console.log('✅ Contenedor MySQL iniciado correctamente');
        
        // Esperar un poco para que MySQL esté listo
        console.log('⏳ Esperando que MySQL esté listo...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        
        return true;
    } catch (error) {
        console.error('❌ Error al iniciar el contenedor MySQL:', error.message);
        return false;
    }
}

// Función para verificar si el contenedor MySQL está ejecutándose
async function checkMySQLContainer() {
    try {
        const { stdout } = await execAsync('docker ps --filter "name=task-crud-mysql" --format "{{.Names}}"');
        return stdout.trim() === 'task-crud-mysql';
    } catch (error) {
        return false;
    }
}

// Función principal de inicialización
async function initializeApp() {
    console.log('🚀 Iniciando aplicación de Tareas...');
    
    // Verificar Docker
    const dockerAvailable = await checkDocker();
    if (!dockerAvailable) {
        console.error('❌ Docker no está disponible. Por favor, instala Docker y vuelve a intentar.');
        process.exit(1);
    }
    
    // Verificar Docker Compose
    const dockerComposeAvailable = await checkDockerCompose();
    if (!dockerComposeAvailable) {
        console.error('❌ Docker Compose no está disponible. Por favor, instala Docker Compose y vuelve a intentar.');
        process.exit(1);
    }
    
    // Verificar si el contenedor MySQL está ejecutándose
    const containerRunning = await checkMySQLContainer();
    if (!containerRunning) {
        console.log('📦 Contenedor MySQL no está ejecutándose. Iniciando...');
        const started = await startMySQLContainer();
        if (!started) {
            console.error('❌ No se pudo iniciar el contenedor MySQL. Verifica que el puerto 3306 esté disponible.');
            process.exit(1);
        }
    } else {
        console.log('✅ Contenedor MySQL ya está ejecutándose');
    }
    
    // Probar conexión a la base de datos
    console.log('🔌 Probando conexión a la base de datos...');
    let connectionSuccessful = false;
    let attempts = 0;
    const maxAttempts = 5;
    
    while (!connectionSuccessful && attempts < maxAttempts) {
        attempts++;
        console.log(`🔄 Intento ${attempts}/${maxAttempts} de conexión...`);
        
        connectionSuccessful = await testConnection();
        
        if (!connectionSuccessful) {
            if (attempts < maxAttempts) {
                console.log('⏳ Esperando antes del siguiente intento...');
                await new Promise(resolve => setTimeout(resolve, 5000));
            }
        }
    }
    
    if (!connectionSuccessful) {
        console.error('❌ No se pudo establecer conexión con la base de datos después de varios intentos.');
        console.error('💡 Verifica que el contenedor MySQL esté funcionando correctamente.');
        process.exit(1);
    }
    
    // Iniciar el servidor
    app.listen(PORT, () => {
        console.log('🎉 Servidor iniciado correctamente!');
        console.log(`🌐 Servidor ejecutándose en: http://localhost:${PORT}`);
        console.log(`📚 Documentación disponible en: http://localhost:${PORT}/docs`);
        console.log(`💚 Estado del servidor: http://localhost:${PORT}/health`);
        console.log('📝 Para probar la API, puedes usar:');
        console.log(`   curl http://localhost:${PORT}/api/tasks`);
    });
}

// Manejo de señales de terminación
process.on('SIGINT', () => {
    console.log('\n🛑 Recibida señal de terminación. Cerrando servidor...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Recibida señal de terminación. Cerrando servidor...');
    process.exit(0);
});

// Iniciar la aplicación
initializeApp().catch(error => {
    console.error('❌ Error fatal durante la inicialización:', error);
    process.exit(1);
});
