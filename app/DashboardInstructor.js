import { useNavigation } from 'expo-router';
import DashboardInstructor from '../screens/usuario/DashboardInstructor';

export default function DashboardInstructorRuta() {
    const navigation = useNavigation();
    return <DashboardInstructor navigation={navigation} />;
}
