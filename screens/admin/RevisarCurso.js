import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function RevisarCurso() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [extra, setExtra] = useState([]);
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();

            await servicio.admin();

            const registros = await repositorio.consultar("SELECT * FROM servicios WHERE id=? AND estado='Pendiente'", [id]);
            const adicionales = await repositorio.consultar('SELECT * FROM lecciones WHERE curso_id=?', [id]);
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
    const contenido = filas.map(v => tarjeta(v.id, <>
        {texto(v.titulo + ' · ' + v.descripcion)}
        {extra.map(l => tarjeta(l.id, <>
            {texto(l.titulo)}
            {texto(l.descripcion)}
        </>))}
        {boton('Aprobar', () => realizar(async () => {
            await servicio.moderar(v.id, true);
            router.back();
        }))}
        {boton('Rechazar', () => realizar(async () => {
            await servicio.moderar(v.id, false);
            router.back();
        }))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Revisar Curso</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
