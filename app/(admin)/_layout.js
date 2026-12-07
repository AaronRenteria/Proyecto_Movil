import React, { useEffect, useState } from 'react';
import { Redirect, Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { obtenerSesion } from '../../services/usuariosService';

export default function AdminLayout() {
    const [sesion, setSesion] = useState(undefined);

    useEffect(() => {
        obtenerSesion().then(setSesion).catch(() => setSesion(null));
    }, []);

    if (sesion === undefined) {
        return (
            <View style={{ flex: 1, backgroundColor: '#0F172A', justifyContent: 'center' }}>
                <ActivityIndicator color="#818CF8" />
            </View>
        );
    }

    if (sesion?.rol !== 'Administrador') return <Redirect href="/InicioSesion" />;

    return <Stack screenOptions={{ headerShown: false }} />;
}
