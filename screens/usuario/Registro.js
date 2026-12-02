import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet
} from 'react-native';
import { registrarCuenta } from '../../services/usuariosService';

export default function Registro() {
    const router = useRouter();
    const [tipoCuenta, setTipoCuenta] = useState('Usuario');
    const [datos, setDatos] = useState({
        codigo: '',
        correo: '',
        nombre: '',
        contrasena: '',
        confirmacion: '',
        aceptaTerminos: false
    });
    const [resultado, setResultado] = useState(null);

    const actualizar = (campo, valor) => {
        setDatos(prev => ({ ...prev, [campo]: valor }));
        setResultado(null);
    };

    const crear = async () => {
        const respuesta = await registrarCuenta({ ...datos, tipoCuenta });
        setResultado(respuesta);
        if (respuesta.ok) {
            router.replace({ pathname: '/InicioSesion', params: { correo: respuesta.datos.correo } });
        }
    };

    const irALogin = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/InicioSesion');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.header}>
                    <View style={styles.logo}></View>
                    <Text style={styles.logoText}>nexo</Text>
                </View>

                <View style={styles.iconContainer}></View>

                <Text style={styles.title}>Hay mucho que aportar.</Text>

                <Text style={styles.subtitle}>
                    Únete a Nexo y convierte tus habilidades en nuevas oportunidades.
                </Text>

                <View style={styles.form}>

                    <Text style={styles.label}>Tipo de cuenta</Text>

                    <View style={styles.accountTypeContainer}>

                        <Pressable
                            style={[
                                styles.accountTypeButton,
                                tipoCuenta === 'Usuario' && styles.accountTypeSelected
                            ]}
                            onPress={() => setTipoCuenta('Usuario')}
                        >
                            <Text style={[
                                styles.accountTypeText,
                                tipoCuenta === 'Usuario' && styles.accountTypeTextSelected
                            ]}>
                                Usuario
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.accountTypeButton,
                                tipoCuenta === 'Administrador' && styles.accountTypeSelected
                            ]}
                            onPress={() => setTipoCuenta('Administrador')}
                        >
                            <Text style={[
                                styles.accountTypeText,
                                tipoCuenta === 'Administrador' && styles.accountTypeTextSelected
                            ]}>
                                Administrador
                            </Text>
                        </Pressable>

                    </View>

                    {tipoCuenta === 'Administrador' && (
                        <View style={styles.adminContainer}>

                            <Text style={styles.adminTitle}>
                                Verificación de administrador
                            </Text>

                            <Text style={styles.adminDescription}>
                                Ingresa el código de autorización proporcionado para crear una cuenta de administrador.
                            </Text>

                            <Text style={styles.label}>
                                Token o código de administrador
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa tu código de administrador"
                                placeholderTextColor="#94A3B8"
                                keyboardType="numeric"
                                value={datos.codigo}
                                onChangeText={valor => actualizar('codigo', valor)}
                            />

                        </View>
                    )}

                    <Text style={styles.label}>Correo electrónico</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="lucia.torres@email.com"
                        placeholderTextColor="#94A3B8"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={datos.correo}
                        onChangeText={valor => actualizar('correo', valor)}
                    />

                    <Text style={styles.label}>Nombre completo</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Lucía Torres"
                        placeholderTextColor="#94A3B8"
                        value={datos.nombre}
                        onChangeText={valor => actualizar('nombre', valor)}
                    />

                    <Text style={styles.label}>Contraseña</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="********"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry
                        value={datos.contrasena}
                        onChangeText={valor => actualizar('contrasena', valor)}
                    />

                    <Text style={styles.helper}>
                        Usa al menos 8 caracteres, letras y números.
                    </Text>

                    <Text style={styles.label}>Confirmar contraseña</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="********"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry
                        value={datos.confirmacion}
                        onChangeText={valor => actualizar('confirmacion', valor)}
                    />

                    <Pressable
                        style={styles.termsContainer}
                        onPress={() => actualizar('aceptaTerminos', !datos.aceptaTerminos)}
                    >
                        <View style={[styles.checkbox, datos.aceptaTerminos && styles.checkboxActivo]}>
                            {datos.aceptaTerminos && <Text style={styles.checkboxMarca}>✓</Text>}
                        </View>

                        <Text style={styles.termsText}>
                            Acepto los términos de uso y la política de privacidad de Nexo
                        </Text>
                    </Pressable>

                    {resultado && (
                        <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                            {resultado.mensaje}
                        </Text>
                    )}

                    <Pressable style={styles.button} onPress={crear}>
                        <Text style={styles.buttonText}>Crear mi cuenta</Text>
                    </Pressable>

                    <View style={styles.accountBox}>
                        <Text style={styles.accountText}>¿Ya tienes cuenta?</Text>

                        <Pressable onPress={irALogin}>
                            <Text style={styles.loginText}>Iniciar sesión</Text>
                        </Pressable>
                    </View>

                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#0F172A'
    },

    content: {
        padding: 22,
        paddingTop: 35,
        paddingBottom: 40
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30
    },

    logo: {
        width: 38,
        height: 38,
        backgroundColor: '#4F46E5',
        borderRadius: 10
    },

    logoText: {
        fontSize: 27,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginLeft: 9
    },

    iconContainer: {
        width: 55,
        height: 55,
        backgroundColor: '#1E293B',
        borderRadius: 15,
        marginBottom: 20
    },

    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8
    },

    subtitle: {
        fontSize: 14,
        color: '#94A3B8',
        lineHeight: 21,
        marginBottom: 25
    },

    form: {
        gap: 12
    },

    label: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#E2E8F0'
    },

    accountTypeContainer: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10
    },

    accountTypeButton: {
        flex: 1,
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center'
    },

    accountTypeSelected: {
        backgroundColor: '#4F46E5',
        borderColor: '#818CF8'
    },

    accountTypeText: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: 'bold'
    },

    accountTypeTextSelected: {
        color: '#FFFFFF'
    },

    adminContainer: {
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#4F46E5',
        borderRadius: 10,
        padding: 14,
        gap: 10,
        marginBottom: 8
    },

    adminTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#818CF8'
    },

    adminDescription: {
        fontSize: 12,
        color: '#94A3B8',
        lineHeight: 18
    },

    input: {
        height: 49,
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 14,
        color: '#FFFFFF'
    },

    helper: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: -5
    },

    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5
    },

    checkbox: {
        width: 19,
        height: 19,
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 5,
        marginRight: 9
    },

    termsText: {
        flex: 1,
        fontSize: 11,
        color: '#94A3B8',
        lineHeight: 17
    },

    button: {
        backgroundColor: '#4F46E5',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold'
    },

    accountBox: {
        backgroundColor: '#1E293B',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#334155'
    },

    accountText: {
        fontSize: 12,
        color: '#94A3B8'
    },

    loginText: {
        fontSize: 13,
        color: '#818CF8',
        fontWeight: 'bold',
        marginTop: 5
    },

    navigationButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20
    },

    back: {
        flex: 1,
        backgroundColor: '#334155',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center'
    },

    next: {
        flex: 1,
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center'
    },

    navigationText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 12,
        textAlign: 'center'
    },
    btnBack: {
        backgroundColor: '#334155',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    btnBackText: {
        color: '#94A3B8',
        fontWeight: 'bold'
    },
    checkboxActivo: { backgroundColor: '#4F46E5', borderColor: '#4F46E5', alignItems: 'center', justifyContent: 'center' },
    checkboxMarca: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
    mensajeError: { color: '#F87171', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
});
