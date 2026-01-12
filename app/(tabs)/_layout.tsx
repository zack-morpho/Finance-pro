import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Themes } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function TabLayout() {
    const { theme } = useTheme();
    const { t } = useLanguage();
    const Colors = Themes[theme];

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopColor: Colors.border,
                },
                headerStyle: {
                    backgroundColor: Colors.surface,
                },
                headerTintColor: Colors.text,
            }}
        >
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: t('nav_dashboard'),
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="salaries"
                options={{
                    title: t('nav_salaries'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="wallet" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="expenses"
                options={{
                    title: t('nav_expenses'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="receipt" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="recurring"
                options={{
                    title: t('nav_recurring'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="repeat" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="budgets"
                options={{
                    title: t('nav_budgets'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="pie-chart" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="savings"
                options={{
                    title: t('nav_savings'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="trophy" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: t('nav_profile'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
