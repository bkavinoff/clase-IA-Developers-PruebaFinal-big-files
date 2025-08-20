-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS ia;
USE ia;

-- Crear la tabla tasks
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar algunos datos de ejemplo
INSERT INTO tasks (title, description, completed) VALUES
('Completar proyecto', 'Finalizar la aplicación CRUD de tareas', false),
('Revisar código', 'Hacer code review del módulo de base de datos', false),
('Escribir tests', 'Crear tests unitarios para todas las funciones', true);
