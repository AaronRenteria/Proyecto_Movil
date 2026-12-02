import React, { useCallback, useState } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Pressable,
    StyleSheet
} from 'react-native';
import {
    CURSO_INTERCAMBIO,
    obtenerResumenIntercambio,
    confirmarIntercambio
} from '../../services/usuariosService';

export default function ConfirmacionIntercambio() {
    const router = useRouter();
    const [resumen, setResumen] = useState({
        curso: CURSO_INTERCAMBIO,
        saldo: 0,
        restante: 0,
        adquirido: false
    });
    const [resultado, setResultado] = useState(null);

    useFocusEffect(
        useCallback(() => {
            obtenerResumenIntercambio().then(setResumen);
        }, [])
    );

    const confirmar = async () => {
        const respuesta = await confirmarIntercambio();
        setResultado(respuesta);
        if (respuesta.ok) setResumen(respuesta.datos);
    };

    const cancelar = () => {
        if (router.canGoBack()) router.back();
        else router.navigate('/');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>↔</Text>
                </View>

                <Text style={styles.title}>Confirmar intercambio</Text>
                <Text style={styles.subtitle}>
                    Revisa los detalles antes de completar tu canje.
                </Text>

                <View style={styles.courseCard}>
                    <Text style={styles.label}>CURSO SELECCIONADO</Text>
                    <Text style={styles.courseTitle}>{resumen.curso.titulo}</Text>
                    <Text style={styles.instructor}>Instructor: {resumen.curso.instructor}</Text>
                    <Text style={styles.category}>{resumen.curso.categoria}</Text>
                </View>

                <Text style={styles.section}>Resumen de créditos</Text>

                <View style={styles.summaryCard}>
                    <View style={styles.row}>
                        <Text style={styles.rowLabel}>Saldo actual</Text>
                        <Text style={styles.rowValue}>{resumen.saldo} créditos</Text>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.rowLabel}>Costo del curso</Text>
                        <Text style={styles.expense}>-{resumen.curso.costo} créditos</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.row}>
                        <Text style={styles.totalLabel}>Saldo restante</Text>
                        <Text style={styles.totalValue}>{resumen.restante} créditos</Text>
                    </View>
                </View>

                <View style={styles.notice}>
                    <Text style={styles.noticeTitle}>Información importante</Text>
                    <Text style={styles.noticeText}>
                        {resumen.adquirido
                            ? 'Este curso ya forma parte de tu biblioteca.'
                            : 'Al realizar este intercambio, el curso se agregará a tu biblioteca y podrás consultar su contenido.'}
                    </Text>
                </View>

                <Pressable style={styles.btn} onPress={confirmar}>
                    <Text style={styles.btnText}>Confirmar intercambio</Text>
                </Pressable>

                {resultado && (
                    <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                        {resultado.mensaje}
                    </Text>
                )}

                <Pressable style={styles.cancelBtn} onPress={cancelar}>
                    <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>

                <Pressable
                    style={styles.btnBack}
                    onPress={() => router.navigate('/')}
                >
                    <Text style={styles.btnBackText}>
                        Regresar al Menu
                    </Text>
                </Pressable>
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
        padding: 20,
        paddingTop: 35,
        paddingBottom: 30
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: '#334155',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center'
    },
    icon: {
        color: '#818CF8',
        fontSize: 35,
        fontWeight: 'bold'
    },
    title: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 18
    },
    subtitle: {
        color: '#94A3B8',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 25
    },
    courseCard: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 18
    },
    label: {
        color: '#818CF8',
        fontSize: 11,
        fontWeight: 'bold'
    },
    courseTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 10
    },
    instructor: {
        color: '#94A3B8',
        fontSize: 13,
        marginTop: 7
    },
    category: {
        color: '#CBD5E1',
        fontSize: 12,
        marginTop: 12
    },
    section: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
        marginTop: 25,
        marginBottom: 12
    },
    summaryCard: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 18
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    rowLabel: {
        color: '#94A3B8',
        fontSize: 14
    },
    rowValue: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600'
    },
    expense: {
        color: '#F87171',
        fontSize: 14,
        fontWeight: 'bold'
    },
    divider: {
        height: 1,
        backgroundColor: '#334155',
        marginBottom: 15
    },
    totalLabel: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold'
    },
    totalValue: {
        color: '#34D399',
        fontSize: 17,
        fontWeight: 'bold'
    },
    notice: {
        backgroundColor: '#1E293B',
        borderLeftWidth: 4,
        borderLeftColor: '#818CF8',
        borderRadius: 8,
        padding: 15,
        marginTop: 20
    },
    noticeTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 6
    },
    noticeText: {
        color: '#94A3B8',
        fontSize: 13,
        lineHeight: 20
    },
    btn: {
        backgroundColor: '#4F46E5',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 25
    },
    btnText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14
    },
    cancelBtn: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    cancelText: {
        color: '#F87171',
        fontWeight: 'bold'
    },
    btnNext: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20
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
