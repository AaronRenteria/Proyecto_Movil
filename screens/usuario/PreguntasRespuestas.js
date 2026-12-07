import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';
import { Ionicons } from '@expo/vector-icons';
import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function PreguntasRespuestas() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [formulario, setFormulario] = useState({});
    const [extra, setExtra] = useState([]);
    const [esInstructor, setEsInstructor] = useState(false);
    function valorCampo(clave) {
        return formulario[clave] || '';
    }
    function cambiarCampo(clave, nuevoValor) {
        setFormulario(function (anteriores) {
            return { ...anteriores, [clave]: nuevoValor };
        });
    }
    function entrada(clave, titulo, ocultar = false) {
        return <TextInput key={clave} style={estilos.input} placeholder={titulo} placeholderTextColor="#94a3b8" value={valorCampo(clave)} onChangeText={texto => cambiarCampo(clave, texto)} secureTextEntry={ocultar}/>;
    }
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;
            setEsInstructor(false);

            const acceso = await repositorio.primero('SELECT id FROM servicios WHERE id=? AND usuario_id=? UNION SELECT curso_id FROM biblioteca WHERE curso_id=? AND usuario_id=?', [id, usuarioId, id, usuarioId]);
            if (!acceso)
                throw Error('Curso no autorizado');
            const instructor = await repositorio.primero('SELECT id FROM servicios WHERE id=? AND usuario_id=?', [id, usuarioId]);
            setEsInstructor(Boolean(instructor));
            const registros = await repositorio.consultar('SELECT p.*,u.nombre FROM preguntas p JOIN usuarios u ON u.id=p.usuario_id WHERE curso_id=?', [id]);
            const adicionales = await repositorio.consultar('SELECT a.*,u.nombre FROM respuestas a JOIN usuarios u ON u.id=a.usuario_id JOIN preguntas p ON p.id=a.pregunta_id WHERE p.curso_id=?', [id]);
            setFilas(registros);
            setExtra(adicionales);
            setUsuario(usuarioSesion);
            setMensaje('');
        }
        catch (e) {
            setUsuario(null);
            setFilas([]);
            setExtra([]);
            setMensaje(e.message);
        }
    }
    useFocusEffect(useCallback(() => { cargar(); }, [id]));
    async function realizar(fn) {
        try {
            await fn();
            await cargar();
            setMensaje('Operación realizada');
        }
        catch (e) {
            setMensaje(e.message);
            Alert.alert('Nexo', e.message);
        }
    }
    if (!usuario)
        return <SafeAreaView style={estilos.root}>
            {texto(mensaje || 'Cargando…')}
            {boton('Inicio de sesión', () => router.replace('/InicioSesion'))}
        </SafeAreaView>;
    const contenido = <>
    {texto(esInstructor ? 'Preguntas de tus estudiantes' : 'Pregunta al instructor')}
    {!esInstructor && <>
            {entrada('pregunta', 'Escribe tu pregunta')}
            {boton('Enviar pregunta', () => realizar(async () => {
                if (!valorCampo('pregunta').trim())
                    throw Error('Escribe una pregunta');
                if (!(await repositorio.primero('SELECT curso_id FROM biblioteca WHERE usuario_id=? AND curso_id=?', [usuario.id, id])))
                    throw Error('Solo estudiantes inscritos pueden preguntar');
                await repositorio.ejecutar('INSERT INTO preguntas(curso_id,usuario_id,texto) VALUES(?,?,?)', [id, usuario.id, valorCampo('pregunta').trim()]);
                cambiarCampo('pregunta', '');
            }))}
        </>}
    {filas.map(v => tarjeta(v.id, <>
      <Ionicons name="chatbubble-ellipses-outline" size={24} color="#a5b4fc"/>
      {texto(v.nombre + ': ' + v.texto)}
      {extra.filter(a => a.pregunta_id === v.id).map(a => <Text key={a.id} style={estilos.text}>{a.nombre}: {a.texto}</Text>)}
      {!extra.some(a => a.pregunta_id === v.id) && texto('Pendiente de respuesta')}
      {esInstructor && <>
                  {entrada('r' + v.id, 'Escribe tu respuesta')}
                  {boton('Responder', () => realizar(async () => {
                    if (!valorCampo('r' + v.id).trim())
                        throw Error('Escribe una respuesta');
                    if (!(await repositorio.primero('SELECT id FROM servicios WHERE usuario_id=? AND id=?', [usuario.id, id])))
                        throw Error('Solo el instructor puede responder');
                    await repositorio.ejecutar('INSERT INTO respuestas(pregunta_id,usuario_id,texto) VALUES(?,?,?)', [v.id, usuario.id, valorCampo('r' + v.id).trim()]);
                    cambiarCampo('r' + v.id, '');
                }))}
              </>}
    </>))}
    {!filas.length && texto('Todavía no hay preguntas.')}
  </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Preguntas Respuestas</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
