import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as r from '../repositories/usuariosRepository';
import * as s from '../services/usuariosService';
import { Ionicons } from '@expo/vector-icons';
export default function Movil({
  pagina
}) {
  const router = useRouter(),
    params = useLocalSearchParams();
  const id = Number(params.id);
  const [u, U] = useState(null),
    [filas, F] = useState([]),
    [cats, C] = useState([]),
    [datos, D] = useState({}),
    [saldo, S] = useState(0),
    [mensaje, M] = useState(''),
    [extra, E] = useState([]),
    [esInstructor, setEsInstructor] = useState(false);
  const go = (p, i) => router.push(i ? {
    pathname: '/' + p,
    params: {
      id: String(i)
    }
  } : '/' + p);
  const valor = k => datos[k] || '';
  const set = (k, v) => D(old => ({
    ...old,
    [k]: v
  }));
  async function cargar() {
    try {
      const user = await s.usuario();
      U(user);
      const uid = user.id;
      setEsInstructor(false);
      S(await s.disponible(uid));
      C(await r.consultar('SELECT * FROM categorias WHERE activo=1'));
      let rows = [],
        more = [];
      if (['HomeCatalogo', 'BusquedaFiltros'].includes(pagina)) rows = await r.consultar("SELECT v.*,c.nombre categoria,u.nombre autor FROM servicios v JOIN categorias c ON c.id=v.categoria_id JOIN usuarios u ON u.id=v.usuario_id WHERE v.estado='Disponible' AND u.estado='Activo' AND c.activo=1 ORDER BY EXISTS(SELECT 1 FROM intereses i WHERE i.usuario_id=? AND i.categoria_id=c.id) DESC,v.id", [uid]);
      if (['FichaCurso', 'ConfirmacionIntercambio'].includes(pagina)) rows = await r.consultar('SELECT v.*,u.nombre autor FROM servicios v JOIN usuarios u ON u.id=v.usuario_id WHERE v.id=?', [id]);
      if (['MatrizIntercambios', 'IntercambiosDirectos'].includes(pagina)) rows = await r.consultar('SELECT q.*,v.titulo,i.id intercambio FROM solicitudes q JOIN servicios v ON v.id=q.servicio_id LEFT JOIN intercambios i ON i.solicitud_id=q.id WHERE solicitante_id=? OR proveedor_id=? ORDER BY q.id DESC', [uid, uid]);
      if (pagina === 'MiBiblioteca') rows = await r.consultar('SELECT v.*,(SELECT COUNT(*) FROM lecciones l WHERE l.curso_id=v.id) total,(SELECT COUNT(*) FROM progreso p JOIN lecciones l ON l.id=p.leccion_id WHERE l.curso_id=v.id AND p.usuario_id=b.usuario_id) completadas FROM biblioteca b JOIN servicios v ON v.id=b.curso_id WHERE b.usuario_id=?', [uid]);
      if (pagina === 'Favoritos') rows = await r.consultar('SELECT v.* FROM favoritos f JOIN servicios v ON v.id=f.servicio_id WHERE f.usuario_id=?', [uid]);
      if (pagina === 'MisHabilidades' || pagina === 'PerfilUsuario') rows = await r.consultar('SELECT * FROM habilidades WHERE usuario_id=?', [uid]);
      if (pagina === 'PerfilUsuario') more = await r.consultar("SELECT COUNT(*) intercambios,COALESCE(AVG(c.estrellas),0) calificacion FROM intercambios i JOIN solicitudes q ON q.id=i.solicitud_id LEFT JOIN calificaciones c ON c.intercambio_id=i.id AND c.usuario_id<>? WHERE i.estado='Completado' AND (q.solicitante_id=? OR q.proveedor_id=?)", [uid, uid, uid]);
      if (pagina === 'SeleccionIntereses') rows = await r.consultar('SELECT * FROM intereses WHERE usuario_id=?', [uid]);
      if (pagina === 'BilleteraCreditos') {
        rows = await r.consultar('SELECT * FROM movimientos WHERE usuario_id=? ORDER BY id DESC', [uid]);
        more = [{
          total: await s.saldo(uid)
        }];
      }
      if (pagina === 'Historial') rows = await r.consultar('SELECT * FROM actividad WHERE usuario_id=? ORDER BY id DESC', [uid]);
      if (pagina === 'DashboardInstructor') rows = await r.consultar('SELECT * FROM servicios WHERE usuario_id=?', [uid]);
      if (pagina === 'CrearCursoDos') {
        const curso = await r.primero("SELECT id FROM servicios WHERE id=? AND usuario_id=? AND tipo='Curso' AND estado='Inactivo'", [id, uid]);
        if (!curso) throw Error('Curso no editable');
        rows = await r.consultar('SELECT * FROM lecciones WHERE curso_id=?', [id]);
      }
      if (pagina === 'AulaVirtual') {
        const acceso = await r.primero('SELECT curso_id FROM biblioteca WHERE usuario_id=? AND curso_id=?', [uid, id]);
        if (!acceso) throw Error('Curso no adquirido');
        rows = await r.consultar('SELECT l.*,p.leccion_id completada FROM lecciones l LEFT JOIN progreso p ON p.leccion_id=l.id AND p.usuario_id=? WHERE l.curso_id=?', [uid, id]);
      }
      if (pagina === 'PreguntasRespuestas') {
        const acceso = await r.primero('SELECT id FROM servicios WHERE id=? AND usuario_id=? UNION SELECT curso_id FROM biblioteca WHERE curso_id=? AND usuario_id=?', [id, uid, id, uid]);
        if (!acceso) throw Error('Curso no autorizado');
        const instructor = await r.primero('SELECT id FROM servicios WHERE id=? AND usuario_id=?', [id, uid]);
        setEsInstructor(Boolean(instructor));
        rows = await r.consultar('SELECT p.*,u.nombre FROM preguntas p JOIN usuarios u ON u.id=p.usuario_id WHERE curso_id=?', [id]);
        more = await r.consultar('SELECT a.*,u.nombre FROM respuestas a JOIN usuarios u ON u.id=a.usuario_id JOIN preguntas p ON p.id=a.pregunta_id WHERE p.curso_id=?', [id]);
      }
      if (['DashboardAdmin', 'Graficas', 'GestionUsuarios', 'GestionCategorias', 'ModeracionCursos', 'Reportes', 'ConfiguracionTokens', 'RevisarCurso'].includes(pagina)) {
        await s.admin();
        if (pagina === 'GestionUsuarios') rows = await r.consultar('SELECT id,nombre,correo,estado,rol FROM usuarios');
        if (pagina === 'GestionCategorias') rows = await r.consultar('SELECT * FROM categorias');
        if (pagina === 'ModeracionCursos') rows = await r.consultar("SELECT * FROM servicios WHERE estado='Pendiente'");
        if (pagina === 'RevisarCurso') {
          rows = await r.consultar("SELECT * FROM servicios WHERE id=? AND estado='Pendiente'", [id]);
          more = await r.consultar('SELECT * FROM lecciones WHERE curso_id=?', [id]);
        }
        if (pagina === 'Reportes') rows = await r.consultar('SELECT * FROM reportes');
        if (pagina === 'ConfiguracionTokens') rows = await r.consultar('SELECT * FROM reglas');
        if (['DashboardAdmin', 'Graficas'].includes(pagina)) rows = await r.consultar("SELECT 'Usuarios' titulo,COUNT(*) total FROM usuarios UNION ALL SELECT 'Servicios',COUNT(*) FROM servicios UNION ALL SELECT 'Intercambios completados',COUNT(*) FROM intercambios WHERE estado='Completado' UNION ALL SELECT 'Reportes abiertos',COUNT(*) FROM reportes WHERE estado='Abierto'");
      }
      if (pagina === 'ConfiguracionCuenta') D({
        nombre: user.nombre,
        correo: user.correo,
        descripcion: user.descripcion
      });
      F(rows);
      E(more);
      M('');
    } catch (e) {
      F([]);
      E([]);
      M(e.message);
    }
  }
  useFocusEffect(useCallback(() => {
    cargar();
  }, [pagina, id]));
  async function hacer(fn) {
    try {
      await fn();
      await cargar();
      M('Operación realizada');
    } catch (e) {
      M(e.message);
      Alert.alert('Nexo', e.message);
    }
  }
  const iconos = {'Mis habilidades':'construct-outline','Intereses':'sparkles-outline','Billetera':'wallet-outline','Favoritos':'heart-outline','Historial':'time-outline','Mis publicaciones':'book-outline','Configuración':'settings-outline','Cerrar sesión':'log-out-outline','← Regresar':'arrow-back','Enviar pregunta':'send-outline','Responder':'chatbubble-outline'};
  const boton = (t, fn) => <Pressable key={t} style={st.btn} onPress={fn}>{iconos[t] && <Ionicons name={iconos[t]} size={21} color='#fff' />}<Text style={st.bt}>{t}</Text></Pressable>;
  const campo = (k, t, secure = false) => <TextInput key={k} style={st.input} placeholder={t} placeholderTextColor='#94a3b8' value={valor(k)} onChangeText={v => set(k, v)} secureTextEntry={secure} />;
  const tarjeta = (key, children) => <View key={key} style={st.card}>{children}</View>;
  const txt = t => <Text style={st.text}>{t}</Text>;
  const cr = m => String(Number((m / 60).toFixed(2))) + ' cr.';
  const nav = (...items) => items.map(([t, p, i]) => boton(t, () => go(p, i)));
  async function publicar(tipo) {
    const minutos = Number(valor('minutos')),
      categoria = Number(valor('categoria'));
    if (!valor('titulo').trim() || !valor('descripcion').trim() || !Number.isInteger(minutos) || minutos < 1 || !cats.some(c => c.id === categoria)) throw Error('Completa título, descripción, categoría y minutos');
    let nuevo;
    await r.transaccion(async function (db) {
      const res = await db.runAsync('INSERT INTO servicios(usuario_id,categoria_id,titulo,descripcion,minutos,tipo,estado) VALUES(?,?,?,?,?,?,?)', [u.id, categoria, valor('titulo'), valor('descripcion'), minutos, tipo, tipo === 'Curso' ? 'Inactivo' : 'Disponible']);
      nuevo = res.lastInsertRowId;
      if (tipo === 'Curso') await db.runAsync('INSERT INTO cursos(id) VALUES(?)', [nuevo]);
    });
    if (tipo === 'Curso') go('CrearCursoDos', nuevo);
  }
  let contenido = null;
  if (!u) return <SafeAreaView style={st.root}>{txt(mensaje || 'Cargando…')}{boton('Inicio de sesión', () => router.replace('/InicioSesion'))}</SafeAreaView>;
  if (['HomeCatalogo', 'BusquedaFiltros'].includes(pagina)) contenido = <>{txt('Hola, ' + u.nombre + ' · ' + cr(saldo))}{nav(['Publicar servicio', 'PublicarServicio'], ['Crear curso', 'CrearCurso'], ['Mis publicaciones', 'DashboardInstructor'], ['Buscar', 'BusquedaFiltros'])}{cats.map(c => boton((valor('filtro') === c.nombre ? '✓ ' : '') + c.nombre, () => set('filtro', valor('filtro') === c.nombre ? '' : c.nombre)))}{campo('buscar', 'Buscar por título o categoría')}{filas.filter(v => (!valor('filtro') || v.categoria === valor('filtro')) && (v.titulo + ' ' + v.categoria + ' ' + v.autor).toLowerCase().includes(valor('buscar').toLowerCase())).map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + v.categoria)}{txt(v.autor + ' · ' + v.minutos + ' min · ' + cr(v.minutos))}{boton('Ver detalle', () => go('FichaCurso', v.id))}</>))}</>;
  if (['FichaCurso', 'ConfirmacionIntercambio'].includes(pagina)) contenido = filas.map(v => tarjeta(v.id, <>{txt(v.titulo)}{txt(v.descripcion)}{txt(v.autor + ' · ' + cr(v.minutos))}{pagina === 'ConfirmacionIntercambio' && txt('Disponible: ' + cr(saldo) + ' · Después de completar: ' + cr(saldo - v.minutos))}{pagina === 'FichaCurso' ? boton('Solicitar intercambio', () => go('ConfirmacionIntercambio', v.id)) : boton('Confirmar solicitud', () => hacer(() => s.solicitar(v.id)))}{boton('Guardar favorito', () => hacer(() => r.ejecutar('INSERT OR IGNORE INTO favoritos VALUES(?,?)', [u.id, v.id])))}</>));
  if (['MatrizIntercambios', 'IntercambiosDirectos'].includes(pagina)) contenido = filas.map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + v.estado)}{txt(cr(v.minutos) + ' · ' + (v.proveedor_id === u.id ? 'Recibida' : 'Enviada'))}{v.estado === 'Pendiente' && v.proveedor_id === u.id && ['Aceptar', 'Rechazar'].map(a => boton(a, () => hacer(() => s.resolverSolicitud(v.id, a))))}{['Pendiente', 'Aceptada'].includes(v.estado) && boton('Cancelar', () => hacer(() => s.resolverSolicitud(v.id, 'Cancelar')))}{v.estado === 'Aceptada' && v.solicitante_id === u.id && boton('Completar', () => hacer(() => s.resolverSolicitud(v.id, 'Completar')))}{v.estado === 'Completada' && nav(['Calificar', 'CalificarCurso', v.intercambio])}{v.intercambio && nav(['Reportar problema', 'NuevoReporte', v.intercambio])}</>));
  if (pagina === 'PerfilUsuario') contenido = <><View style={st.avatar}><Ionicons name="person-circle-outline" size={84} color="#a5b4fc" />{txt(u.nombre)}{txt(u.correo)}</View>{u.descripcion ? txt(u.descripcion) : null}{txt('Miembro desde: ' + u.fecha.slice(0, 10))}{txt('Intercambios: ' + (extra[0]?.intercambios || 0) + ' · Calificación: ' + Number(extra[0]?.calificacion || 0).toFixed(1))}{txt('Créditos disponibles: ' + cr(saldo))}{txt('Mis habilidades: ' + filas.map(v => v.nombre).join(', '))}{nav(['Mis habilidades', 'MisHabilidades'], ['Intereses', 'SeleccionIntereses'], ['Billetera', 'BilleteraCreditos'], ['Favoritos', 'Favoritos'], ['Historial', 'Historial'], ['Mis publicaciones', 'DashboardInstructor'], ['Configuración', 'ConfiguracionCuenta'])}{boton('Cerrar sesión', async () => {
      await s.cerrarSesion();
      router.replace('/InicioSesion');
    })}</>;
  if (pagina === 'MisHabilidades') contenido = <>{campo('nombre', 'Habilidad')}{boton('Agregar', () => hacer(async () => {
      if (!valor('nombre').trim()) throw Error('Escribe una habilidad');
      await r.ejecutar('INSERT INTO habilidades(usuario_id,nombre) VALUES(?,?)', [u.id, valor('nombre').trim()]);
    }))}{filas.map(v => tarjeta(v.id, <>{txt(v.nombre)}{campo('h' + v.id, 'Nuevo nombre')}{boton('Editar', () => hacer(async () => {
        if (!valor('h' + v.id).trim()) throw Error('Escribe el nombre');
        await r.ejecutar('UPDATE habilidades SET nombre=? WHERE id=? AND usuario_id=?', [valor('h' + v.id).trim(), v.id, u.id]);
      }))}{boton('Eliminar', () => hacer(() => r.ejecutar('DELETE FROM habilidades WHERE id=? AND usuario_id=?', [v.id, u.id])))}</>))}</>;
  if (pagina === 'SeleccionIntereses') contenido = cats.map(c => boton((filas.some(v => v.categoria_id === c.id) ? '✓ ' : '') + c.nombre, () => hacer(() => filas.some(v => v.categoria_id === c.id) ? r.ejecutar('DELETE FROM intereses WHERE usuario_id=? AND categoria_id=?', [u.id, c.id]) : r.ejecutar('INSERT INTO intereses VALUES(?,?)', [u.id, c.id]))));
  if (pagina === 'BilleteraCreditos' || pagina === 'Historial') contenido = <>{txt('Disponible: ' + cr(saldo))}{pagina === 'BilleteraCreditos' && txt('Reservado: ' + cr((extra[0]?.total || 0) - saldo) + ' · Total: ' + cr(extra[0]?.total || 0))}{filas.map(v => tarjeta(v.id, txt((v.titulo || v.texto) + ' · ' + (v.minutos ? cr(v.minutos) + ' · ' : '') + v.fecha)))}</>;
  if (pagina === 'Favoritos' || pagina === 'MiBiblioteca') contenido = filas.map(v => tarjeta(v.id, <>{txt(v.titulo)}{pagina === 'MiBiblioteca' && txt('Progreso: ' + v.completadas + '/' + v.total + ' lecciones')}{nav(['Abrir', pagina === 'Favoritos' ? 'FichaCurso' : 'AulaVirtual', v.id])}{pagina === 'Favoritos' && boton('Quitar', () => hacer(() => r.ejecutar('DELETE FROM favoritos WHERE usuario_id=? AND servicio_id=?', [u.id, v.id])))}</>));
  if (pagina === 'ConfiguracionCuenta') contenido = <>{campo('nombre', 'Nombre')}{campo('correo', 'Correo')}{campo('descripcion', 'Sobre mí')}{campo('clave', 'Nueva contraseña', true)}{campo('confirmacion', 'Confirmar contraseña', true)}{boton('Guardar', () => hacer(async () => {
      if (valor('nombre').trim().length < 3 || !/^\S+@\S+\.\S+$/.test(valor('correo'))) throw Error('Datos inválidos');
      if (valor('clave') || valor('confirmacion')) {
        if (valor('clave').length < 8 || !/[a-z]/i.test(valor('clave')) || !/\d/.test(valor('clave'))) throw Error('Mínimo 8 caracteres, letras y números');
        if (valor('clave') !== valor('confirmacion')) throw Error('Las contraseñas no coinciden');
      }
      await r.ejecutar('UPDATE usuarios SET nombre=?,correo=?,descripcion=? WHERE id=?', [valor('nombre'), valor('correo'), valor('descripcion'), u.id]);
      if (valor('clave')) {
        const {
          hash
        } = await import('../database/database');
        await r.ejecutar('UPDATE usuarios SET contrasena=? WHERE id=?', [await hash(valor('clave')), u.id]);
      }
    }))}{boton('Notificaciones: ' + (u.notificaciones ? 'Sí' : 'No'), () => hacer(() => r.ejecutar('UPDATE usuarios SET notificaciones=1-notificaciones WHERE id=?', [u.id])))}{boton('Perfil visible: ' + (u.perfil_visible ? 'Sí' : 'No'), () => hacer(() => r.ejecutar('UPDATE usuarios SET perfil_visible=1-perfil_visible WHERE id=?', [u.id])))}</>;
  if (pagina === 'PublicarServicio' || pagina === 'CrearCurso') contenido = <>{campo('titulo', 'Título')}{campo('descripcion', 'Descripción')}{campo('minutos', 'Duración en minutos')}{cats.map(c => boton((valor('categoria') === String(c.id) ? '✓ ' : '') + c.nombre, () => set('categoria', String(c.id))))}{boton('Guardar', () => hacer(() => publicar(pagina === 'CrearCurso' ? 'Curso' : 'Servicio')))}</>;
  if (pagina === 'DashboardInstructor') contenido = <>{nav(['Crear curso', 'CrearCurso'], ['Publicar servicio', 'PublicarServicio'])}{filas.map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + v.estado)}{v.tipo === 'Curso' && v.estado === 'Inactivo' && nav(['Editar lecciones', 'CrearCursoDos', v.id])}{v.tipo === 'Curso' && v.estado === 'Disponible' && nav(['Preguntas de estudiantes', 'PreguntasRespuestas', v.id])}</>))}</>;
  if (pagina === 'CrearCursoDos') contenido = <>{campo('titulo', 'Título lección')}{campo('descripcion', 'Descripción')}{campo('minutos', 'Minutos')}{boton('Agregar lección', () => hacer(async () => {
      if (!valor('titulo') || !valor('descripcion') || !Number.isInteger(Number(valor('minutos'))) || Number(valor('minutos')) < 1) throw Error('Completa los datos');
      const curso = await r.primero("SELECT id FROM servicios WHERE id=? AND usuario_id=? AND estado='Inactivo'", [id, u.id]);
      if (!curso) throw Error('No autorizado');
      await r.ejecutar('INSERT INTO lecciones(curso_id,titulo,descripcion,video,minutos) VALUES(?,?,?,?,?)', [id, valor('titulo'), valor('descripcion'), '', Number(valor('minutos'))]);
      D({});
    }))}{filas.map(v => tarjeta(v.id, txt(v.titulo)))}{boton('Enviar a revisión', () => hacer(async () => {
      if (!filas.length) throw Error('Agrega lecciones');
      await r.ejecutar("UPDATE servicios SET estado='Pendiente',minutos=(SELECT SUM(minutos) FROM lecciones WHERE curso_id=?) WHERE id=? AND usuario_id=? AND estado='Inactivo'", [id, id, u.id]);
      go('DashboardInstructor');
    }))}</>;
  if (pagina === 'AulaVirtual') contenido = <>{filas.map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + (v.completada ? 'Completada' : 'Pendiente'))}{txt(v.descripcion)}{boton('Marcar completada', () => hacer(() => r.ejecutar('INSERT OR IGNORE INTO progreso VALUES(?,?)', [u.id, v.id])))}</>))}{nav(['Preguntas', 'PreguntasRespuestas', id])}</>;
  if (pagina === 'PreguntasRespuestas') contenido = <>
    {txt(esInstructor ? 'Preguntas de tus estudiantes' : 'Pregunta al instructor')}
    {!esInstructor && <>{campo('pregunta', 'Escribe tu pregunta')}{boton('Enviar pregunta', () => hacer(async () => {
      if (!valor('pregunta').trim()) throw Error('Escribe una pregunta');
      if (!(await r.primero('SELECT curso_id FROM biblioteca WHERE usuario_id=? AND curso_id=?', [u.id, id]))) throw Error('Solo estudiantes inscritos pueden preguntar');
      await r.ejecutar('INSERT INTO preguntas(curso_id,usuario_id,texto) VALUES(?,?,?)', [id, u.id, valor('pregunta').trim()]);
      set('pregunta', '');
    }))}</>}
    {filas.map(v => tarjeta(v.id, <>
      <Ionicons name="chatbubble-ellipses-outline" size={24} color="#a5b4fc" />
      {txt(v.nombre + ': ' + v.texto)}
      {extra.filter(a => a.pregunta_id === v.id).map(a => <Text key={a.id} style={st.text}>{a.nombre}: {a.texto}</Text>)}
      {!extra.some(a => a.pregunta_id === v.id) && txt('Pendiente de respuesta')}
      {esInstructor && <>{campo('r' + v.id, 'Escribe tu respuesta')}{boton('Responder', () => hacer(async () => {
        if (!valor('r' + v.id).trim()) throw Error('Escribe una respuesta');
        if (!(await r.primero('SELECT id FROM servicios WHERE usuario_id=? AND id=?', [u.id, id]))) throw Error('Solo el instructor puede responder');
        await r.ejecutar('INSERT INTO respuestas(pregunta_id,usuario_id,texto) VALUES(?,?,?)', [v.id, u.id, valor('r' + v.id).trim()]);
        set('r' + v.id, '');
      }))}</>}
    </>))}
    {!filas.length && txt('Todavía no hay preguntas.')}
  </>;
  if (pagina === 'CalificarCurso') contenido = <>{campo('estrellas', 'Estrellas 1 a 5')}{campo('comentario', 'Comentario')}{boton('Guardar calificación', () => hacer(() => s.calificar(id, Number(valor('estrellas')), valor('comentario'))))}</>;
  if (pagina === 'NuevoReporte') contenido = <>{campo('motivo', 'Describe el problema')}{boton('Enviar reporte', () => hacer(async () => {
      if (!valor('motivo').trim()) throw Error('Escribe el motivo');
      if (!(await r.primero('SELECT i.id FROM intercambios i JOIN solicitudes q ON q.id=i.solicitud_id WHERE i.id=? AND (q.solicitante_id=? OR q.proveedor_id=?)', [id, u.id, u.id]))) throw Error('Intercambio no autorizado');
      await r.ejecutar('INSERT INTO reportes(usuario_id,intercambio_id,motivo) VALUES(?,?,?)', [u.id, id, valor('motivo')]);
    }))}</>;
  if (['DashboardAdmin', 'Graficas'].includes(pagina) && u.rol === 'Administrador') contenido = <>{filas.map(v => tarjeta(v.titulo, <>{txt(v.titulo + ': ' + v.total)}<View style={{
        height: 12,
        width: v.total / Math.max(1, ...filas.map(x => x.total)) * 100 + '%',
        backgroundColor: '#818cf8',
        borderRadius: 6
      }} /></>))}{nav(['Usuarios', 'GestionUsuarios'], ['Categorías', 'GestionCategorias'], ['Moderación', 'ModeracionCursos'], ['Reportes', 'Reportes'], ['Gráficas', 'Graficas'], ['Reglas', 'ConfiguracionTokens'])}{boton('Cerrar sesión', async () => {
      await s.cerrarSesion();
      router.replace('/InicioSesion');
    })}</>;
  if (pagina === 'GestionUsuarios' && u.rol === 'Administrador') contenido = filas.map(v => tarjeta(v.id, <>{txt(v.nombre + ' · ' + v.correo + ' · ' + v.estado)}{v.id !== u.id && boton(v.estado === 'Activo' ? 'Suspender' : 'Reactivar', () => hacer(() => r.ejecutar('UPDATE usuarios SET estado=? WHERE id=?', [v.estado === 'Activo' ? 'Suspendido' : 'Activo', v.id])))}</>));
  if (pagina === 'GestionCategorias' && u.rol === 'Administrador') contenido = <>{campo('nombre', 'Nueva categoría')}{boton('Agregar', () => hacer(async () => {
      if (!valor('nombre').trim()) throw Error('Escribe un nombre');
      await r.ejecutar('INSERT INTO categorias(nombre) VALUES(?)', [valor('nombre').trim()]);
    }))}{filas.map(v => tarjeta(v.id, <>{txt(v.nombre)}{boton(v.activo ? 'Desactivar' : 'Activar', () => hacer(() => r.ejecutar('UPDATE categorias SET activo=1-activo WHERE id=?', [v.id])))}</>))}</>;
  if (pagina === 'ModeracionCursos' && u.rol === 'Administrador') contenido = filas.map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + v.descripcion)}{nav(['Revisar contenido', 'RevisarCurso', v.id])}</>));
  if (pagina === 'RevisarCurso' && u.rol === 'Administrador') contenido = filas.map(v => tarjeta(v.id, <>{txt(v.titulo + ' · ' + v.descripcion)}{extra.map(l => tarjeta(l.id, <>{txt(l.titulo)}{txt(l.descripcion)}</>))}{boton('Aprobar', () => hacer(async () => {
      await s.moderar(v.id, true);
      router.back();
    }))}{boton('Rechazar', () => hacer(async () => {
      await s.moderar(v.id, false);
      router.back();
    }))}</>));
  if (pagina === 'Reportes' && u.rol === 'Administrador') contenido = filas.map(v => tarjeta(v.id, <>{txt(v.motivo + ' · ' + v.estado)}{v.estado === 'Abierto' && ['Resuelto', 'Descartado'].map(a => boton(a, () => hacer(() => r.ejecutar('UPDATE reportes SET estado=? WHERE id=?', [a, v.id]))))}</>));
  if (pagina === 'ConfiguracionTokens' && u.rol === 'Administrador') contenido = <>{txt('1 hora = 1 crédito. Bono actual: ' + (filas[0]?.bono || 0) + ' minutos')}{campo('bono', 'Bono inicial en minutos')}{txt('Recompensa actual: ' + (filas[0]?.recompensa || 0) + ' minutos')}{campo('recompensa', 'Recompensa al aprobar un curso (minutos)')}{boton('Guardar', () => hacer(async () => {
      const n = Number(valor('bono') || filas[0].bono),
        recompensa = Number(valor('recompensa') || filas[0].recompensa);
      if (!Number.isInteger(n) || n < 0 || !Number.isInteger(recompensa) || recompensa < 0) throw Error('Valor inválido');
      await r.ejecutar('UPDATE reglas SET bono=?,recompensa=? WHERE id=1', [n, recompensa]);
    }))}</>;
  return <SafeAreaView style={st.root}><ScrollView contentContainerStyle={{
      padding: 18,
      gap: 12
    }}>{txt('nexo')}{!['HomeCatalogo', 'MatrizIntercambios', 'MiBiblioteca', 'PerfilUsuario', 'DashboardAdmin'].includes(pagina) && boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}<Text style={st.title}>{pagina.replace(/([a-z])([A-Z])/g, '$1 $2')}</Text>{mensaje ? txt(mensaje) : null}{contenido}{Array.isArray(contenido) && !contenido.length ? txt('No hay registros todavía.') : null}</ScrollView></SafeAreaView>;
}
const st = StyleSheet.create({
  avatar: { alignItems: 'center', padding: 16, backgroundColor: '#1e293b', borderRadius: 12 },
  root: {
    flex: 1,
    backgroundColor: '#0f172a'
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#fff'
  },
  text: {
    color: '#e2e8f0',
    fontSize: 16,
    marginVertical: 4
  },
  card: {
    padding: 14,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    gap: 6
  },
  input: {
    backgroundColor: '#263449',
    color: '#fff',
    padding: 13,
    borderRadius: 8,
    marginVertical: 5
  },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
    backgroundColor: '#5145d9',
    padding: 12,
    borderRadius: 8,
    marginVertical: 4
  },
  bt: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600'
  }
});
