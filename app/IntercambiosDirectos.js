import { useNavigation } from 'expo-router';
import IntercambiosDirectos from '../screens/usuario/IntercambiosDirectos';

export default function IntercambiosDirectosRuta() {
    const navigation = useNavigation();
    return <IntercambiosDirectos navigation={navigation} />;
}
