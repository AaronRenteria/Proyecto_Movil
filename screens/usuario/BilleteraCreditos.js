import React, { useCallback, useState } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import {
    SafeAreaView,
    SectionList,
    View,
    Text,
    Pressable,
    StyleSheet
} from 'react-native';
import { obtenerBilletera } from '../../services/usuariosService';

export default function BilleteraCreditos() {
    const router = useRouter();
    const [billetera, setBilletera] = useState({ saldo: 0, secciones: [] });

    useFocusEffect(
        useCallback(() => {
            obtenerBilletera().then(setBilletera);
        }, [])
    );

    return (
        <SafeAreaView style={styles.container}>
            <SectionList
                sections={billetera.secciones}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View>
                        <Text style={styles.title}>Mi billetera</Text>
                        <Text style={styles.sub}>
                            Consulta los créditos que ganaste y gastaste.
                        </Text>

                        <View style={styles.balanceCard}>
                            <Text style={styles.balanceLabel}>Créditos disponibles</Text>
                            <Text style={styles.balanceValue}>{billetera.saldo} créditos</Text>
                        </View>
                    </View>
                }
                renderSectionHeader={({ section }) => (
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                )}
                renderItem={({ item }) => (
                    <View style={styles.row}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle}>{item.titulo}</Text>
                            <Text style={styles.rowDate}>{item.fecha}</Text>
                        </View>

                        <Text style={item.tipo === 'ganado' ? styles.plus : styles.minus}>
                            {item.tipo === 'ganado' ? '+' : '-'}{item.cantidad} cr.
                        </Text>
                    </View>
                )}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                ListFooterComponent={
                    <View>
                        <Pressable
                            style={styles.btnNext}
                            onPress={() => router.push('/ConfirmacionIntercambio')}
                        >
                            <Text style={styles.btnNextText}>
                                Canjear créditos
                            </Text>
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
                }
            />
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
        paddingTop: 40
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
    balanceCard: {
        backgroundColor: '#4F46E5',
        borderRadius: 8,
        padding: 20,
        marginBottom: 10
    },
    balanceLabel: {
        color: '#E0E7FF',
        fontSize: 14
    },
    balanceValue: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 4
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 10
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 12
    },
    rowTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600'
    },
    rowDate: {
        color: '#94A3B8',
        fontSize: 12,
        marginTop: 2
    },
    plus: {
        color: '#34D399',
        fontSize: 15,
        fontWeight: 'bold'
    },
    minus: {
        color: '#F87171',
        fontSize: 15,
        fontWeight: 'bold'
    },
    btnNext: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 24
    },
    btnNextText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14
    },
    btnBack: {
        backgroundColor: '#334155',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20
    },
    btnBackText: {
        color: '#CBD5E1',
        fontWeight: 'bold',
        fontSize: 14
    }
});