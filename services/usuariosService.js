import * as repositorio from '../repositories/usuariosRepository';

export const CATEGORIAS = ['Todos', 'Programación', 'Diseño', 'Marketing', 'Idiomas'];

export const CODIGO_ADMIN = '1234';

export const CURSO_INTERCAMBIO = {
    id: 1,
    titulo: 'React desde cero',
    instructor: 'Carlos Méndez',
    categoria: 'Programación',
    costo: 50
};

const FILTROS_INICIALES = { texto: '', categoria: 'Todos' };
const BORRADOR_INICIAL = { titulo: '', categoria: '', descripcion: '', precio: '' };
const CALIFICACION_TEXTO = ['', 'Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'];
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const exito = (mensaje, datos) => ({ ok: true, mensaje, datos });
const error = mensaje => ({ ok: false, mensaje });

const fechaHoy = () =>
    new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');

const esEnteroNoNegativo = valor => /^\d+$/.test(String(valor ?? '').trim());

async function protegido(operacion) {
    try {
        return await operacion();
    } catch (e) {
        return error('No se pudo completar la operación en la base de datos.');
    }
}

export async function obtenerReglasTokens() {
    const reglas = await repositorio.consultarReglas();
    return {
        bono: String(reglas?.bono ?? ''),
        recompensa: String(reglas?.recompensa ?? '')
    };
}

export async function guardarReglasTokens(reglas) {
    const { bono, recompensa } = reglas;
    if (!esEnteroNoNegativo(bono) || !esEnteroNoNegativo(recompensa)) {
        return error('Todos los campos deben ser números enteros positivos.');
    }
    return protegido(async () => {
        await repositorio.actualizarReglas(Number(bono), Number(recompensa));
        await repositorio.insertarActividad('Reglas de créditos actualizadas');
        return exito('Reglas guardadas correctamente.', await obtenerReglasTokens());
    });
}

export async function obtenerUsuarios() {
    return repositorio.consultarUsuarios();
}

export async function cambiarEstadoUsuario(id) {
    return protegido(async () => {
        const usuario = await repositorio.consultarUsuarioPorId(id);
        if (!usuario) return error('Usuario no encontrado.');
        const sesion = await repositorio.consultarSesion();
        if (sesion?.id === usuario.id) return error('No puedes suspender tu propia cuenta.');
        const estado = usuario.estado === 'Activo' ? 'Suspendido' : 'Activo';
        await repositorio.actualizarEstadoUsuario(id, estado);
        await repositorio.insertarActividad(`Usuario ${estado === 'Activo' ? 'reactivado' : 'suspendido'}: ${usuario.nombre}`);
        return exito(`${usuario.nombre} ahora está ${estado}.`, await repositorio.consultarUsuarios());
    });
}

export async function editarUsuario(id, nombre, correo) {
    if (!nombre || nombre.trim().length < 3) return error('El nombre debe tener al menos 3 caracteres.');
    if (!CORREO_VALIDO.test((correo ?? '').trim())) return error('El correo no es válido.');
    return protegido(async () => {
        if (await repositorio.existeCorreo(correo.trim(), id)) return error('Ese correo ya pertenece a otro usuario.');
        await repositorio.actualizarDatosUsuario(id, nombre.trim(), correo.trim().toLowerCase());
        await repositorio.insertarActividad(`Usuario editado: ${nombre.trim()}`);
        return exito('Usuario actualizado.', await repositorio.consultarUsuarios());
    });
}

export async function obtenerCursosPendientes() {
    return repositorio.consultarCursosPorEstado('Pendiente');
}

async function resolverCursoPendiente(id, aprobar) {
    return protegido(async () => {
        const curso = await repositorio.consultarCursoPorId(id);
        if (!curso || curso.estado !== 'Pendiente') return error('Curso no encontrado.');
        await repositorio.actualizarEstadoCurso(id, aprobar ? 'Aprobado' : 'Rechazado');
        await repositorio.insertarActividad(`Curso ${aprobar ? 'aprobado' : 'rechazado'}: ${curso.titulo}`);
        return exito(
            `"${curso.titulo}" fue ${aprobar ? 'aprobado' : 'rechazado'}.`,
            await repositorio.consultarCursosPorEstado('Pendiente')
        );
    });
}

export const aprobarCurso = id => resolverCursoPendiente(id, true);
export const rechazarCurso = id => resolverCursoPendiente(id, false);

export async function obtenerReportes() {
    return repositorio.consultarReportesAbiertos();
}

async function cerrarReporte(id, estado, accion) {
    return protegido(async () => {
        const reporte = await repositorio.consultarReportePorId(id);
        if (!reporte || reporte.estado !== 'Abierto') return error('Reporte no encontrado.');
        await repositorio.actualizarEstadoReporte(id, estado);
        await repositorio.insertarActividad(`Reporte ${accion}: #${reporte.id} de ${reporte.usuario}`);
        return exito(`Reporte de ${reporte.usuario} ${accion}.`, await repositorio.consultarReportesAbiertos());
    });
}

export const resolverReporte = id => cerrarReporte(id, 'Resuelto', 'resuelto');
export const descartarReporte = id => cerrarReporte(id, 'Descartado', 'descartado');

export async function obtenerResumenAdmin() {
    const [usuarios, cursosActivos, saldo, intercambios, actividad] = await Promise.all([
        repositorio.consultarUsuarios(),
        repositorio.contarCursosPorEstado('Aprobado'),
        repositorio.consultarSaldo(),
        repositorio.contarBiblioteca(),
        repositorio.consultarActividadReciente(5)
    ]);
    return {
        metricas: [
            { id: '1', titulo: 'Usuarios Totales', valor: String(usuarios.length) },
            { id: '2', titulo: 'Cursos Activos', valor: String(cursosActivos) },
            { id: '3', titulo: 'Créditos Circulando', valor: String(saldo) },
            { id: '4', titulo: 'Intercambios', valor: String(intercambios) }
        ],
        actividad: actividad.map(fila => fila.texto)
    };
}

export async function obtenerLecciones() {
    return repositorio.consultarLecciones();
}

export function calcularProgreso(lecciones) {
    const completadas = lecciones.filter(l => l.estado === 'Completada').length;
    const total = lecciones.length;
    const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);
    const actual = lecciones.find(l => l.estado === 'En curso') ?? lecciones[lecciones.length - 1];
    return { completadas, total, porcentaje, actual };
}

export async function completarLeccionActual() {
    return protegido(async () => {
        const lecciones = await repositorio.consultarLecciones();
        const indice = lecciones.findIndex(l => l.estado === 'En curso');
        if (indice === -1) return error('Ya completaste todas las lecciones.');
        await repositorio.actualizarEstadoLeccion(lecciones[indice].id, 'Completada');
        if (lecciones[indice + 1]) {
            await repositorio.actualizarEstadoLeccion(lecciones[indice + 1].id, 'En curso');
        }
        return exito(`Lección "${lecciones[indice].titulo}" completada.`, await repositorio.consultarLecciones());
    });
}

export async function reiniciarCurso() {
    return protegido(async () => {
        await repositorio.reiniciarLecciones();
        return exito('Progreso reiniciado.', await repositorio.consultarLecciones());
    });
}

export function calcularSaldo(movimientos) {
    return movimientos.reduce(
        (total, m) => total + (m.tipo === 'ganado' ? m.cantidad : -m.cantidad),
        0
    );
}

export async function obtenerBilletera() {
    const movimientos = await repositorio.consultarMovimientos();
    return {
        saldo: calcularSaldo(movimientos),
        secciones: [
            { title: 'Créditos ganados', data: movimientos.filter(m => m.tipo === 'ganado') },
            { title: 'Créditos gastados', data: movimientos.filter(m => m.tipo === 'gastado') }
        ].filter(s => s.data.length > 0)
    };
}

export async function obtenerFiltros() {
    return (await repositorio.consultarAjuste('filtros')) ?? FILTROS_INICIALES;
}

export async function buscarCursos(texto, categoria) {
    const filtros = {
        texto: texto ?? '',
        categoria: CATEGORIAS.includes(categoria) ? categoria : 'Todos'
    };
    await repositorio.guardarAjuste('filtros', filtros);
    return repositorio.buscarEnCatalogo(filtros.texto.trim(), filtros.categoria);
}

export async function limpiarFiltros() {
    await repositorio.eliminarAjuste('filtros');
    return FILTROS_INICIALES;
}

export function textoCalificacion(estrellas) {
    return CALIFICACION_TEXTO[estrellas] ?? '';
}

export async function obtenerCalificacion() {
    return (await repositorio.consultarUltimaCalificacion()) ?? { estrellas: 4, comentario: '' };
}

export async function guardarCalificacion(estrellas, comentario) {
    if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) {
        return error('Selecciona entre 1 y 5 estrellas.');
    }
    if (!comentario || comentario.trim().length < 10) {
        return error('El comentario debe tener al menos 10 caracteres.');
    }
    return protegido(async () => {
        const calificacion = { estrellas, comentario: comentario.trim(), fecha: fechaHoy() };
        await repositorio.insertarCalificacion(calificacion.estrellas, calificacion.comentario, calificacion.fecha);
        await repositorio.insertarActividad(`Nueva calificación de ${estrellas} estrellas: React desde cero`);
        return exito('¡Gracias! Tu calificación fue guardada.', calificacion);
    });
}

export async function obtenerFavoritos() {
    return repositorio.consultarFavoritos();
}

export async function quitarFavorito(id) {
    return protegido(async () => {
        const favorito = await repositorio.consultarFavoritoPorId(id);
        if (!favorito) return error('El curso ya no está en favoritos.');
        await repositorio.desactivarFavorito(id);
        return exito(`"${favorito.nombre}" se quitó de favoritos.`, await repositorio.consultarFavoritos());
    });
}

export async function restaurarFavoritos() {
    await repositorio.restablecerFavoritos();
    return repositorio.consultarFavoritos();
}

export async function obtenerCuenta() {
    const sesion = await repositorio.consultarSesion();
    if (!sesion) return { nombre: '', correo: '', notificaciones: true, perfilVisible: false };
    const usuario = await repositorio.consultarUsuarioPorId(sesion.id);
    return {
        nombre: usuario.nombre,
        correo: usuario.correo,
        notificaciones: usuario.notificaciones === 1,
        perfilVisible: usuario.perfil_visible === 1
    };
}

export async function guardarCuenta(datos) {
    const { nombre, correo, contrasena, confirmacion, notificaciones, perfilVisible } = datos;
    if (!nombre || nombre.trim().length < 3) return error('El nombre debe tener al menos 3 caracteres.');
    if (!CORREO_VALIDO.test((correo ?? '').trim())) return error('Ingresa un correo electrónico válido.');
    if (contrasena || confirmacion) {
        if ((contrasena ?? '').length < 8) return error('La contraseña debe tener mínimo 8 caracteres.');
        if (contrasena !== confirmacion) return error('Las contraseñas no coinciden.');
    }
    return protegido(async () => {
        const sesion = await repositorio.consultarSesion();
        if (!sesion) return error('Inicia sesión para editar tu cuenta.');
        if (await repositorio.existeCorreo(correo.trim(), sesion.id)) return error('Ese correo ya está registrado.');
        const cuenta = {
            nombre: nombre.trim(),
            correo: correo.trim().toLowerCase(),
            notificaciones: Boolean(notificaciones),
            perfilVisible: Boolean(perfilVisible)
        };
        await repositorio.actualizarPreferencias(sesion.id, cuenta);
        if (contrasena) await repositorio.actualizarContrasena(sesion.id, contrasena);
        return exito(contrasena ? 'Datos y contraseña actualizados.' : 'Cambios guardados.', cuenta);
    });
}

export async function obtenerResumenIntercambio() {
    const [saldo, adquirido] = await Promise.all([
        repositorio.consultarSaldo(),
        repositorio.existeEnBiblioteca(CURSO_INTERCAMBIO.id)
    ]);
    return {
        curso: CURSO_INTERCAMBIO,
        saldo,
        restante: saldo - CURSO_INTERCAMBIO.costo,
        adquirido
    };
}

export async function confirmarIntercambio() {
    return protegido(async () => {
        const resumen = await obtenerResumenIntercambio();
        if (resumen.adquirido) return error('Este curso ya está en tu biblioteca.');
        if (resumen.saldo < CURSO_INTERCAMBIO.costo) return error('No tienes créditos suficientes para este intercambio.');
        await repositorio.registrarIntercambio(CURSO_INTERCAMBIO, fechaHoy());
        return exito('Intercambio realizado. El curso se agregó a tu biblioteca.', await obtenerResumenIntercambio());
    });
}

export async function obtenerBorradorCurso() {
    return (await repositorio.consultarAjuste('borradorCurso')) ?? BORRADOR_INICIAL;
}

export async function guardarBorradorCurso(curso) {
    await repositorio.guardarAjuste('borradorCurso', curso);
}

export async function crearCurso(curso) {
    const { titulo, categoria, descripcion, precio } = curso;
    if (!titulo || titulo.trim().length < 5) return error('El título debe tener al menos 5 caracteres.');
    if (!categoria || categoria.trim().length < 3) return error('Ingresa una categoría válida.');
    if (!descripcion || descripcion.trim().length < 20) return error('La descripción debe tener al menos 20 caracteres.');
    if (!esEnteroNoNegativo(precio) || Number(precio) < 1 || Number(precio) > 500) {
        return error('El precio debe ser un número entre 1 y 500 créditos.');
    }
    return protegido(async () => {
        const sesion = await repositorio.consultarSesion();
        const nuevo = {
            titulo: titulo.trim(),
            autor: sesion?.nombre ?? 'Usuario',
            categoria: categoria.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio)
        };
        const id = await repositorio.insertarCurso(nuevo);
        await repositorio.eliminarAjuste('borradorCurso');
        await repositorio.insertarActividad(`Curso enviado a revisión: ${nuevo.titulo}`);
        return exito('Curso enviado a moderación.', { id, ...nuevo });
    });
}

export async function registrarCuenta(datos) {
    const { tipoCuenta, codigo, correo, nombre, contrasena, confirmacion, aceptaTerminos } = datos;
    if (tipoCuenta === 'Administrador' && (codigo ?? '').trim() !== CODIGO_ADMIN) {
        return error('El código de administrador no es válido.');
    }
    if (!CORREO_VALIDO.test((correo ?? '').trim())) return error('Ingresa un correo electrónico válido.');
    if (!nombre || nombre.trim().length < 3) return error('El nombre debe tener al menos 3 caracteres.');
    if (!contrasena || contrasena.length < 8 || !/[a-zA-Z]/.test(contrasena) || !/\d/.test(contrasena)) {
        return error('La contraseña debe tener al menos 8 caracteres, letras y números.');
    }
    if (contrasena !== confirmacion) return error('Las contraseñas no coinciden.');
    if (!aceptaTerminos) return error('Debes aceptar los términos de uso.');

    return protegido(async () => {
        const correoLimpio = correo.trim().toLowerCase();
        if (await repositorio.existeCorreo(correoLimpio)) return error('Ya existe una cuenta con ese correo.');
        await repositorio.insertarUsuario({
            nombre: nombre.trim(),
            correo: correoLimpio,
            contrasena,
            rol: tipoCuenta === 'Administrador' ? 'Administrador' : 'Usuario'
        });
        await repositorio.insertarActividad(`Nuevo usuario registrado: ${nombre.trim()}`);
        return exito('Cuenta creada. Ya puedes iniciar sesión.', { correo: correoLimpio });
    });
}

export async function iniciarSesion(correo, contrasena) {
    if (!CORREO_VALIDO.test((correo ?? '').trim())) return error('Ingresa un correo electrónico válido.');
    if (!contrasena) return error('Ingresa tu contraseña.');

    return protegido(async () => {
        const usuario = await repositorio.consultarUsuarioPorCorreo(correo.trim());
        if (!usuario || !usuario.contrasena || usuario.contrasena !== contrasena) {
            return error('Correo o contraseña incorrectos.');
        }
        if (usuario.estado === 'Suspendido') return error('Tu cuenta está suspendida.');
        if (usuario.rol !== 'Administrador') return error('Por ahora solo las cuentas de administrador pueden ingresar.');

        await repositorio.guardarSesion(usuario.id);
        const sesion = { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol };
        return exito(`Bienvenido, ${sesion.nombre}.`, sesion);
    });
}

export async function obtenerSesion() {
    try {
        return await repositorio.consultarSesion();
    } catch (e) {
        return null;
    }
}

export async function cerrarSesion() {
    return protegido(async () => {
        await repositorio.eliminarSesion();
        return exito('Sesión cerrada.');
    });
}
