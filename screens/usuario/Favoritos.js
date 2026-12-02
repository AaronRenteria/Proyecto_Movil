import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Pressable,
    StyleSheet
} from 'react-native';
import {
    obtenerFavoritos,
    quitarFavorito,
    restaurarFavoritos
} from '../../services/usuariosService';

export default function Favoritos() {
    const router = useRouter();
    const [cursos, setCursos] = useState([]);
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        obtenerFavoritos().then(setCursos);
    }, []);

    const quitar = async id => {
        const respuesta = await quitarFavorito(id);
        setMensaje(respuesta.mensaje);
        if (respuesta.ok) setCursos(respuesta.datos);
    };

    const restaurar = async () => {
        setCursos(await restaurarFavoritos());
        setMensaje('Lista de favoritos restaurada.');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.header}>
                    <View>
                        <Text style={styles.logo}>nexo</Text>
                        <Text style={styles.subtitle}>
                            Tus cursos favoritos
                        </Text>
                    </View>

                    <View style={styles.heartContainer}>
                        <Text style={styles.heart}>♥</Text>
                    </View>
                </View>

                <Text style={styles.title}>
                    Mi lista de favoritos
                </Text>

                <Text style={styles.description}>
                    Guarda los cursos que más te interesan y tenlos siempre a tu alcance.
                </Text>

                <View style={styles.counterContainer}>
                    <Text style={styles.counterNumber}>
                        {cursos.length}
                    </Text>

                    <Text style={styles.counterText}>
                        Cursos guardados
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>
                    Cursos guardados
                </Text>

                {mensaje !== '' && <Text style={styles.mensajeOk}>{mensaje}</Text>}

                {cursos.length === 0 && (
                    <Pressable style={styles.button} onPress={restaurar}>
                        <Text style={styles.buttonText}>
                            Restaurar favoritos
                        </Text>
                    </Pressable>
                )}

                {cursos.map((curso) => (
                    <View key={curso.id} style={styles.card}>

                        <View style={styles.cardHeader}>
                            <View style={styles.courseIcon}>
                                <Text style={styles.courseIconText}>
                                    {curso.categoria === 'Programación' ? '</>' : '✦'}
                                </Text>
                            </View>

                            <Pressable style={styles.favoriteButton} onPress={() => quitar(curso.id)}>
                                <Text style={styles.favoriteIcon}>♥</Text>
                            </Pressable>
                        </View>

                        <Text style={styles.category}>
                            {curso.categoria}
                        </Text>

                        <Text style={styles.courseName}>
                            {curso.nombre}
                        </Text>

                        <Text style={styles.instructor}>
                            Instructor: {curso.instructor}
                        </Text>

                        <View style={styles.details}>
                            <Text style={styles.detailText}>
                                Duración: {curso.duracion}
                            </Text>

                            <Text style={styles.detailText}>
                                Nivel: {curso.nivel}
                            </Text>
                        </View>

                        <Pressable style={styles.button} onPress={() => router.push('/FichaCurso')}>
                            <Text style={styles.buttonText}>
                                Ver curso
                            </Text>
                        </Pressable>

                    </View>
                ))}

                <View style={styles.navigationButtons}>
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
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30
    },

    logo: {
        fontSize: 27,
        fontWeight: 'bold',
        color: '#FFFFFF'
    },

    subtitle: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 3
    },

    heartContainer: {
        width: 45,
        height: 45,
        backgroundColor: '#1E293B',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },

    heart: {
        color: '#818CF8',
        fontSize: 24
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8
    },

    description: {
        fontSize: 13,
        color: '#94A3B8',
        lineHeight: 20,
        marginBottom: 20
    },

    counterContainer: {
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 12,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 25
    },

    counterNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#818CF8'
    },

    counterText: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: '600'
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 15
    },

    card: {
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 13,
        padding: 16,
        marginBottom: 15
    },

    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },

    courseIcon: {
        width: 48,
        height: 48,
        backgroundColor: '#312E81',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },

    courseIconText: {
        color: '#A5B4FC',
        fontSize: 20,
        fontWeight: 'bold'
    },

    favoriteButton: {
        width: 35,
        height: 35,
        backgroundColor: '#312E81',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },

    favoriteIcon: {
        color: '#818CF8',
        fontSize: 20
    },

    category: {
        color: '#818CF8',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 7
    },

    courseName: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8
    },

    instructor: {
        fontSize: 12,
        color: '#94A3B8',
        marginBottom: 14
    },

    details: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15
    },

    detailText: {
        fontSize: 11,
        color: '#CBD5E1'
    },

    button: {
        backgroundColor: '#4F46E5',
        padding: 13,
        borderRadius: 9,
        alignItems: 'center'
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 13
    },

    navigationButtons: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 15
    },

    back: {
        flex: 1,
        backgroundColor: '#334155',
        padding: 13,
        borderRadius: 9,
        alignItems: 'center'
    },

    next: {
        flex: 1,
        backgroundColor: '#4F46E5',
        padding: 13,
        borderRadius: 9,
        alignItems: 'center'
    },

    navigationText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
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
        color: '#CBD5E1',
        fontWeight: 'bold',
        fontSize: 14
    },
    progressDescription: {
        color: '#94A3B8',
        fontSize: 11,
        marginTop: 8
    },
    vacio: { color: '#94A3B8', textAlign: 'center', marginVertical: 10 },
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
});
