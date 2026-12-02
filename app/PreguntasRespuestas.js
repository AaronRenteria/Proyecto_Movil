import { useNavigation } from 'expo-router';
import PreguntasRespuestas from '../screens/usuario/PreguntasRespuestas';

export default function PreguntasRespuestasRuta() {
    const navigation = useNavigation();
    return <PreguntasRespuestas navigation={navigation} />;
}
