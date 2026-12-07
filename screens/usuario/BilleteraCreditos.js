import React, { useState, useCallback } from 'react';
import { Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as repositorio from '../../repositories/usuariosRepository';
import * as servicio from '../../services/usuariosService';

import estilos from '../estilos';
import { boton, tarjeta, texto, creditos } from '../elementos';
export default function BilleteraCreditos() {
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

            const registros = await repositorio.consultar('SELECT * FROM movimientos WHERE usuario_id=? ORDER BY id DESC', [usuarioId]);
            const adicionales = [{
                    total: await servicio.saldo(usuarioId)
                }];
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
        {texto('Disponible: ' + creditos(saldo))}
        {texto('Reservado: ' + creditos((extra[0]?.total || 0) - saldo) + ' · Total: ' + creditos(extra[0]?.total || 0))}
        {filas.map(v => tarjeta(v.id, texto((v.titulo || v.texto) + ' · ' + (v.minutos ? creditos(v.minutos) + ' · ' : '') + v.fecha)))}
    </>;
    return (<SafeAreaView style={estilos.root}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Text style={estilos.text}>nexo</Text>
        {boton('← Regresar', () => router.canGoBack() ? router.back() : router.replace('/'))}
        <Text style={estilos.title}>Billetera Creditos</Text>
        {mensaje ? texto(mensaje) : null}
        {contenido}

      </ScrollView>
    </SafeAreaView>);
}
