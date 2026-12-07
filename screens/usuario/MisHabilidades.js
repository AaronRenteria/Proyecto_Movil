import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function MisHabilidades() {
    const router = useRouter();

    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [formulario, setFormulario] = useState({});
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

            const registros = await repositorio.consultar('SELECT * FROM habilidades WHERE usuario_id=?', [usuarioId]);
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
    const contenido = <>
        {entrada('nombre', 'Habilidad')}
        {boton('Agregar', () => realizar(async () => {
            if (!valorCampo('nombre').trim())
                throw Error('Escribe una habilidad');
            await repositorio.ejecutar('INSERT INTO habilidades(usuario_id,nombre) VALUES(?,?)', [usuario.id, valorCampo('nombre').trim()]);
        }))}
        {filas.map(v => tarjeta(v.id, <>
                {texto(v.nombre)}
                {entrada('h' + v.id, 'Nuevo nombre')}
                {boton('Editar', () => realizar(async () => {
                if (!valorCampo('h' + v.id).trim())
                    throw Error('Escribe el nombre');
                await repositorio.ejecutar('UPDATE habilidades SET nombre=? WHERE id=? AND usuario_id=?', [valorCampo('h' + v.id).trim(), v.id, usuario.id]);
            }))}
                {boton('Eliminar', () => realizar(() => repositorio.ejecutar('DELETE FROM habilidades WHERE id=? AND usuario_id=?', [v.id, usuario.id])))}
            </>))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Mis Habilidades</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
