import React, { useState, useCallback } from 'react';
import { Text, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto, creditos } from '../elementos';
export default function BusquedaFiltros() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [filas, setFilas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [formulario, setFormulario] = useState({});
    const [saldo, setSaldo] = useState(0);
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
            setSaldo(await servicio.disponible(usuarioId));
            setCategorias(await repositorio.consultar('SELECT * FROM categorias WHERE activo=1'));

            const registros = await repositorio.consultar("SELECT v.*,c.nombre categoria,u.nombre autor FROM servicios v JOIN categorias c ON c.id=v.categoria_id JOIN usuarios u ON u.id=v.usuario_id WHERE v.estado='Disponible' AND u.estado='Activo' AND c.activo=1 ORDER BY EXISTS(SELECT 1 FROM intereses i WHERE i.usuario_id=? AND i.categoria_id=c.id) DESC,v.id", [usuarioId]);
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
        {texto('Hola, ' + usuario.nombre + ' · ' + creditos(saldo))}
        {<>
            {boton('Publicar servicio', () => router.push("/PublicarServicio"))}
            {boton('Crear curso', () => router.push("/CrearCurso"))}
            {boton('Mis publicaciones', () => router.push("/DashboardInstructor"))}
            {boton('Buscar', () => router.push("/BusquedaFiltros"))}
        </>}
        {categorias.map(c => boton((valorCampo('filtro') === c.nombre ? '✓ ' : '') + c.nombre, () => cambiarCampo('filtro', valorCampo('filtro') === c.nombre ? '' : c.nombre)))}
        {entrada('buscar', 'Buscar por título o categoría')}
        {filas.filter(v => (!valorCampo('filtro') || v.categoria === valorCampo('filtro')) && (v.titulo + ' ' + v.categoria + ' ' + v.autor).toLowerCase().includes(valorCampo('buscar').toLowerCase())).map(v => tarjeta(v.id, <>
            {texto(v.titulo + ' · ' + v.categoria)}
            {texto(v.autor + ' · ' + v.minutos + ' min · ' + creditos(v.minutos))}
            {boton('Ver detalle', () => router.push({ pathname: "/FichaCurso", params: { id: String(v.id) } }))}
        </>))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Busqueda Filtros</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
