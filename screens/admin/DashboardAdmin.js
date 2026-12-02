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
  obtenerResumenAdmin,
  obtenerSesion,
  cerrarSesion
} from '../../services/usuariosService';

const SECCIONES = [
  { nombre: 'Gestión de Usuarios', ruta: '/GestionUsuarios' },
  { nombre: 'Moderación de Cursos', ruta: '/ModeracionCursos' },
  { nombre: 'Reportes del Sistema', ruta: '/Reportes' },
  { nombre: 'Configuración de Créditos', ruta: '/ConfiguracionTokens' }
];

export default function DashboardAdmin() {
  const router = useRouter();
  const [resumen, setResumen] = useState({ metricas: [], actividad: [] });
  const [sesion, setSesion] = useState(null);

  useFocusEffect(
    useCallback(() => {
      obtenerResumenAdmin().then(setResumen);
      obtenerSesion().then(setSesion);
    }, [])
  );

  const salir = async () => {
    await cerrarSesion();
    router.replace('/InicioSesion');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.badge}>Panel de Control</Text>
        <Text style={styles.title}>Dashboard Admin</Text>
        <Text style={styles.sub}>
          {sesion ? `Hola, ${sesion.nombre}. ` : ''}Resumen global del estado de la plataforma.
        </Text>

        <View style={styles.grid}>
          {resumen.metricas.map((item) => (
            <View key={item.id} style={styles.metricCard}>
              <Text style={styles.metricTitle}>{item.titulo}</Text>
              <Text style={styles.metricValue}>{item.valor}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Actividad Reciente</Text>

        <View style={styles.activityBox}>
          {resumen.actividad.map((texto, index) => (
            <Text key={index} style={styles.activityText}>
              • {texto}
            </Text>
          ))}
        </View>

        <View style={styles.navMenu}>
          {SECCIONES.map(seccion => (
            <Pressable
              key={seccion.ruta}
              style={styles.navBtn}
              onPress={() => router.push(seccion.ruta)}
            >
              <Text style={styles.navBtnText}>{seccion.nombre}</Text>
            </Pressable>
          ))}

          <Pressable style={styles.btnBack} onPress={salir}>
            <Text style={styles.btnBackText}>
              Cerrar sesión
            </Text>
          </Pressable>
        </View>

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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  metricCard: { width: '48%', backgroundColor: '#1E293B', padding: 14, borderRadius: 8, borderColor: '#334155', borderWidth: 1 },
  metricTitle: { fontSize: 12, color: '#94A3B8', marginBottom: 6 },
  metricValue: { fontSize: 20, fontWeight: 'bold', color: '#818CF8' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#FFF', marginBottom: 10, marginTop: 10 },
  activityBox: { backgroundColor: '#1E293B', padding: 14, borderRadius: 8, borderColor: '#334155', borderWidth: 1, gap: 8 },
  activityText: { color: '#CBD5E1', fontSize: 13 },
  navMenu: { gap: 10, marginTop: 24 },
  navBtn: { backgroundColor: '#4F46E5', padding: 14, borderRadius: 8, alignItems: 'center' },
  navBtnText: { color: '#FFF', fontWeight: 'bold' },
  btnBack: { backgroundColor: 'transparent', borderColor: '#334155', borderWidth: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnBackText: { color: '#94A3B8', fontWeight: 'bold' },
});
