Una aplicación web para gestionar tu colección personal de libros con portadas automáticas desde Open Library.

Características
Gestión completa de libros: Crear, Leer, Actualizar, Eliminar

Búsqueda de portadas automática usando ISBN y Open Library API

Sistema de calificación de 1 a 5 estrellas interactivo

Estadísticas en tiempo real: total de libros, calificación promedio, autores únicos

Interfaz intuitiva con diseño responsive

Notas personalizadas para cada libro

Archivos del Proyecto
El proyecto consta de tres archivos principales:

server.js - Backend con Node.js, Express y PostgreSQL

index.ejs - Template HTML principal

script.js - Lógica frontend en JavaScript

Requisitos
Node.js (versión 14 o superior), PostgreSQL (versión 12 o superior) y npm o yarn

Instalación
Instala las dependencias:

bash
npm install express pg axios body-parser nodemon
Base de datos: tienes el archivo SQL para importar. por si acaso
CREATE DATABASE libros;

CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(50) NOT NULL,
    autor VARCHAR(50) NOT NULL,
    isbn VARCHAR(20),
    calificacion INTEGER CHECK (calificacion >= 1 AND calificacion <= 5),
    notas TEXT,
    fecha_lectura DATE DEFAULT CURRENT_DATE
);

Cómo Usar
Agregar un Libro
Completa el formulario con título, autor y calificación

Opcional: añade ISBN para obtener portada automática
Agrega notas personales si lo deseas
Haz clic en "Guardar Libro"
Editar un Libro
Haz clic en "Editar" en cualquier libro
Modifica la información en el formulario
Haz clic en "Actualizar Libro"
Eliminar un Libro
Haz clic en "Eliminar" en cualquier libro

Endpoints de la API
GET /api/libros - Obtener todos los libros

POST /api/libros - Crear nuevo libro

PUT /api/libros/:id - Actualizar libro existente

DELETE /api/libros/:id - Eliminar libro

