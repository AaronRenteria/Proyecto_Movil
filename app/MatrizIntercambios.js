import { useNavigation } from 'expo-router';
import MatrizIntercambios from '../screens/usuario/MatrizIntercambios';

export default function MatrizIntercambiosRuta() {
    const navigation = useNavigation();
    return <MatrizIntercambios navigation={navigation} />;
}
