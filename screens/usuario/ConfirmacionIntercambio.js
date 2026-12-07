import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto, creditos } from '../elementos';
export default function ConfirmacionIntercambio() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = Number(params.id);
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [saldo, setSaldo] = useState(0);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;
            setSaldo(await servicio.disponible(usuarioId));

            const registros = await repositorio.consultar('SELECT v.*,u.nombre autor FROM servicios v JOIN usuarios u ON u.id=v.usuario_id WHERE v.id=?', [id]);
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
    const contenido = filas.map(v => tarjeta(v.id, <>
        {texto(v.titulo)}
        {texto(v.descripcion)}
        {texto(v.autor + ' · ' + creditos(v.minutos))}
        {texto('Disponible: ' + creditos(saldo) + ' · Después de completar: ' + creditos(saldo - v.minutos))}
        {boton('Confirmar solicitud', () => realizar(() => servicio.solicitar(v.id)))}
        {boton('Guardar favorito', () => realizar(() => repositorio.ejecutar('INSERT OR IGNORE INTO favoritos VALUES(?,?)', [usuario.id, v.id])))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Confirmacion Intercambio</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
