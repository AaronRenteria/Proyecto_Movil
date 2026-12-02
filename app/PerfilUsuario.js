import { useNavigation } from 'expo-router';
import PerfilUsuario from '../screens/usuario/PerfilUsuario';

export default function PerfilUsuarioRuta() {
    const navigation = useNavigation();
    return <PerfilUsuario navigation={navigation} />;
}
