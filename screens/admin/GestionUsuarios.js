import React, { useEffect, useState } from 'react';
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
import {
    obtenerUsuarios,
    cambiarEstadoUsuario,
    editarUsuario
} from '../../services/usuariosService';

export default function GestionUsuarios() {
    const router = useRouter();
    const [usuarios, setUsuarios] = useState([]);
    const [edicion, setEdicion] = useState(null);
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        obtenerUsuarios().then(setUsuarios);
    }, []);

    const aplicar = respuesta => {
        setResultado(respuesta);
        if (respuesta.ok) setUsuarios(respuesta.datos);
        return respuesta.ok;
    };

    const alternarEdicion = async item => {
        if (edicion?.id !== item.id) {
            setEdicion({ id: item.id, nombre: item.nombre, correo: item.correo });
            setResultado(null);
            return;
        }
        if (aplicar(await editarUsuario(edicion.id, edicion.nombre, edicion.correo))) {
            setEdicion(null);
        }
    };

    const alternarBloqueo = async id => {
        aplicar(await cambiarEstadoUsuario(id));
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.badge}>Módulo Admin</Text>
                <Text style={styles.title}>Gestión de Usuarios</Text>
                <Text style={styles.sub}>
                    Administra y modera a los usuarios de la plataforma.
                </Text>

                {resultado && (
                    <Text style={resultado.ok ? styles.mensajeOk : styles.mensajeError}>
                        {resultado.mensaje}
                    </Text>
                )}

                <View style={styles.list}>
                    {usuarios.map((item) => {
                        const editando = edicion?.id === item.id;
                        return (
                            <View key={item.id} style={styles.card}>
                                {editando ? (
                                    <View>
                                        <TextInput
                                            style={styles.inputEdit}
                                            value={edicion.nombre}
                                            onChangeText={nombre => setEdicion(prev => ({ ...prev, nombre }))}
                                            placeholder="Nombre"
                                            placeholderTextColor="#64748B"
                                        />
                                        <TextInput
                                            style={styles.inputEdit}
                                            value={edicion.correo}
                                            onChangeText={correo => setEdicion(prev => ({ ...prev, correo }))}
                                            placeholder="Correo"
                                            placeholderTextColor="#64748B"
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                        />
                                    </View>
                                ) : (
                                    <>
                                        <View style={styles.headerCard}>
                                            <Text style={styles.nombre}>{item.nombre}</Text>
                                            <Text style={[
                                                styles.estado,
                                                item.estado === 'Suspendido' && styles.suspendido
                                            ]}>
                                                {item.estado}
                                            </Text>
                                        </View>

                                        <Text style={styles.correo}>{item.correo}</Text>
                                    </>
                                )}

                                <View style={styles.rowBtns}>
                                    <Pressable style={styles.btnEditar} onPress={() => alternarEdicion(item)}>
                                        <Text style={styles.btnText}>{editando ? 'Guardar' : 'Editar'}</Text>
                                    </Pressable>

                                    <Pressable
                                        style={styles.btnBloquear}
                                        onPress={() => (editando ? setEdicion(null) : alternarBloqueo(item.id))}
                                    >
                                        <Text style={styles.btnTextBloquear}>
                                            {editando ? 'Cancelar' : item.estado === 'Suspendido' ? 'Desbloquear' : 'Bloquear'}
                                        </Text>
                                    </Pressable>
                                </View>
                            </View>
                        );
                    })}
                </View>

                <Pressable
                    style={styles.btnBack}
                    onPress={() => router.navigate('/DashboardAdmin')}
                >
                    <Text style={styles.btnBackText}>
                        Regresar al Panel
                    </Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    content: { padding: 20, paddingTop: 40 },
    badge: { color: '#818CF8', fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
    sub: { fontSize: 14, color: '#94A3B8', marginBottom: 20 },
    list: { gap: 12, marginBottom: 20 },
    card: { backgroundColor: '#1E293B', padding: 14, borderRadius: 8, borderColor: '#334155', borderWidth: 1, gap: 4 },
    headerCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    nombre: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
    estado: { fontSize: 12, color: '#4ADE80', fontWeight: 'bold' },
    suspendido: { color: '#F87171' },
    correo: { fontSize: 13, color: '#94A3B8', marginBottom: 8 },
    rowBtns: { flexDirection: 'row', gap: 10 },
    btnEditar: { flex: 1, backgroundColor: '#334155', padding: 8, borderRadius: 6, alignItems: 'center' },
    btnText: { color: '#CBD5E1', fontSize: 12, fontWeight: 'bold' },
    btnBloquear: { flex: 1, backgroundColor: '#7F1D1D', padding: 8, borderRadius: 6, alignItems: 'center' },
    btnTextBloquear: { color: '#FECACA', fontSize: 12, fontWeight: 'bold' },
    btnNext: { backgroundColor: '#4F46E5', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    btnNextText: { color: '#FFF', fontWeight: 'bold' },
    btnBack: { backgroundColor: 'transparent', borderColor: '#334155', borderWidth: 1, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    btnBackText: { color: '#94A3B8', fontWeight: 'bold' },
    inputEdit: { backgroundColor: '#0F172A', borderColor: '#334155', borderWidth: 1, borderRadius: 6, padding: 8, color: '#FFF', marginBottom: 6 },
    vacio: { color: '#94A3B8', textAlign: 'center', marginVertical: 10 },
    mensajeOk: { color: '#4ADE80', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
    mensajeError: { color: '#F87171', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
});
