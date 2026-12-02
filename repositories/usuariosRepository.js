import { obtenerBaseDatos, insertarLecciones, insertarFavoritos } from '../database/database';

export async function consultarReglas() {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync('SELECT bono, recompensa FROM reglas WHERE id = 1');
}

export async function actualizarReglas(bono, recompensa) {
    const db = await obtenerBaseDatos();
    await db.runAsync(
        'UPDATE reglas SET bono = ?, recompensa = ? WHERE id = 1',
        [bono, recompensa]
    );
}

export async function consultarUsuarios() {
    const db = await obtenerBaseDatos();
    return db.getAllAsync('SELECT id, nombre, correo, rol, estado FROM usuarios ORDER BY id');
}

export async function consultarUsuarioPorId(id) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync(
        'SELECT id, nombre, correo, rol, estado, notificaciones, perfil_visible FROM usuarios WHERE id = ?',
        [id]
    );
}

export async function consultarUsuarioPorCorreo(correo) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync(
        'SELECT id, nombre, correo, contrasena, rol, estado FROM usuarios WHERE correo = ? COLLATE NOCASE',
        [correo]
    );
}

export async function existeCorreo(correo, excluirId = null) {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync(
        'SELECT COUNT(*) AS total FROM usuarios WHERE correo = ? COLLATE NOCASE AND (? IS NULL OR id <> ?)',
        [correo, excluirId, excluirId]
    );
    return fila.total > 0;
}

export async function insertarUsuario({ nombre, correo, contrasena, rol }) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync(
        'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
        [nombre, correo, contrasena, rol]
    );
    return resultado.lastInsertRowId;
}

export async function actualizarDatosUsuario(id, nombre, correo) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync(
        'UPDATE usuarios SET nombre = ?, correo = ? WHERE id = ?',
        [nombre, correo, id]
    );
    return resultado.changes;
}

export async function actualizarEstadoUsuario(id, estado) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync('UPDATE usuarios SET estado = ? WHERE id = ?', [estado, id]);
    return resultado.changes;
}

export async function actualizarPreferencias(id, { nombre, correo, notificaciones, perfilVisible }) {
    const db = await obtenerBaseDatos();
    await db.runAsync(
        'UPDATE usuarios SET nombre = ?, correo = ?, notificaciones = ?, perfil_visible = ? WHERE id = ?',
        [nombre, correo, notificaciones ? 1 : 0, perfilVisible ? 1 : 0, id]
    );
}

export async function actualizarContrasena(id, contrasena) {
    const db = await obtenerBaseDatos();
    await db.runAsync('UPDATE usuarios SET contrasena = ? WHERE id = ?', [contrasena, id]);
}

export async function guardarSesion(usuarioId) {
    const db = await obtenerBaseDatos();
    await db.runAsync('INSERT OR REPLACE INTO sesion (id, usuario_id) VALUES (1, ?)', [usuarioId]);
}

export async function consultarSesion() {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync(
        `SELECT u.id, u.nombre, u.correo, u.rol, u.estado
         FROM sesion s
         INNER JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.id = 1`
    );
}

export async function eliminarSesion() {
    const db = await obtenerBaseDatos();
    await db.runAsync('DELETE FROM sesion WHERE id = 1');
}

export async function consultarCursosPorEstado(estado) {
    const db = await obtenerBaseDatos();
    return db.getAllAsync(
        'SELECT id, titulo, autor, categoria, descripcion, precio FROM cursos WHERE estado = ? ORDER BY id',
        [estado]
    );
}

export async function consultarCursoPorId(id) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync('SELECT id, titulo, estado FROM cursos WHERE id = ?', [id]);
}

export async function actualizarEstadoCurso(id, estado) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync('UPDATE cursos SET estado = ? WHERE id = ?', [estado, id]);
    return resultado.changes;
}

export async function insertarCurso({ titulo, autor, categoria, descripcion, precio }) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync(
        'INSERT INTO cursos (titulo, autor, categoria, descripcion, precio) VALUES (?, ?, ?, ?, ?)',
        [titulo, autor, categoria, descripcion, precio]
    );
    return resultado.lastInsertRowId;
}

export async function contarCursosPorEstado(estado) {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync('SELECT COUNT(*) AS total FROM cursos WHERE estado = ?', [estado]);
    return fila.total;
}

export async function consultarReportesAbiertos() {
    const db = await obtenerBaseDatos();
    return db.getAllAsync(
        "SELECT id, usuario, motivo, curso FROM reportes WHERE estado = 'Abierto' ORDER BY id"
    );
}

export async function consultarReportePorId(id) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync('SELECT id, usuario, estado FROM reportes WHERE id = ?', [id]);
}

export async function actualizarEstadoReporte(id, estado) {
    const db = await obtenerBaseDatos();
    const resultado = await db.runAsync('UPDATE reportes SET estado = ? WHERE id = ?', [estado, id]);
    return resultado.changes;
}

export async function insertarActividad(texto) {
    const db = await obtenerBaseDatos();
    await db.runAsync('INSERT INTO actividad (texto) VALUES (?)', [texto]);
}

export async function consultarActividadReciente(limite) {
    const db = await obtenerBaseDatos();
    return db.getAllAsync('SELECT id, texto FROM actividad ORDER BY id DESC LIMIT ?', [limite]);
}

export async function consultarLecciones() {
    const db = await obtenerBaseDatos();
    return db.getAllAsync('SELECT id, titulo, duracion, estado, descripcion FROM lecciones ORDER BY id');
}

export async function actualizarEstadoLeccion(id, estado) {
    const db = await obtenerBaseDatos();
    await db.runAsync('UPDATE lecciones SET estado = ? WHERE id = ?', [estado, id]);
}

export async function reiniciarLecciones() {
    const db = await obtenerBaseDatos();
    await insertarLecciones(db);
}

export async function consultarMovimientos() {
    const db = await obtenerBaseDatos();
    return db.getAllAsync('SELECT id, titulo, fecha, cantidad, tipo FROM movimientos ORDER BY id');
}

export async function consultarSaldo() {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync(
        "SELECT COALESCE(SUM(CASE WHEN tipo = 'ganado' THEN cantidad ELSE -cantidad END), 0) AS saldo FROM movimientos"
    );
    return fila.saldo;
}

export async function insertarMovimiento({ titulo, fecha, cantidad, tipo }) {
    const db = await obtenerBaseDatos();
    await db.runAsync(
        'INSERT INTO movimientos (titulo, fecha, cantidad, tipo) VALUES (?, ?, ?, ?)',
        [titulo, fecha, cantidad, tipo]
    );
}

export async function buscarEnCatalogo(texto, categoria) {
    const db = await obtenerBaseDatos();
    const patron = `%${texto}%`;
    return db.getAllAsync(
        `SELECT id, titulo, instructor, categoria, creditos, nivel, calificacion, inicial
         FROM catalogo
         WHERE (? = 'Todos' OR categoria = ?)
           AND (titulo LIKE ? OR instructor LIKE ?)
         ORDER BY id`,
        [categoria, categoria, patron, patron]
    );
}

export async function consultarUltimaCalificacion() {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync('SELECT estrellas, comentario, fecha FROM calificaciones ORDER BY id DESC LIMIT 1');
}

export async function insertarCalificacion(estrellas, comentario, fecha) {
    const db = await obtenerBaseDatos();
    await db.runAsync(
        'INSERT INTO calificaciones (estrellas, comentario, fecha) VALUES (?, ?, ?)',
        [estrellas, comentario, fecha]
    );
}

export async function consultarFavoritos() {
    const db = await obtenerBaseDatos();
    return db.getAllAsync(
        'SELECT id, nombre, categoria, instructor, duracion, nivel FROM favoritos WHERE activo = 1 ORDER BY id'
    );
}

export async function consultarFavoritoPorId(id) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync('SELECT id, nombre FROM favoritos WHERE id = ? AND activo = 1', [id]);
}

export async function desactivarFavorito(id) {
    const db = await obtenerBaseDatos();
    await db.runAsync('UPDATE favoritos SET activo = 0 WHERE id = ?', [id]);
}

export async function restablecerFavoritos() {
    const db = await obtenerBaseDatos();
    await insertarFavoritos(db);
}

export async function existeEnBiblioteca(cursoId) {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync('SELECT COUNT(*) AS total FROM biblioteca WHERE curso_id = ?', [cursoId]);
    return fila.total > 0;
}

export async function contarBiblioteca() {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync('SELECT COUNT(*) AS total FROM biblioteca');
    return fila.total;
}

export async function registrarIntercambio(curso, fecha) {
    const db = await obtenerBaseDatos();
    await db.withTransactionAsync(async () => {
        await db.runAsync(
            "INSERT INTO movimientos (titulo, fecha, cantidad, tipo) VALUES (?, ?, ?, 'gastado')",
            [curso.titulo, fecha, curso.costo]
        );
        await db.runAsync(
            'INSERT INTO biblioteca (curso_id, titulo, fecha) VALUES (?, ?, ?)',
            [curso.id, curso.titulo, fecha]
        );
        await db.runAsync('INSERT INTO actividad (texto) VALUES (?)', [`Intercambio realizado: ${curso.titulo}`]);
    });
}

export async function consultarAjuste(clave) {
    const db = await obtenerBaseDatos();
    const fila = await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', [clave]);
    return fila ? JSON.parse(fila.valor) : null;
}

export async function guardarAjuste(clave, valor) {
    const db = await obtenerBaseDatos();
    await db.runAsync(
        'INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)',
        [clave, JSON.stringify(valor)]
    );
}

export async function eliminarAjuste(clave) {
    const db = await obtenerBaseDatos();
    await db.runAsync('DELETE FROM ajustes WHERE clave = ?', [clave]);
}
