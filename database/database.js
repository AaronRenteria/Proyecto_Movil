import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
export const NOMBRE_BASE = 'nexo_final.db';
const ESQUEMA = `
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS usuarios(id INTEGER PRIMARY KEY AUTOINCREMENT,nombre TEXT NOT NULL,correo TEXT UNIQUE COLLATE NOCASE NOT NULL,contrasena TEXT NOT NULL,rol TEXT DEFAULT 'Usuario' CHECK(rol IN ('Usuario','Administrador')),estado TEXT DEFAULT 'Activo' CHECK(estado IN ('Activo','Suspendido')),descripcion TEXT DEFAULT '',fecha TEXT DEFAULT CURRENT_TIMESTAMP,notificaciones INTEGER DEFAULT 1,perfil_visible INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS sesion(id INTEGER PRIMARY KEY CHECK(id=1),usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS categorias(id INTEGER PRIMARY KEY,nombre TEXT UNIQUE NOT NULL,activo INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS habilidades(id INTEGER PRIMARY KEY,usuario_id INTEGER NOT NULL REFERENCES usuarios(id),nombre TEXT NOT NULL,UNIQUE(usuario_id,nombre));
CREATE TABLE IF NOT EXISTS intereses(usuario_id INTEGER REFERENCES usuarios(id),categoria_id INTEGER REFERENCES categorias(id),PRIMARY KEY(usuario_id,categoria_id));
CREATE TABLE IF NOT EXISTS servicios(id INTEGER PRIMARY KEY,usuario_id INTEGER NOT NULL REFERENCES usuarios(id),categoria_id INTEGER NOT NULL REFERENCES categorias(id),titulo TEXT NOT NULL,descripcion TEXT NOT NULL,minutos INTEGER NOT NULL CHECK(minutos>0),estado TEXT DEFAULT 'Disponible' CHECK(estado IN ('Disponible','Inactivo','Pendiente','Rechazado')),tipo TEXT DEFAULT 'Servicio' CHECK(tipo IN ('Servicio','Curso')));
CREATE TABLE IF NOT EXISTS cursos(id INTEGER PRIMARY KEY REFERENCES servicios(id),nivel TEXT DEFAULT 'Principiante');
CREATE TABLE IF NOT EXISTS lecciones(id INTEGER PRIMARY KEY,curso_id INTEGER NOT NULL REFERENCES cursos(id),titulo TEXT NOT NULL,descripcion TEXT NOT NULL,video TEXT NOT NULL,minutos INTEGER NOT NULL CHECK(minutos>0));
CREATE TABLE IF NOT EXISTS solicitudes(id INTEGER PRIMARY KEY,servicio_id INTEGER NOT NULL REFERENCES servicios(id),solicitante_id INTEGER NOT NULL REFERENCES usuarios(id),proveedor_id INTEGER NOT NULL REFERENCES usuarios(id),minutos INTEGER NOT NULL CHECK(minutos>0),estado TEXT DEFAULT 'Pendiente' CHECK(estado IN ('Pendiente','Aceptada','Rechazada','Cancelada','Completada')),fecha TEXT DEFAULT CURRENT_TIMESTAMP,CHECK(solicitante_id<>proveedor_id));
CREATE UNIQUE INDEX IF NOT EXISTS solicitud_activa ON solicitudes(servicio_id,solicitante_id) WHERE estado IN ('Pendiente','Aceptada');
CREATE TABLE IF NOT EXISTS intercambios(id INTEGER PRIMARY KEY,solicitud_id INTEGER UNIQUE NOT NULL REFERENCES solicitudes(id),estado TEXT DEFAULT 'En curso' CHECK(estado IN ('En curso','Completado','Cancelado')),fecha TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS movimientos(id INTEGER PRIMARY KEY,usuario_id INTEGER NOT NULL REFERENCES usuarios(id),intercambio_id INTEGER REFERENCES intercambios(id),titulo TEXT NOT NULL,minutos INTEGER NOT NULL CHECK(minutos<>0),fecha TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(usuario_id,intercambio_id));
CREATE TABLE IF NOT EXISTS calificaciones(id INTEGER PRIMARY KEY,intercambio_id INTEGER REFERENCES intercambios(id),usuario_id INTEGER REFERENCES usuarios(id),estrellas INTEGER CHECK(estrellas BETWEEN 1 AND 5),comentario TEXT NOT NULL,UNIQUE(intercambio_id,usuario_id));
CREATE TABLE IF NOT EXISTS favoritos(usuario_id INTEGER REFERENCES usuarios(id),servicio_id INTEGER REFERENCES servicios(id),PRIMARY KEY(usuario_id,servicio_id));
CREATE TABLE IF NOT EXISTS biblioteca(usuario_id INTEGER REFERENCES usuarios(id),curso_id INTEGER REFERENCES cursos(id),PRIMARY KEY(usuario_id,curso_id));
CREATE TABLE IF NOT EXISTS progreso(usuario_id INTEGER REFERENCES usuarios(id),leccion_id INTEGER REFERENCES lecciones(id),PRIMARY KEY(usuario_id,leccion_id));
CREATE TABLE IF NOT EXISTS preguntas(id INTEGER PRIMARY KEY,curso_id INTEGER REFERENCES cursos(id),usuario_id INTEGER REFERENCES usuarios(id),texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS respuestas(id INTEGER PRIMARY KEY,pregunta_id INTEGER REFERENCES preguntas(id),usuario_id INTEGER REFERENCES usuarios(id),texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reportes(id INTEGER PRIMARY KEY,usuario_id INTEGER REFERENCES usuarios(id),intercambio_id INTEGER REFERENCES intercambios(id),motivo TEXT NOT NULL,estado TEXT DEFAULT 'Abierto' CHECK(estado IN ('Abierto','Resuelto','Descartado')));
CREATE TABLE IF NOT EXISTS actividad(id INTEGER PRIMARY KEY,usuario_id INTEGER REFERENCES usuarios(id),texto TEXT NOT NULL,fecha TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reglas(id INTEGER PRIMARY KEY CHECK(id=1),bono INTEGER DEFAULT 120 CHECK(bono>=0),recompensa INTEGER DEFAULT 0 CHECK(recompensa>=0));
CREATE TABLE IF NOT EXISTS ajustes(usuario_id INTEGER REFERENCES usuarios(id),clave TEXT,valor TEXT,PRIMARY KEY(usuario_id,clave));
`;
export async function hash(clave) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, clave);
}
async function abrir() {
  const db = await SQLite.openDatabaseAsync(NOMBRE_BASE);
  await db.execAsync(ESQUEMA);
  await db.execAsync('PRAGMA busy_timeout=5000;');
  await db.withTransactionAsync(async function () {
    if (await db.getFirstAsync('SELECT id FROM reglas WHERE id=1')) return;
    await db.execAsync("INSERT INTO reglas VALUES(1,120,0); INSERT INTO categorias(nombre) VALUES('Programación'),('Diseño'),('Marketing'),('Idiomas');");
    const clave = await hash('Nexo2026');
    for (const cuenta of [['Admin', 'admin@nexo.test', 'Administrador'], ['Ana', 'ana@nexo.test', 'Usuario'], ['Luis', 'luis@nexo.test', 'Usuario']]) {
      const r = await db.runAsync('INSERT INTO usuarios(nombre,correo,rol,contrasena) VALUES(?,?,?,?)', [...cuenta, clave]);
      if (cuenta[2] === 'Usuario') await db.runAsync("INSERT INTO movimientos(usuario_id,titulo,minutos) VALUES(?,'Bono de prueba',120)", [r.lastInsertRowId]);
    }
    await db.runAsync("INSERT INTO servicios(usuario_id,categoria_id,titulo,descripcion,minutos) VALUES(2,1,'Asesoría de JavaScript','Aprende los fundamentos',60)");
  });
  return db;
}
let conexion;
export async function obtenerBaseDatos() {
  if (!conexion) conexion = abrir();
  try {
    return await conexion;
  } catch (e) {
    conexion = null;
    throw e;
  }
}
