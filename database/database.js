import * as SQLite from 'expo-sqlite';

const NOMBRE_BASE = 'nexo.db';

const ESQUEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS reglas (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    bono INTEGER NOT NULL,
    recompensa INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE COLLATE NOCASE,
    contrasena TEXT,
    rol TEXT NOT NULL DEFAULT 'Usuario' CHECK (rol IN ('Usuario', 'Administrador')),
    estado TEXT NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Suspendido')),
    notificaciones INTEGER NOT NULL DEFAULT 1,
    perfil_visible INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sesion (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    categoria TEXT NOT NULL,
    descripcion TEXT,
    precio INTEGER,
    estado TEXT NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobado', 'Rechazado'))
);

CREATE TABLE IF NOT EXISTS reportes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT NOT NULL,
    motivo TEXT NOT NULL,
    curso TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Abierto' CHECK (estado IN ('Abierto', 'Resuelto', 'Descartado'))
);

CREATE TABLE IF NOT EXISTS actividad (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    texto TEXT NOT NULL,
    fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lecciones (
    id INTEGER PRIMARY KEY,
    titulo TEXT NOT NULL,
    duracion TEXT NOT NULL,
    estado TEXT NOT NULL CHECK (estado IN ('Completada', 'En curso', 'Pendiente')),
    descripcion TEXT
);

CREATE TABLE IF NOT EXISTS movimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    fecha TEXT NOT NULL,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    tipo TEXT NOT NULL CHECK (tipo IN ('ganado', 'gastado'))
);

CREATE TABLE IF NOT EXISTS catalogo (
    id INTEGER PRIMARY KEY,
    titulo TEXT NOT NULL,
    instructor TEXT NOT NULL,
    categoria TEXT NOT NULL,
    creditos INTEGER NOT NULL,
    nivel TEXT NOT NULL,
    calificacion TEXT NOT NULL,
    inicial TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favoritos (
    id INTEGER PRIMARY KEY,
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL,
    instructor TEXT NOT NULL,
    duracion TEXT NOT NULL,
    nivel TEXT NOT NULL,
    activo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS calificaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
    comentario TEXT NOT NULL,
    fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS biblioteca (
    curso_id INTEGER PRIMARY KEY,
    titulo TEXT NOT NULL,
    fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ajustes (
    clave TEXT PRIMARY KEY,
    valor TEXT NOT NULL
);
`;

const LECCIONES = [
    [1, 'Introducción a React', '10 min', 'Completada', 'Descubre qué es React y por qué se usa para crear interfaces.'],
    [2, 'Fundamentos de React', '20 min', 'En curso', 'Conoce los conceptos básicos de React y aprende cómo funcionan sus componentes.'],
    [3, 'Componentes y propiedades', '25 min', 'Pendiente', 'Aprende a dividir tu interfaz en componentes reutilizables.'],
    [4, 'Estados y eventos', '30 min', 'Pendiente', 'Maneja el estado y responde a las acciones del usuario.'],
    [5, 'Proyecto final', '35 min', 'Pendiente', 'Aplica todo lo aprendido en un proyecto completo.']
];

const FAVORITOS = [
    [1, 'Desarrollo Web con React', 'Programación', 'Carlos Mendoza', '8 semanas', 'Intermedio'],
    [2, 'Diseño UI/UX', 'Diseño', 'Mariana Torres', '6 semanas', 'Principiante'],
    [3, 'Python desde Cero', 'Programación', 'Luis Hernández', '10 semanas', 'Principiante']
];

export async function insertarLecciones(db) {
    for (const leccion of LECCIONES) {
        await db.runAsync(
            'INSERT OR REPLACE INTO lecciones (id, titulo, duracion, estado, descripcion) VALUES (?, ?, ?, ?, ?)',
            leccion
        );
    }
}

export async function insertarFavoritos(db) {
    for (const favorito of FAVORITOS) {
        await db.runAsync(
            'INSERT OR REPLACE INTO favoritos (id, nombre, categoria, instructor, duracion, nivel, activo) VALUES (?, ?, ?, ?, ?, ?, 1)',
            favorito
        );
    }
}

async function insertarDatosIniciales(db) {
    const existente = await db.getFirstAsync('SELECT COUNT(*) AS total FROM reglas');
    if (existente.total > 0) return;

    await db.withTransactionAsync(async () => {
        await db.runAsync('INSERT INTO reglas (id, bono, recompensa) VALUES (1, ?, ?)', [100, 50]);

        const usuarios = [
            ['Aarón Renteria', 'aaron@correo.com', 'Activo'],
            ['Omar Perez', 'omar@correo.com', 'Activo'],
            ['Jesus Gómez', 'jesus@correo.com', 'Suspendido']
        ];
        for (const usuario of usuarios) {
            await db.runAsync('INSERT INTO usuarios (nombre, correo, estado) VALUES (?, ?, ?)', usuario);
        }

        const cursos = [
            ['Curso de React Native Avanzado', 'Carlos Gómez', 'Móvil'],
            ['Introducción a Docker y Containers', 'Sofía Castro', 'DevOps'],
            ['Diseño de Interfaces en Figma', 'Diego Ruiz', 'Diseño']
        ];
        for (const curso of cursos) {
            await db.runAsync('INSERT INTO cursos (titulo, autor, categoria) VALUES (?, ?, ?)', curso);
        }

        const reportes = [
            ['Juan Pérez', 'El video de la lección 3 no carga', 'React Native Básicos'],
            ['María López', 'Contenido desactualizado', 'JS ES6'],
            ['Pedro Gómez', 'No se me abonaron los créditos', 'Soporte General']
        ];
        for (const reporte of reportes) {
            await db.runAsync('INSERT INTO reportes (usuario, motivo, curso) VALUES (?, ?, ?)', reporte);
        }

        const actividad = [
            'Reporte resuelto: #104',
            'Curso enviado a revisión: React Native Avanzado',
            'Nuevo usuario registrado: Juan Pérez'
        ];
        for (const texto of actividad) {
            await db.runAsync('INSERT INTO actividad (texto) VALUES (?)', [texto]);
        }

        const movimientos = [
            ['Bono de bienvenida', '1 sep 2026', 50, 'ganado'],
            ['Mentoría de JavaScript', '6 oct 2026', 25, 'ganado'],
            ['Revisión de JavaScript', '29 sep 2026', 40, 'ganado'],
            ['Configura tu entorno XAMPP', '2 oct 2026', 35, 'ganado'],
            ['Python: resuelve tus dudas', '7 oct 2026', 30, 'gastado']
        ];
        for (const movimiento of movimientos) {
            await db.runAsync('INSERT INTO movimientos (titulo, fecha, cantidad, tipo) VALUES (?, ?, ?, ?)', movimiento);
        }

        const catalogo = [
            [1, 'React desde cero', 'María González', 'Programación', 50, 'Principiante', '4.8', 'R'],
            [2, 'Diseño con Figma', 'Carlos Méndez', 'Diseño', 40, 'Intermedio', '4.9', 'F'],
            [3, 'JavaScript básico', 'Andrea López', 'Programación', 60, 'Principiante', '4.7', 'J'],
            [4, 'Marketing digital', 'Luis Ramírez', 'Marketing', 35, 'Principiante', '4.6', 'M']
        ];
        for (const curso of catalogo) {
            await db.runAsync(
                'INSERT INTO catalogo (id, titulo, instructor, categoria, creditos, nivel, calificacion, inicial) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                curso
            );
        }

        await insertarLecciones(db);
        await insertarFavoritos(db);
    });
}

async function abrirBaseDatos() {
    const db = await SQLite.openDatabaseAsync(NOMBRE_BASE);
    await db.execAsync(ESQUEMA);
    await insertarDatosIniciales(db);
    return db;
}

let conexion = null;

export function obtenerBaseDatos() {
    if (!conexion) {
        conexion = abrirBaseDatos().catch(error => {
            conexion = null;
            throw error;
        });
    }
    return conexion;
}
