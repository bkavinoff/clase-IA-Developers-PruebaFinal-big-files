#!/usr/bin/env node

/**
 * Script de ejemplo para probar la API de Tareas
 * Ejecuta: node example-usage.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api/tasks`;

// Función para hacer peticiones HTTP
function makeRequest(method, url, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: url.replace(BASE_URL, ''),
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({ status: res.statusCode, data: response });
                } catch (error) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

// Función para mostrar resultados
function showResult(title, result) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`📋 ${title}`);
    console.log(`${'='.repeat(50)}`);
    console.log(`Status: ${result.status}`);
    console.log('Response:', JSON.stringify(result.data, null, 2));
}

// Función principal
async function runExamples() {
    console.log('🚀 Iniciando pruebas de la API de Tareas...\n');
    console.log('⚠️  Asegúrate de que el servidor esté ejecutándose en http://localhost:3000\n');

    try {
        // 1. Verificar estado del servidor
        console.log('🔍 Verificando estado del servidor...');
        const healthCheck = await makeRequest('GET', `${BASE_URL}/health`);
        if (healthCheck.status === 200) {
            console.log('✅ Servidor funcionando correctamente\n');
        } else {
            console.log('❌ Servidor no responde correctamente\n');
            return;
        }

        // 2. Crear tareas de ejemplo
        console.log('📝 Creando tareas de ejemplo...');
        
        const task1 = await makeRequest('POST', API_URL, {
            title: 'Completar proyecto de IA',
            description: 'Finalizar la aplicación CRUD de tareas con Express y MySQL',
            completed: false
        });
        showResult('Tarea 1 Creada', task1);

        const task2 = await makeRequest('POST', API_URL, {
            title: 'Escribir documentación',
            description: 'Crear README y documentación de la API',
            completed: false
        });
        showResult('Tarea 2 Creada', task2);

        const task3 = await makeRequest('POST', API_URL, {
            title: 'Implementar tests',
            description: 'Crear tests unitarios para el modelo y controlador',
            completed: true
        });
        showResult('Tarea 3 Creada', task3);

        // 3. Obtener todas las tareas
        console.log('\n📋 Obteniendo todas las tareas...');
        const allTasks = await makeRequest('GET', API_URL);
        showResult('Todas las Tareas', allTasks);

        // 4. Obtener tarea por ID
        if (task1.data.data && task1.data.data.id) {
            console.log('\n🔍 Obteniendo tarea por ID...');
            const taskById = await makeRequest('GET', `${API_URL}/${task1.data.data.id}`);
            showResult('Tarea por ID', taskById);
        }

        // 5. Actualizar una tarea
        if (task1.data.data && task1.data.data.id) {
            console.log('\n✏️  Actualizando tarea...');
            const updatedTask = await makeRequest('PUT', `${API_URL}/${task1.data.data.id}`, {
                title: 'Completar proyecto de IA (ACTUALIZADO)',
                completed: true
            });
            showResult('Tarea Actualizada', updatedTask);
        }

        // 6. Marcar tarea como completada
        if (task2.data.data && task2.data.data.id) {
            console.log('\n✅ Marcando tarea como completada...');
            const completedTask = await makeRequest('PATCH', `${API_URL}/${task2.data.data.id}/complete`);
            showResult('Tarea Marcada como Completada', completedTask);
        }

        // 7. Obtener tareas por estado
        console.log('\n🔍 Obteniendo tareas completadas...');
        const completedTasks = await makeRequest('GET', `${API_URL}/status/completed`);
        showResult('Tareas Completadas', completedTasks);

        console.log('\n🔍 Obteniendo tareas pendientes...');
        const pendingTasks = await makeRequest('GET', `${API_URL}/status/pending`);
        showResult('Tareas Pendientes', pendingTasks);

        // 8. Buscar tareas
        console.log('\n🔍 Buscando tareas con "proyecto"...');
        const searchResults = await makeRequest('GET', `${API_URL}/search?q=proyecto`);
        showResult('Resultados de Búsqueda', searchResults);

        // 9. Eliminar una tarea
        if (task3.data.data && task3.data.data.id) {
            console.log('\n🗑️  Eliminando tarea...');
            const deletedTask = await makeRequest('DELETE', `${API_URL}/${task3.data.data.id}`);
            showResult('Tarea Eliminada', deletedTask);
        }

        // 10. Verificar tareas restantes
        console.log('\n📋 Verificando tareas restantes...');
        const remainingTasks = await makeRequest('GET', API_URL);
        showResult('Tareas Restantes', remainingTasks);

        console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');
        console.log('\n📚 Para más información, visita:');
        console.log(`   - Documentación: ${BASE_URL}/docs`);
        console.log(`   - Estado del servidor: ${BASE_URL}/health`);

    } catch (error) {
        console.error('\n❌ Error durante las pruebas:', error.message);
        console.log('\n💡 Asegúrate de que:');
        console.log('   1. El servidor esté ejecutándose (npm start)');
        console.log('   2. Docker esté disponible y ejecutándose');
        console.log('   3. El puerto 3000 esté libre');
    }
}

// Ejecutar ejemplos
if (require.main === module) {
    runExamples();
}

module.exports = { runExamples, makeRequest };
