import React, { useState, useCallback } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto, creditos } from '../elementos';
export default function IntercambiosDirectos() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;

            const registros = await repositorio.consultar('SELECT q.*,v.titulo,i.id intercambio FROM solicitudes q JOIN servicios v ON v.id=q.servicio_id LEFT JOIN intercambios i ON i.solicitud_id=q.id WHERE solicitante_id=? OR proveedor_id=? ORDER BY q.id DESC', [usuarioId, usuarioId]);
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
        {texto(v.titulo + ' · ' + v.estado)}
        {texto(creditos(v.minutos) + ' · ' + (v.proveedor_id === usuario.id ? 'Recibida' : 'Enviada'))}
        {v.estado === 'Pendiente' && v.proveedor_id === usuario.id && ['Aceptar', 'Rechazar'].map(a => boton(a, () => realizar(() => servicio.resolverSolicitud(v.id, a))))}
        {['Pendiente', 'Aceptada'].includes(v.estado) && boton('Cancelar', () => realizar(() => servicio.resolverSolicitud(v.id, 'Cancelar')))}
        {v.estado === 'Aceptada' && v.solicitante_id === usuario.id && boton('Completar', () => realizar(() => servicio.resolverSolicitud(v.id, 'Completar')))}
        {v.estado === 'Completada' && boton('Calificar', () => router.push({ pathname: "/CalificarCurso", params: { id: String(v.intercambio) } }))}
        {v.intercambio && boton('Reportar problema', () => router.push({ pathname: "/NuevoReporte", params: { id: String(v.intercambio) } }))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Intercambios Directos</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
