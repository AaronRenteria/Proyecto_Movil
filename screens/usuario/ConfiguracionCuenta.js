import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
    SafeAreaView,
    KeyboardAvoidingView,
    ScrollView,
    View,
    Text,
    TextInput,
    Pressable,
    Switch,
    StyleSheet,
    Platform
} from 'react-native';
import {
    obtenerCuenta,
    guardarCuenta,
    cerrarSesion
} from '../../services/usuariosService';

export default function ConfiguracionCuenta() {
    const router = useRouter();
    const [cuenta, setCuenta] = useState({
        nombre: '',
        correo: '',
        contrasena: '',
        confirmacion: '',
        notificaciones: true,
        perfilVisible: false
    });
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        obtenerCuenta().then(guardada => setCuenta(prev => ({ ...prev, ...guardada })));
    }, []);

    const actualizar = (campo, valor) => {
        setCuenta(prev => ({ ...prev, [campo]: valor }));
        setResultado(null);
    };

    const guardar = async () => {
        const respuesta = await guardarCuenta(cuenta);
        setResultado(respuesta);
        if (respuesta.ok) setCuenta(prev => ({ ...prev, contrasena: '', confirmacion: '' }));
    };

    const salir = async () => {
        await cerrarSesion();
        router.replace('/InicioSesion');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>

                    <Text style={styles.title}>Configuración de cuenta</Text>
                    <Text style={styles.sub}>Edita tus datos personales.</Text>

                    <View style={styles.form}>

                        <Text style={styles.label}>Nombre completo</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Lucía Torres"
                            placeholderTextColor="#94A3B8"
                            value={cuenta.nombre}
                            onChangeText={valor => actualizar('nombre', valor)}
                        />

                        <Text style={styles.label}>Correo electrónico</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. lucia.torres@email.com"
                            placeholderTextColor="#94A3B8"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={cuenta.correo}
                            onChangeText={valor => actualizar('correo', valor)}
                        />

                        <Text style={styles.label}>Nueva contraseña</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Mínimo 8 caracteres"
                            placeholderTextColor="#94A3B8"
                            secureTextEntry
                            value={cuenta.contrasena}
                            onChangeText={valor => actualizar('contrasena', valor)}
                        />

                        <Text style={styles.label}>Confirmar contraseña</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Repite tu contraseña"
                            placeholderTextColor="#94A3B8"
                            secureTextEntry
                            value={cuenta.confirmacion}
                            onChangeText={valor => actualizar('confirmacion', valor)}
                        />

                        <View style={styles.switchRow}>
                            <Text style={styles.switchText}>Notificaciones</Text>
                            <Switch
                                trackColor={{ false: '#334155', true: '#4F46E5' }}
                                thumbColor="#FFFFFF"
                                value={cuenta.notificaciones}
                                onValueChange={valor => actualizar('notificaciones', valor)}
                            />
                        </View>

                        <View style={styles.switchRow}>
                            <Text style={styles.switchText}>
                                Perfil visible para la comunidad
                            </Text>
                            <Switch
                                trackColor={{ false: '#334155', true: '#4F46E5' }}
                                thumbColor="#FFFFFF"
                                value={cuenta.perfilVisible}
                                onValueChange={valor => actualizar('perfilVisible', valor)}
                            />
                        </View>

                        <Pressable style={styles.btn} onPress={guardar}>
                            <Text style={styles.btnText}>Guardar cambios</Text>
                        </Pressable>

                        {resultado && (
                            <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                                {resultado.mensaje}
                            </Text>
                        )}

                        <Pressable style={styles.btnOutline} onPress={salir}>
                            <Text style={styles.btnOutlineText}>Cerrar sesión</Text>
                        </Pressable>

                        <Pressable
                            style={styles.btnBack}
                            onPress={() => router.navigate('/')}
                        >
                            <Text style={styles.btnBackText}>
                                Regresar al Menu
                            </Text>
                        </Pressable>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A'
    },
    content: {
        padding: 20,
        paddingTop: 40,
        paddingBottom: 30
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4
    },
    sub: {
        fontSize: 14,
        color: '#94A3B8',
        marginBottom: 20
    },
    form: {
        gap: 12
    },
    label: {
        color: '#E2E8F0',
        fontSize: 14,
        fontWeight: '600'
    },
    input: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        color: '#FFFFFF'
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 12
    },
    switchText: {
        color: '#E2E8F0',
        fontSize: 14
    },
    btn: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    btnText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    },
    btnOutline: {
        borderColor: '#F87171',
        borderWidth: 1,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center'
    },
    btnOutlineText: {
        color: '#F87171',
        fontWeight: 'bold'
    },
    btnNext: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    btnBack: {
        backgroundColor: 'transparent',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    btnBackText: {
        color: '#94A3B8',
        fontWeight: 'bold'
    },
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
    mensajeError: { color: '#F87171', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
});
