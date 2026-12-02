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
import { obtenerReglasTokens, guardarReglasTokens } from '../../services/usuariosService';

export default function ConfiguracionTokens() {
    const router = useRouter();
    const [reglas, setReglas] = useState({ bono: '', recompensa: '' });
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        obtenerReglasTokens().then(setReglas);
    }, []);

    const actualizar = (campo, valor) => {
        setReglas(prev => ({ ...prev, [campo]: valor }));
        setResultado(null);
    };

    const guardar = async () => {
        setResultado(await guardarReglasTokens(reglas));
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.badge}>Módulo Admin</Text>
                    <Text style={styles.title}>Configuración de Créditos</Text>
                    <Text style={styles.sub}>
                        Ajusta los parámetros del sistema de economía P2P.
                    </Text>

                    <View style={styles.form}>
                        <Text style={styles.label}>Bono por registro (Créditos)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="100"
                            placeholderTextColor="#64748B"
                            keyboardType="numeric"
                            value={reglas.bono}
                            onChangeText={valor => actualizar('bono', valor)}
                        />

                        <Text style={styles.label}>Recompensa por subir curso</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="50"
                            placeholderTextColor="#64748B"
                            keyboardType="numeric"
                            value={reglas.recompensa}
                            onChangeText={valor => actualizar('recompensa', valor)}
                        />

                        <Pressable style={styles.btn} onPress={guardar}>
                            <Text style={styles.btnText}>Guardar Reglas</Text>
                        </Pressable>

                        {resultado && (
                            <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                                {resultado.mensaje}
                            </Text>
                        )}

                        <Pressable
                            style={styles.btnBack}
                            onPress={() => router.navigate('/DashboardAdmin')}
                        >
                            <Text style={styles.btnBackText}>
                                Regresar al Panel
                            </Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    content: { padding: 20, paddingTop: 40 },
    badge: { color: '#818CF8', fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
    sub: { fontSize: 14, color: '#94A3B8', marginBottom: 20 },
    form: { gap: 12 },
    label: { color: '#E2E8F0', fontSize: 14, fontWeight: '600' },
    input: { backgroundColor: '#1E293B', borderColor: '#334155', borderWidth: 1, borderRadius: 8, padding: 12, color: '#FFF' },
    btn: { backgroundColor: '#4F46E5', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    btnText: { color: '#FFF', fontWeight: 'bold' },
    btnBack: { backgroundColor: 'transparent', borderColor: '#334155', borderWidth: 1, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
    btnBackText: { color: '#94A3B8', fontWeight: 'bold' },
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
    mensajeError: { color: '#F87171', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 10 },
});
