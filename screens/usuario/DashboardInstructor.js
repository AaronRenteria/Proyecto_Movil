import React, { useState, useCallback } from 'react';
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function DashboardInstructor() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;

            const registros = await repositorio.consultar('SELECT * FROM servicios WHERE usuario_id=?', [usuarioId]);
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
    useFocusEffect(useCallback(() => { cargar(); }, []));
    if (!usuario)
        return <SafeAreaView style={estilos.root}>
            {texto(mensaje || 'Cargando…')}
            {boton('Inicio de sesión', () => router.replace('/InicioSesion'))}
        </SafeAreaView>;
    const contenido = <>
        {<>
            {boton('Crear curso', () => router.push("/CrearCurso"))}
            {boton('Publicar servicio', () => router.push("/PublicarServicio"))}
        </>}
        {filas.map(v => tarjeta(v.id, <>
            {texto(v.titulo + ' · ' + v.estado)}
            {v.tipo === 'Curso' && v.estado === 'Inactivo' && boton('Editar lecciones', () => router.push({ pathname: "/CrearCursoDos", params: { id: String(v.id) } }))}
            {v.tipo === 'Curso' && v.estado === 'Disponible' && boton('Preguntas de estudiantes', () => router.push({ pathname: "/PreguntasRespuestas", params: { id: String(v.id) } }))}
        </>))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Dashboard Instructor</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
