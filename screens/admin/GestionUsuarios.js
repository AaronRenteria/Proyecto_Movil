import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function GestionUsuarios() {
    const router = useRouter();

    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();

            await servicio.admin();

            const registros = await repositorio.consultar('SELECT id,nombre,correo,estado,rol FROM usuarios');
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
        {texto(v.nombre + ' · ' + v.correo + ' · ' + v.estado)}
        {v.id !== usuario.id && boton(v.estado === 'Activo' ? 'Suspender' : 'Reactivar', () => realizar(() => repositorio.ejecutar('UPDATE usuarios SET estado=? WHERE id=?', [v.estado === 'Activo' ? 'Suspendido' : 'Activo', v.id])))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Gestion Usuarios</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
