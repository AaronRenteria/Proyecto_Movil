import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, texto } from '../elementos';
export default function CalificarCurso() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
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

            setUsuario(usuarioSesion);
            setMensaje('');
        }
        catch (e) {
            setUsuario(null);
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
        {entrada('estrellas', 'Estrellas 1 a 5')}
        {entrada('comentario', 'Comentario')}
        {boton('Guardar calificación', () => realizar(() => servicio.calificar(id, Number(valorCampo('estrellas')), valorCampo('comentario'))))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Calificar Curso</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
