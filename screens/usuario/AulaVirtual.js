import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function AulaVirtual() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;

            const acceso = await repositorio.primero('SELECT curso_id FROM biblioteca WHERE usuario_id=? AND curso_id=?', [usuarioId, id]);
            if (!acceso)
                throw Error('Curso no adquirido');
            const registros = await repositorio.consultar('SELECT l.*,p.leccion_id completada FROM lecciones l LEFT JOIN progreso p ON p.leccion_id=l.id AND p.usuario_id=? WHERE l.curso_id=?', [usuarioId, id]);
            setFilas(registros);
            setUsuario(usuarioSesion);
            setMensaje('');
        }
        catch (e) {
            setUsuario(null);
            setFilas([]);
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
        {filas.map(v => tarjeta(v.id, <>
            {texto(v.titulo + ' · ' + (v.completada ? 'Completada' : 'Pendiente'))}
            {texto(v.descripcion)}
            {boton('Marcar completada', () => realizar(() => repositorio.ejecutar('INSERT OR IGNORE INTO progreso VALUES(?,?)', [usuario.id, v.id])))}
        </>))}
        {boton('Preguntas', () => router.push({ pathname: "/PreguntasRespuestas", params: { id: String(id) } }))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Aula Virtual</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
