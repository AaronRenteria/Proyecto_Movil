import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, texto } from '../elementos';
export default function PublicarServicio() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [categorias, setCategorias] = useState([]);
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

            setCategorias(await repositorio.consultar('SELECT * FROM categorias WHERE activo=1'));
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
    async function publicar(tipo) {
        const minutos = Number(valorCampo('minutos')), categoria = Number(valorCampo('categoria'));
        if (!valorCampo('titulo').trim() || !valorCampo('descripcion').trim() || !Number.isInteger(minutos) || minutos < 1 || !categorias.some(c => c.id === categoria))
            throw Error('Completa título, descripción, categoría y minutos');
        let nuevo;
        await repositorio.transaccion(async function (db) {
            const res = await db.runAsync('INSERT INTO servicios(usuario_id,categoria_id,titulo,descripcion,minutos,tipo,estado) VALUES(?,?,?,?,?,?,?)', [usuario.id, categoria, valorCampo('titulo'), valorCampo('descripcion'), minutos, tipo, tipo === 'Curso' ? 'Inactivo' : 'Disponible']);
            nuevo = res.lastInsertRowId;
            if (tipo === 'Curso')
                await db.runAsync('INSERT INTO cursos(id) VALUES(?)', [nuevo]);
        });
        if (tipo === 'Curso')
            router.push({ pathname: "/CrearCursoDos", params: { id: String(nuevo) } });
    }
    if (!usuario)
        return <SafeAreaView style={estilos.root}>
            {texto(mensaje || 'Cargando…')}
            {boton('Inicio de sesión', () => router.replace('/InicioSesion'))}
        </SafeAreaView>;
    const contenido = <>
        {entrada('titulo', 'Título')}
        {entrada('descripcion', 'Descripción')}
        {entrada('minutos', 'Duración en minutos')}
        {categorias.map(c => boton((valorCampo('categoria') === String(c.id) ? '✓ ' : '') + c.nombre, () => cambiarCampo('categoria', String(c.id))))}
        {boton('Guardar', () => realizar(() => publicar('Servicio')))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Publicar Servicio</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
