import * as r from '../repositories/usuariosRepository';
import { hash } from '../database/database';
export const CATEGORIAS = ['Todos', 'Programación', 'Diseño', 'Marketing', 'Idiomas'];
export const CODIGO_ADMIN = '';
function error(mensaje) {
  return {
    ok: false,
    mensaje
  };
}
function exito(mensaje, datos) {
  return {
    ok: true,
    mensaje,
    datos
  };
}
export async function obtenerSesion() {
  return r.primero("SELECT u.id,u.nombre,u.correo,u.rol,u.estado,u.descripcion,u.fecha,u.notificaciones,u.perfil_visible FROM sesion s JOIN usuarios u ON u.id=s.usuario_id WHERE s.id=1 AND u.estado='Activo'");
}
export async function iniciarSesion(correo, contrasena) {
  try {
    const u = await r.primero('SELECT * FROM usuarios WHERE correo=?', [correo.trim()]);
    if (!u || u.contrasena !== (await hash(contrasena))) return error('Correo o contraseña incorrectos.');
    if (u.estado !== 'Activo') return error('Cuenta suspendida.');
    await r.ejecutar('INSERT OR REPLACE INTO sesion VALUES(1,?)', [u.id]);
    return exito('Bienvenido', await obtenerSesion());
  } catch (e) {
    return error(e.message);
  }
}
export async function registrarCuenta(d) {
  try {
    if (d.tipoCuenta === 'Administrador') return error('Usa la cuenta administrativa de prueba.');
    if (!d.nombre || d.nombre.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(d.correo)) return error('Revisa nombre y correo.');
    if (!d.contrasena || d.contrasena.length < 8 || !/[a-z]/i.test(d.contrasena) || !/\d/.test(d.contrasena) || d.contrasena !== d.confirmacion || !d.aceptaTerminos) return error('Revisa contraseña y términos.');
    const clave = await hash(d.contrasena);
    await r.transaccion(async function (db) {
      const u = await db.runAsync('INSERT INTO usuarios(nombre,correo,contrasena) VALUES(?,?,?)', [d.nombre.trim(), d.correo.trim().toLowerCase(), clave]);
      const regla = await db.getFirstAsync('SELECT bono FROM reglas');
      if (regla.bono > 0) await db.runAsync("INSERT INTO movimientos(usuario_id,titulo,minutos) VALUES(?,'Bono inicial',?)", [u.lastInsertRowId, regla.bono]);
    });
    return exito('Cuenta creada', {
      correo: d.correo
    });
  } catch (e) {
    return error('No se pudo registrar: ' + e.message);
  }
}
export async function cerrarSesion() {
  await r.ejecutar('DELETE FROM sesion');
  return exito('Sesión cerrada');
}
export async function usuario() {
  const u = await obtenerSesion();
  if (!u) throw Error('Inicia sesión');
  return u;
}
export async function admin() {
  const u = await usuario();
  if (u.rol !== 'Administrador') throw Error('Acceso restringido');
  return u;
}
export async function saldo(id, db) {
  const q = db || {
    getFirstAsync: r.primero
  };
  const fila = await q.getFirstAsync('SELECT COALESCE(SUM(minutos),0) total FROM movimientos WHERE usuario_id=?', [id]);
  return fila.total;
}
export async function disponible(id, db) {
  const q = db || {
    getFirstAsync: r.primero
  };
  const f = await q.getFirstAsync("SELECT COALESCE(SUM(minutos),0) total FROM solicitudes WHERE solicitante_id=? AND estado='Aceptada'", [id]);
  return (await saldo(id, db)) - f.total;
}
export async function solicitar(id) {
  const u = await usuario();
  await r.transaccion(async function (db) {
    const s = await db.getFirstAsync("SELECT v.* FROM servicios v JOIN usuarios u ON u.id=v.usuario_id JOIN categorias c ON c.id=v.categoria_id WHERE v.id=? AND v.estado='Disponible' AND u.estado='Activo' AND c.activo=1", [id]);
    if (!s || s.usuario_id === u.id) throw Error('Servicio no disponible o propio');
    if (s.tipo === 'Curso' && await db.getFirstAsync('SELECT curso_id FROM biblioteca WHERE usuario_id=? AND curso_id=?', [u.id, id])) throw Error('Ya tienes este curso');
    if ((await disponible(u.id, db)) < s.minutos) throw Error('Créditos insuficientes');
    await db.runAsync('INSERT INTO solicitudes(servicio_id,solicitante_id,proveedor_id,minutos) VALUES(?,?,?,?)', [s.id, u.id, s.usuario_id, s.minutos]);
    await db.runAsync('INSERT INTO actividad(usuario_id,texto) VALUES(?,?),(?,?)', [u.id, 'Solicitud enviada: '+s.titulo, s.usuario_id, 'Solicitud recibida: '+s.titulo]);
  });
}
export async function resolverSolicitud(id, accion) {
  const u = await usuario();
  await r.transaccion(async function (db) {
    const s = await db.getFirstAsync('SELECT * FROM solicitudes WHERE id=?', [id]);
    if (!s) throw Error('Solicitud inexistente');
    if (!['Aceptar','Rechazar','Cancelar','Completar'].includes(accion)) throw Error('Acción inválida');
    if (accion === 'Aceptar' || accion === 'Rechazar') {
      if (s.proveedor_id !== u.id || s.estado !== 'Pendiente') throw Error('Acción no permitida');
      if (accion === 'Aceptar') {
        const cuenta = await db.getFirstAsync("SELECT id FROM usuarios WHERE id=? AND estado='Activo'", [s.solicitante_id]);
        if (!cuenta) throw Error('El solicitante está suspendido');
        if ((await disponible(s.solicitante_id, db)) < s.minutos) throw Error('Saldo insuficiente');
        await db.runAsync("UPDATE solicitudes SET estado='Aceptada' WHERE id=?", [id]);
        await db.runAsync('INSERT INTO intercambios(solicitud_id) VALUES(?)', [id]);
      } else await db.runAsync("UPDATE solicitudes SET estado='Rechazada' WHERE id=?", [id]);
    } else if (accion === 'Cancelar') {
      if (![s.solicitante_id, s.proveedor_id].includes(u.id) || !['Pendiente', 'Aceptada'].includes(s.estado)) throw Error('No se puede cancelar');
      await db.runAsync("UPDATE solicitudes SET estado='Cancelada' WHERE id=?", [id]);
      await db.runAsync("UPDATE intercambios SET estado='Cancelado' WHERE solicitud_id=?", [id]);
    } else if (accion === 'Completar') {
      if (s.solicitante_id !== u.id || s.estado !== 'Aceptada') throw Error('Solo el solicitante confirma');
      const i = await db.getFirstAsync('SELECT id FROM intercambios WHERE solicitud_id=?', [id]);
      if ((await saldo(u.id, db)) < s.minutos) throw Error('Saldo insuficiente');
      await db.runAsync("INSERT INTO movimientos(usuario_id,intercambio_id,titulo,minutos) VALUES(?,?,'Intercambio',?),(?,?,'Intercambio',?)", [u.id, i.id, -s.minutos, s.proveedor_id, i.id, s.minutos]);
      await db.runAsync("UPDATE solicitudes SET estado='Completada' WHERE id=?", [id]);
      await db.runAsync("UPDATE intercambios SET estado='Completado' WHERE id=?", [i.id]);
      await db.runAsync('INSERT OR IGNORE INTO biblioteca SELECT ?,id FROM cursos WHERE id=?', [u.id, s.servicio_id]);
      await db.runAsync("INSERT INTO actividad(usuario_id,texto) VALUES(?,'Intercambio completado'),(?,'Intercambio completado')", [u.id, s.proveedor_id]);
    }
    await db.runAsync('INSERT INTO actividad(usuario_id,texto) VALUES(?,?),(?,?)', [s.solicitante_id, accion+' solicitud #'+id, s.proveedor_id, accion+' solicitud #'+id]);
  });
}
export async function calificar(id, estrellas, comentario) {
  const u = await usuario();
  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5 || !comentario.trim()) throw Error('Calificación inválida');
  const i = await r.primero("SELECT i.id FROM intercambios i JOIN solicitudes s ON s.id=i.solicitud_id WHERE i.id=? AND i.estado='Completado' AND (s.solicitante_id=? OR s.proveedor_id=?)", [id, u.id, u.id]);
  if (!i) throw Error('Intercambio no completado');
  await r.ejecutar('INSERT INTO calificaciones(intercambio_id,usuario_id,estrellas,comentario) VALUES(?,?,?,?)', [id, u.id, estrellas, comentario]);
}
export async function moderar(id, aprobar) {
  await admin();
  await r.transaccion(async function (db) {
    const curso = await db.getFirstAsync("SELECT * FROM servicios WHERE id=? AND tipo='Curso' AND estado='Pendiente'", [id]);
    if (!curso) throw Error('Curso no pendiente');
    await db.runAsync('UPDATE servicios SET estado=? WHERE id=?', [aprobar ? 'Disponible' : 'Rechazado', id]);
    if (aprobar) {
      const regla = await db.getFirstAsync('SELECT recompensa FROM reglas');
      if (regla.recompensa > 0) await db.runAsync("INSERT INTO movimientos(usuario_id,titulo,minutos) VALUES(?,'Recompensa por curso aprobado',?)", [curso.usuario_id, regla.recompensa]);
    }
    await db.runAsync('INSERT INTO actividad(usuario_id,texto) VALUES(?,?)', [curso.usuario_id, 'Curso ' + (aprobar ? 'aprobado' : 'rechazado') + ': ' + curso.titulo]);
  });
}
