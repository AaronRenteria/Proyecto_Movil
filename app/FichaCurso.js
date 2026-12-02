import { useNavigation } from 'expo-router';
import FichaCurso from '../screens/usuario/FichaCurso';

export default function FichaCursoRuta() {
    const navigation = useNavigation();
    return <FichaCurso navigation={navigation} />;
}
