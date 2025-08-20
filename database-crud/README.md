# 🚀 API de Tareas - CRUD Completo

Una aplicación JavaScript completa con Express, MySQL y Docker para la gestión de tareas con operaciones CRUD completas.

## 📋 Características

- ✅ **CRUD completo** de tareas
- 🐳 **Docker automático** para MySQL
- 🗄️ **Base de datos MySQL** con tabla `tasks`
- 🧪 **Tests unitarios** completos con Jest
- 🔍 **Búsqueda y filtrado** de tareas
- 📚 **API REST** documentada
- 🚀 **Auto-inicialización** del contenedor MySQL

## 🏗️ Estructura del Proyecto

```
database-crud/
├── config/
│   └── database.js          # Configuración de la base de datos
├── controllers/
│   └── taskController.js     # Controlador de la API
├── models/
│   └── Task.js              # Modelo de datos
├── routes/
│   └── taskRoutes.js        # Rutas de la API
├── tests/
│   ├── Task.test.js         # Tests del modelo
│   └── taskController.test.js # Tests del controlador
├── .gitignore               # Archivos a ignorar
├── docker-compose.yml       # Configuración de Docker
├── init.sql                 # Script de inicialización de BD
├── jest.config.js           # Configuración de Jest
├── main.js                  # Archivo principal
├── package.json             # Dependencias del proyecto
└── README.md                # Este archivo
```

## 🗄️ Esquema de la Base de Datos

### Tabla: `tasks`

| Campo        | Tipo         | Descripción                    |
|--------------|--------------|--------------------------------|
| `id`         | INT          | Identificador único (auto-increment) |
| `title`      | VARCHAR(255) | Título de la tarea (obligatorio) |
| `description`| TEXT         | Descripción de la tarea |
| `completed`  | BOOLEAN      | Estado de completado (default: false) |
| `created_at` | TIMESTAMP    | Fecha de creación (auto) |
| `updated_at` | TIMESTAMP    | Fecha de última actualización (auto) |

## 🚀 Instalación y Ejecución

### Prerrequisitos

- **Node.js** (versión 14 o superior)
- **Docker** y **Docker Compose**
- **npm** o **yarn**

### 1. Clonar y Navegar al Proyecto

```bash
cd database-crud
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Ejecutar la Aplicación

```bash
npm start
```

La aplicación automáticamente:
- ✅ Verifica que Docker esté disponible
- 🐳 Inicia el contenedor MySQL si no existe
- 🔌 Prueba la conexión a la base de datos
- 🚀 Inicia el servidor Express en el puerto 3000

### 4. Verificar el Estado

- **Servidor**: http://localhost:3000
- **Documentación**: http://localhost:3000/docs
- **Estado**: http://localhost:3000/health

## 🧪 Ejecutar Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Ver cobertura de tests
npm test -- --coverage
```

## 🐳 Comandos Docker

```bash
# Iniciar contenedor MySQL
npm run docker:up

# Detener contenedor MySQL
npm run docker:down

# Ver logs del contenedor
npm run docker:logs
```

## 📚 API Endpoints

### Tareas (CRUD)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/tasks` | Obtener todas las tareas |
| `POST` | `/api/tasks` | Crear una nueva tarea |
| `GET` | `/api/tasks/:id` | Obtener una tarea por ID |
| `PUT` | `/api/tasks/:id` | Actualizar una tarea |
| `DELETE` | `/api/tasks/:id` | Eliminar una tarea |

### Operaciones Especiales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `PATCH` | `/api/tasks/:id/complete` | Marcar tarea como completada |
| `GET` | `/api/tasks/status/:status` | Obtener tareas por estado |
| `GET` | `/api/tasks/search?q=term` | Buscar tareas por título |

### Ejemplos de Uso

#### Crear una Tarea

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi primera tarea",
    "description": "Descripción de la tarea",
    "completed": false
  }'
```

#### Obtener Todas las Tareas

```bash
curl http://localhost:3000/api/tasks
```

#### Actualizar una Tarea

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tarea actualizada",
    "completed": true
  }'
```

#### Marcar como Completada

```bash
curl -X PATCH http://localhost:3000/api/tasks/1/complete
```

#### Buscar Tareas

```bash
curl "http://localhost:3000/api/tasks/search?q=proyecto"
```

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` basado en `.env.example`:

```env
# Configuración de la base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=taskuser
DB_PASSWORD=taskpassword
DB_NAME=ia

# Configuración del servidor
PORT=3000
NODE_ENV=development
```

### Docker Compose

El archivo `docker-compose.yml` configura:
- **MySQL 8.0** en el puerto 3306
- **Base de datos**: `ia`
- **Usuario**: `taskuser`
- **Contraseña**: `taskpassword`
- **Volumen persistente** para los datos

## 🧪 Testing

### Estructura de Tests

- **Model Tests**: Prueban la lógica de negocio del modelo `Task`
- **Controller Tests**: Prueban los controladores de la API
- **Mock Database**: Los tests usan mocks para aislar la lógica

### Ejecutar Tests Específicos

```bash
# Solo tests del modelo
npm test -- Task.test.js

# Solo tests del controlador
npm test -- taskController.test.js
```

## 🚨 Solución de Problemas

### Error: "Docker no está disponible"
- Verifica que Docker esté instalado y ejecutándose
- En Windows, asegúrate de que Docker Desktop esté activo

### Error: "Puerto 3306 en uso"
- Detén otros servicios MySQL que puedan estar ejecutándose
- Cambia el puerto en `docker-compose.yml` si es necesario

### Error: "No se pudo conectar a la base de datos"
- Verifica que el contenedor MySQL esté ejecutándose: `docker ps`
- Revisa los logs: `npm run docker:logs`
- Espera unos segundos más para que MySQL esté completamente listo

### Error: "Tests fallan"
- Asegúrate de que todas las dependencias estén instaladas
- Verifica que Jest esté configurado correctamente
- Ejecuta `npm test -- --verbose` para más detalles

## 📝 Desarrollo

### Modo Desarrollo

```bash
npm run dev
```

### Estructura de Código

- **MVC Pattern**: Modelo, Vista (API), Controlador
- **Async/Await**: Uso de promesas modernas
- **Error Handling**: Manejo robusto de errores
- **Validation**: Validación de datos de entrada
- **Logging**: Logs detallados para debugging

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación de la API en `/docs`
2. Verifica los logs del servidor
3. Ejecuta los tests para verificar la funcionalidad
4. Abre un issue en el repositorio

---

**¡Disfruta desarrollando con esta API de Tareas! 🎉**
