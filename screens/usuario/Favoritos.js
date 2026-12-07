import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function Favoritos() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;

            const registros = await repositorio.consultar('SELECT v.* FROM favoritos f JOIN servicios v ON v.id=f.servicio_id WHERE f.usuario_id=?', [usuarioId]);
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
        {texto(v.titulo)}
        {boton('Abrir', () => router.push({ pathname: "/FichaCurso", params: { id: String(v.id) } }))}
        {boton('Quitar', () => realizar(() => repositorio.ejecutar('DELETE FROM favoritos WHERE usuario_id=? AND servicio_id=?', [usuario.id, v.id])))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Favoritos</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
