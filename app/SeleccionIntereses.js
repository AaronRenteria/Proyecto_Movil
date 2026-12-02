import { useNavigation } from 'expo-router';
import SeleccionIntereses from '../screens/usuario/SeleccionIntereses';

export default function SeleccionInteresesRuta() {
    const navigation = useNavigation();
    return <SeleccionIntereses navigation={navigation} />;
}
