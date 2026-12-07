import { StyleSheet } from 'react-native';
export default StyleSheet.create({
    avatar: { alignItems: 'center', padding: 16, backgroundColor: '#1e293b', borderRadius: 12 },
    root: {
        flex: 1,
        backgroundColor: '#0f172a'
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#fff'
    },
    text: {
        color: '#e2e8f0',
        fontSize: 16,
        marginVertical: 4
    },
    card: {
        padding: 14,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        gap: 6
    },
    input: {
        backgroundColor: '#263449',
        color: '#fff',
        padding: 13,
        borderRadius: 8,
        marginVertical: 5
    },
    btn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
        backgroundColor: '#5145d9',
        padding: 12,
        borderRadius: 8,
        marginVertical: 4
    },
    bt: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: '600'
    }
});
