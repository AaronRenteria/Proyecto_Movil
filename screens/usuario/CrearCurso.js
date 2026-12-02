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
    StyleSheet,
    Platform
} from 'react-native';
import {
    obtenerBorradorCurso,
    guardarBorradorCurso,
    crearCurso
} from '../../services/usuariosService';

export default function CrearCurso() {
    const router = useRouter();
    const [curso, setCurso] = useState({ titulo: '', categoria: '', descripcion: '', precio: '' });
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        obtenerBorradorCurso().then(setCurso);
    }, []);

    const actualizar = (campo, valor) => {
        const nuevo = { ...curso, [campo]: valor };
        setCurso(nuevo);
        setResultado(null);
        guardarBorradorCurso(nuevo);
    };

    const siguiente = async () => {
        const respuesta = await crearCurso(curso);
        setResultado(respuesta);
        if (respuesta.ok) {
            setCurso({ titulo: '', categoria: '', descripcion: '', precio: '' });
            router.push('/CrearCursoDos');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.step}>Paso 1 de 2</Text>
                    <Text style={styles.title}>Información del Curso</Text>
                    <Text style={styles.sub}>
                        Ingresa los datos principales de tu curso.
                    </Text>

                    <View style={styles.form}>
                        <Text style={styles.label}>Título del curso</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Curso de React Native"
                            placeholderTextColor="#64748B"
                            value={curso.titulo}
                            onChangeText={valor => actualizar('titulo', valor)}
                        />

                        <Text style={styles.label}>Categoría</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Frontend / Móvil"
                            placeholderTextColor="#64748B"
                            value={curso.categoria}
                            onChangeText={valor => actualizar('categoria', valor)}
                        />

                        <Text style={styles.label}>Descripción</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="¿Qué aprenderán los alumnos?"
                            placeholderTextColor="#64748B"
                            multiline
                            numberOfLines={4}
                            value={curso.descripcion}
                            onChangeText={valor => actualizar('descripcion', valor)}
                        />

                        <Text style={styles.label}>Precio en Créditos</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. 50"
                            placeholderTextColor="#64748B"
                            keyboardType="numeric"
                            value={curso.precio}
                            onChangeText={valor => actualizar('precio', valor)}
                        />

                        <Pressable style={styles.btn} onPress={siguiente}>
                            <Text style={styles.btnText}>
                                Siguiente: Agregar Contenido
                            </Text>
                        </Pressable>

                        {resultado && (
                            <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                                {resultado.mensaje}
                            </Text>
                        )}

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
    step: {
        fontSize: 12,
        color: '#818CF8',
        fontWeight: 'bold',
        marginBottom: 4
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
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
        color: '#FFF'
    },
    textArea: {
        height: 90,
        textAlignVertical: 'top'
    },
    btn: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    btnText: {
        color: '#FFF',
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
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
    mensajeError: { color: '#F87171', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
});
