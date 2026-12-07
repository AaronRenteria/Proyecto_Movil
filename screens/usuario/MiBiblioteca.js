import React, { useState, useCallback } from 'react';
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto } from '../elementos';
export default function MiBiblioteca() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    
    async function cargar() {
        try {
            const usuarioSesion = await servicio.usuario();
            const usuarioId = usuarioSesion.id;

            const registros = await repositorio.consultar('SELECT v.*,(SELECT COUNT(*) FROM lecciones l WHERE l.curso_id=v.id) total,(SELECT COUNT(*) FROM progreso p JOIN lecciones l ON l.id=p.leccion_id WHERE l.curso_id=v.id AND p.usuario_id=b.usuario_id) completadas FROM biblioteca b JOIN servicios v ON v.id=b.curso_id WHERE b.usuario_id=?', [usuarioId]);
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
    const contenido = filas.map(v => tarjeta(v.id, <>
        {texto(v.titulo)}
        {texto('Progreso: ' + v.completadas + '/' + v.total + ' lecciones')}
        {boton('Abrir', () => router.push({ pathname: "/AulaVirtual", params: { id: String(v.id) } }))}
    </>));
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        <Text style={estilos.title}>Mi Biblioteca</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}
        {Array.isArray(contenido) && !contenido.length ? texto('No hay registros todavía.') : null}
      </ScrollView>
    </SafeAreaView>);
}
