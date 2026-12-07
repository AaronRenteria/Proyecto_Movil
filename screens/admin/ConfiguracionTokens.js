import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, texto } from '../elementos';
export default function ConfiguracionTokens() {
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

            await servicio.admin();

            const registros = await repositorio.consultar('SELECT * FROM reglas');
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
        {texto('1 hora = 1 crédito. Bono actual: ' + (filas[0]?.bono || 0) + ' minutos')}
        {entrada('bono', 'Bono inicial en minutos')}
        {texto('Recompensa actual: ' + (filas[0]?.recompensa || 0) + ' minutos')}
        {entrada('recompensa', 'Recompensa al aprobar un curso (minutos)')}
        {boton('Guardar', () => realizar(async () => {
            const n = Number(valorCampo('bono') || filas[0].bono), recompensa = Number(valorCampo('recompensa') || filas[0].recompensa);
            if (!Number.isInteger(n) || n < 0 || !Number.isInteger(recompensa) || recompensa < 0)
                throw Error('Valor inválido');
            await repositorio.ejecutar('UPDATE reglas SET bono=?,recompensa=? WHERE id=1', [n, recompensa]);
        }))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Configuracion Tokens</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
