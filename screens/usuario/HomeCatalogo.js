import React from 'react';
import {
    SafeAreaView,
    FlatList,
    ScrollView,
    View,
    Text,
    Pressable,
    StyleSheet
} from 'react-native';

const categorias = [
    { id: '1', nombre: 'Python' },
    { id: '2', nombre: 'JavaScript' },
    { id: '3', nombre: 'Java' },
    { id: '4', nombre: 'C++' },
    { id: '5', nombre: 'C#' },
    { id: '6', nombre: 'XAMPP' },
];

const cursos = [
    { id: '1', sigla: 'Py', titulo: 'Python: resuelve tus dudas', instructor: 'Mateo Ruiz', duracion: '60 min', creditos: 30 },
    { id: '2', sigla: 'Ja', titulo: 'Java: tu primer proyecto', instructor: 'Diego Martín', duracion: '90 min', creditos: 35 },
    { id: '3', sigla: 'JS', titulo: 'Mentoría de JavaScript', instructor: 'Ana López', duracion: '60 min', creditos: 25 },
    { id: '4', sigla: 'C#', titulo: 'Primeros pasos con C#', instructor: 'Diego Martín', duracion: '45 min', creditos: 30 },
];

export default function HomeCatalogo({ navigation }) {
    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={cursos}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View>
                        <Text style={styles.title}>Hola, Lucía</Text>
                        <Text style={styles.sub}>
                            ¿Qué quieres aprender hoy?
                        </Text>

                        <View style={styles.creditCard}>
                            <Text style={styles.creditLabel}>
                                Tus créditos disponibles
                            </Text>
                            <Text style={styles.creditValue}>
                                120 créditos
                            </Text>
                            <Text style={styles.creditDescription}>
                                Disponibles para intercambiar por cursos
                            </Text>
                        </View>

                        <View style={styles.sectionHeader}>
                            <Text style={styles.section}>
                                Explora por categoría
                            </Text>
                            <Text style={styles.seeMore}>Ver todas</Text>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categories}
                        >
                            {categorias.map(item => (
                                <Pressable key={item.id} style={styles.catChip}>
                                    <Text style={styles.catText}>
                                        {item.nombre}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>

                        <View style={styles.coursesHeader}>
                            <Text style={styles.section}>
                                Cursos disponibles
                            </Text>
                            <Text style={styles.courseCount}>
                                4 cursos
                            </Text>
                        </View>
                    </View>
                }
                renderItem={({ item }) => (
                    <Pressable style={styles.card}>
                        <View style={styles.thumb}>
                            <Text style={styles.thumbText}>
                                {item.sigla}
                            </Text>
                        </View>

                        <View style={styles.cardInfo}>
                            <Text style={styles.cardTitle}>
                                {item.titulo}
                            </Text>
                            <Text style={styles.cardSub}>
                                {item.instructor}
                            </Text>
                            <Text style={styles.duration}>
                                {item.duracion}
                            </Text>
                        </View>

                        <View style={styles.priceContainer}>
                            <Text style={styles.price}>
                                {item.creditos}
                            </Text>
                            <Text style={styles.creditUnit}>créditos</Text>
                        </View>
                    </Pressable>
                )}
                ItemSeparatorComponent={() => (
                    <View style={{ height: 12 }} />
                )}
                ListFooterComponent={
                    <View style={styles.navigationButtons}>
                        <Pressable
                            style={styles.btnBack}
                            onPress={() => navigation.navigate('Inicios')}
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
        paddingTop: 30,
        paddingBottom: 35
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#FFFFFF'
    },
    sub: {
        fontSize: 14,
        color: '#94A3B8',
        marginTop: 5,
        marginBottom: 22
    },
    creditCard: {
        backgroundColor: '#4F46E5',
        borderRadius: 10,
        padding: 20,
        marginBottom: 25
    },
    creditLabel: {
        color: '#E0E7FF',
        fontSize: 13
    },
    creditValue: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 7
    },
    creditDescription: {
        color: '#C7D2FE',
        fontSize: 11,
        marginTop: 5
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
    },
    section: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold'
    },
    seeMore: {
        color: '#818CF8',
        fontSize: 12
    },
    categories: {
        gap: 9,
        paddingBottom: 5
    },
    catChip: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 20,
        paddingVertical: 9,
        paddingHorizontal: 16
    },
    catText: {
        color: '#CBD5E1',
        fontWeight: '600',
        fontSize: 12
    },
    coursesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 25,
        marginBottom: 14
    },
    courseCount: {
        color: '#94A3B8',
        fontSize: 11
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 10,
        padding: 13
    },
    thumb: {
        width: 50,
        height: 50,
        borderRadius: 9,
        backgroundColor: '#334155',
        alignItems: 'center',
        justifyContent: 'center'
    },
    thumbText: {
        color: '#818CF8',
        fontWeight: 'bold',
        fontSize: 17
    },
    cardInfo: {
        flex: 1
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    },
    cardSub: {
        color: '#CBD5E1',
        fontSize: 11,
        marginTop: 5
    },
    duration: {
        color: '#94A3B8',
        fontSize: 10,
        marginTop: 4
    },
    priceContainer: {
        alignItems: 'flex-end'
    },
    price: {
        color: '#34D399',
        fontWeight: 'bold',
        fontSize: 13
    },
    creditUnit: {
        color: '#94A3B8',
        fontSize: 9,
        marginTop: 3
    },
    navigationButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 25
    },
    btnBack: {
        flex: 1,
        backgroundColor: '#334155',
        padding: 14,
        borderRadius: 9,
        alignItems: 'center'
    },
    btnNext: {
        flex: 1,
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 9,
        alignItems: 'center'
    },
    btnText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    }
});