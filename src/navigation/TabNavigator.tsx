import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, Moon, Utensils, Brain } from 'lucide-react-native';

import DashboardScreen from '../screens/DashboardScreen';
import SleepScreen from '../screens/SleepScreen';
import MealScreen from '../screens/MealScreen';
import CoachScreen from '../screens/CoachScreen';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopColor: '#f1f5f9',
                },
                tabBarActiveTintColor: '#0f172a',
                tabBarInactiveTintColor: '#94a3b8',
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />
                }}
            />
            <Tab.Screen
                name="Sleep"
                component={SleepScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Moon size={size} color={color} />
                }}
            />
            <Tab.Screen
                name="Meals"
                component={MealScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Utensils size={size} color={color} />
                }}
            />
            <Tab.Screen
                name="Coach"
                component={CoachScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Brain size={size} color={color} />
                }}
            />
        </Tab.Navigator>
    );
}
