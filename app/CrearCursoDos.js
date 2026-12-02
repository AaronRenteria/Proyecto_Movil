import { useNavigation } from 'expo-router';
import CrearCursoDos from '../screens/usuario/CrearCursoDos';

export default function CrearCursoDosRuta() {
    const navigation = useNavigation();
    return <CrearCursoDos navigation={navigation} />;
}
