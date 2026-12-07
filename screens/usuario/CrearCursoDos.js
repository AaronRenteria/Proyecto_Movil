import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function CrearCursoDos() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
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

            const curso = await repositorio.primero("SELECT id FROM servicios WHERE id=? AND usuario_id=? AND tipo='Curso' AND estado='Inactivo'", [id, usuarioId]);
            if (!curso)
                throw Error('Curso no editable');
            const registros = await repositorio.consultar('SELECT * FROM lecciones WHERE curso_id=?', [id]);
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
        {entrada('titulo', 'Título lección')}
        {entrada('descripcion', 'Descripción')}
        {entrada('minutos', 'Minutos')}
        {boton('Agregar lección', () => realizar(async () => {
            if (!valorCampo('titulo') || !valorCampo('descripcion') || !Number.isInteger(Number(valorCampo('minutos'))) || Number(valorCampo('minutos')) < 1)
                throw Error('Completa los datos');
            const curso = await repositorio.primero("SELECT id FROM servicios WHERE id=? AND usuario_id=? AND estado='Inactivo'", [id, usuario.id]);
            if (!curso)
                throw Error('No autorizado');
            await repositorio.ejecutar('INSERT INTO lecciones(curso_id,titulo,descripcion,video,minutos) VALUES(?,?,?,?,?)', [id, valorCampo('titulo'), valorCampo('descripcion'), '', Number(valorCampo('minutos'))]);
            setFormulario({});
        }))}
        {filas.map(v => tarjeta(v.id, texto(v.titulo)))}
        {boton('Enviar a revisión', () => realizar(async () => {
            if (!filas.length)
                throw Error('Agrega lecciones');
            await repositorio.ejecutar("UPDATE servicios SET estado='Pendiente',minutos=(SELECT SUM(minutos) FROM lecciones WHERE curso_id=?) WHERE id=? AND usuario_id=? AND estado='Inactivo'", [id, id, usuario.id]);
            router.push("/DashboardInstructor");
        }))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Crear Curso Dos</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
