import { useNavigation } from 'expo-router';
import MiBiblioteca from '../screens/usuario/MiBiblioteca';

export default function MiBibliotecaRuta() {
    const navigation = useNavigation();
    return <MiBiblioteca navigation={navigation} />;
}
