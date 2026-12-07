import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, texto } from '../elementos';
export default function ConfiguracionCuenta() {
    const router = useRouter();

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

            setFormulario({
                nombre: usuarioSesion.nombre,
                correo: usuarioSesion.correo,
                descripcion: usuarioSesion.descripcion
            });
            setUsuario(usuarioSesion);
            setMensaje('');
        }
        catch (e) {
            setUsuario(null);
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
        {entrada('nombre', 'Nombre')}
        {entrada('correo', 'Correo')}
        {entrada('descripcion', 'Sobre mí')}
        {entrada('clave', 'Nueva contraseña', true)}
        {entrada('confirmacion', 'Confirmar contraseña', true)}
        {boton('Guardar', () => realizar(async () => {
            if (valorCampo('nombre').trim().length < 3 || !/^\S+@\S+\.\S+$/.test(valorCampo('correo')))
                throw Error('Datos inválidos');
            if (valorCampo('clave') || valorCampo('confirmacion')) {
                if (valorCampo('clave').length < 8 || !/[a-z]/i.test(valorCampo('clave')) || !/\d/.test(valorCampo('clave')))
                    throw Error('Mínimo 8 caracteres, letras y números');
                if (valorCampo('clave') !== valorCampo('confirmacion'))
                    throw Error('Las contraseñas no coinciden');
            }
            await repositorio.ejecutar('UPDATE usuarios SET nombre=?,correo=?,descripcion=? WHERE id=?', [valorCampo('nombre'), valorCampo('correo'), valorCampo('descripcion'), usuario.id]);
            if (valorCampo('clave')) {
                const { hash } = await import('../../database/database');
                await repositorio.ejecutar('UPDATE usuarios SET contrasena=? WHERE id=?', [await hash(valorCampo('clave')), usuario.id]);
            }
        }))}
        {boton('Notificaciones: ' + (usuario.notificaciones ? 'Sí' : 'No'), () => realizar(() => repositorio.ejecutar('UPDATE usuarios SET notificaciones=1-notificaciones WHERE id=?', [usuario.id])))}
        {boton('Perfil visible: ' + (usuario.perfil_visible ? 'Sí' : 'No'), () => realizar(() => repositorio.ejecutar('UPDATE usuarios SET perfil_visible=1-perfil_visible WHERE id=?', [usuario.id])))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Configuracion Cuenta</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
