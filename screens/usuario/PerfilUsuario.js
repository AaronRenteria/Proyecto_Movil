import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';
import { Ionicons } from '@expo/vector-icons';
import estilos from '../estilos';
import { boton, texto, creditos } from '../elementos';
export default function PerfilUsuario() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [saldo, setSaldo] = useState(0);
    const [extra, setExtra] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;
            setSaldo(await servicio.disponible(usuarioId));

            const registros = await repositorio.consultar('SELECT * FROM habilidades WHERE usuario_id=?', [usuarioId]);
            const adicionales = await repositorio.consultar("SELECT COUNT(*) intercambios,COALESCE(AVG(c.estrellas),0) calificacion FROM intercambios i JOIN solicitudes q ON q.id=i.solicitud_id LEFT JOIN calificaciones c ON c.intercambio_id=i.id AND c.usuario_id<>? WHERE i.estado='Completado' AND (q.solicitante_id=? OR q.proveedor_id=?)", [usuarioId, usuarioId, usuarioId]);
            setFilas(registros);
            setExtra(adicionales);
            setUsuario(usuarioSesion);
            setMensaje('');
        }
        catch (e) {
            setUsuario(null);
            setFilas([]);
            setExtra([]);
            setMensaje(e.message);
        }
    }
    useFocusEffect(useCallback(() => { cargar(); }, []));
    if (!usuario)
        return <SafeAreaView style={estilos.root}>
            {texto(mensaje || 'Cargando…')}
            {boton('Inicio de sesión', () => router.replace('/InicioSesion'))}
        </SafeAreaView>;
    const contenido = <>
        <View style={estilos.avatar}>
            <Ionicons name="person-circle-outline" size={84} color="#a5b4fc"/>
            {texto(usuario.nombre)}
            {texto(usuario.correo)}
        </View>
        {usuario.descripcion ? texto(usuario.descripcion) : null}
        {texto('Miembro desde: ' + usuario.fecha.slice(0, 10))}
        {texto('Intercambios: ' + (extra[0]?.intercambios || 0) + ' · Calificación: ' + Number(extra[0]?.calificacion || 0).toFixed(1))}
        {texto('Créditos disponibles: ' + creditos(saldo))}
        {texto('Mis habilidades: ' + filas.map(v => v.nombre).join(', '))}
        {<>
            {boton('Mis habilidades', () => router.push("/MisHabilidades"))}
            {boton('Intereses', () => router.push("/SeleccionIntereses"))}
            {boton('Billetera', () => router.push("/BilleteraCreditos"))}
            {boton('Favoritos', () => router.push("/Favoritos"))}
            {boton('Historial', () => router.push("/Historial"))}
            {boton('Mis publicaciones', () => router.push("/DashboardInstructor"))}
            {boton('Configuración', () => router.push("/ConfiguracionCuenta"))}
        </>}
        {boton('Cerrar sesión', async () => {
            await servicio.cerrarSesion();
            router.replace('/InicioSesion');
        })}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        <Text style={estilos.title}>Perfil Usuario</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
