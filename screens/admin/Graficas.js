import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function Graficas() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();

            await servicio.admin();

            const registros = await repositorio.consultar("SELECT 'Usuarios' titulo,COUNT(*) total FROM usuarios UNION ALL SELECT 'Servicios',COUNT(*) FROM servicios UNION ALL SELECT 'Intercambios completados',COUNT(*) FROM intercambios WHERE estado='Completado' UNION ALL SELECT 'Reportes abiertos',COUNT(*) FROM reportes WHERE estado='Abierto'");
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
    if (!usuario)
        return <SafeAreaView style={estilos.root}>
            {texto(mensaje || 'Cargando…')}
            {boton('Inicio de sesión', () => router.replace('/InicioSesion'))}
        </SafeAreaView>;
    const contenido = <>
        {filas.map(v => tarjeta(v.titulo, <>
            {texto(v.titulo + ': ' + v.total)}
            <View style={{
                height: 12,
                width: v.total / Math.max(1, ...filas.map(x => x.total)) * 100 + '%',
                backgroundColor: '#818cf8',
                borderRadius: 6
            }}/>
        </>))}
        {<>
                    {boton('Usuarios', () => router.push("/GestionUsuarios"))}
                    {boton('Categorías', () => router.push("/GestionCategorias"))}
                    {boton('Moderación', () => router.push("/ModeracionCursos"))}
                    {boton('Reportes', () => router.push("/Reportes"))}
                    {boton('Gráficas', () => router.push("/Graficas"))}
                    {boton('Reglas', () => router.push("/ConfiguracionTokens"))}
                </>}
        {boton('Cerrar sesión', async () => {
            await servicio.cerrarSesion();
            router.replace('/InicioSesion');
        })}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Graficas</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
