import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import estilos from './estilos';
const iconos = { 'Mis habilidades': 'construct-outline', 'Intereses': 'sparkles-outline', 'Billetera': 'wallet-outline', 'Favoritos': 'heart-outline', 'Historial': 'time-outline', 'Mis publicaciones': 'book-outline', 'Configuración': 'settings-outline', 'Cerrar sesión': 'log-out-outline', '← Regresar': 'arrow-back', 'Enviar pregunta': 'send-outline', 'Responder': 'chatbubble-outline' };
function boton(t, fn) {
    return <Pressable key={t} style={estilos.btn} onPress={fn}>{iconos[t] && <Ionicons name={iconos[t]} size={21} color='#fff'/>}<Text style={estilos.bt}>{t}</Text></Pressable>;
}
function tarjeta(key, children) {
    return <View key={key} style={estilos.card}>{children}</View>;
}
function texto(t) {
    return <Text style={estilos.text}>{t}</Text>;
}
function creditos(m) {
    return String(Number((m / 60).toFixed(2))) + ' cr.';
}
export { boton, tarjeta, texto, creditos };
