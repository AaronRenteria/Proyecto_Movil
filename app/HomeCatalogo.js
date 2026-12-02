import { useNavigation } from 'expo-router';
import HomeCatalogo from '../screens/usuario/HomeCatalogo';

export default function HomeCatalogoRuta() {
    const navigation = useNavigation();
    return <HomeCatalogo navigation={navigation} />;
}
