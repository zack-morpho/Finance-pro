import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '../constants/typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { authService } from '../services/auth.service';
import { databaseService } from '../services/database.service';
import { recurringService } from '../services/recurring.service';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../constants/translations';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const router = useRouter();
    const { theme, toggleTheme, isDark } = useTheme();
    const { t, setLanguage, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [initializing, setInitializing] = useState(true);
    const [langModalVisible, setLangModalVisible] = useState(false);

    // Login form
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // Register form
    const [registerUsername, setRegisterUsername] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerFullName, setRegisterFullName] = useState('');

    useEffect(() => {
        initializeApp();
    }, []);

    const initializeApp = async () => {
        try {
            await databaseService.init();
            const isAuth = await authService.isAuthenticated();
            if (isAuth) {
                const userId = await authService.getCurrentUserId();
                if (userId) await recurringService.processRecurringExpenses(userId);

                const user = await authService.getCurrentUser();
                if (user && user.hasCompletedOnboarding === 0) {
                    router.replace('/onboarding');
                } else {
                    router.replace('/(tabs)/dashboard');
                }
            }
        } catch (error) {
            console.error('Initialization error:', error);
            Alert.alert(t('error'), 'Erreur d\'initialisation de l\'application');
        } finally {
            setInitializing(false);
        }
    };

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert(t('error'), 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            const user = await authService.login(username, password);
            if (user) {
                await recurringService.processRecurringExpenses(user.id);
                if (user.hasCompletedOnboarding === 0) {
                    router.replace('/onboarding');
                } else {
                    router.replace('/(tabs)/dashboard');
                }
            }
        } catch (error) {
            Alert.alert(t('error'), 'Nom d\'utilisateur ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!registerUsername || !registerEmail || !registerPassword || !registerFullName) {
            Alert.alert(t('error'), 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            const user = await authService.register(registerUsername, registerEmail, registerPassword, registerFullName);
            if (user) {
                router.replace('/onboarding');
            }
        } catch (error) {
            Alert.alert(t('error'), 'Nom d\'utilisateur ou email déjà utilisé');
        } finally {
            setLoading(false);
        }
    };

    const changeLanguage = async (lang: Language) => {
        await setLanguage(lang);
        setLangModalVisible(false);
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    if (initializing) {
        return (
            <View style={styles(Colors).container}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles(Colors).loadingText}>{t('loading')}</Text>
            </View>
        );
    }

    return (
        <View style={styles(Colors).container}>
            <LinearGradient
                colors={[Colors.primary, Colors.background]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 0.8 }}
            />

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    {/* Theme Toggle */}
                    <TouchableOpacity
                        style={[styles(Colors).topButton, isRTL ? { left: 24, right: undefined } : { right: 24, left: undefined }]}
                        onPress={toggleTheme}
                    >
                        <Ionicons
                            name={isDark ? 'sunny' : 'moon'}
                            size={24}
                            color={isDark ? Colors.text : Colors.primary}
                        />
                    </TouchableOpacity>

                    {/* Language Toggle */}
                    <TouchableOpacity
                        style={[styles(Colors).topButton, isRTL ? { right: 24, left: undefined } : { left: 24, right: undefined }]}
                        onPress={() => setLangModalVisible(true)}
                    >
                        <Ionicons
                            name="globe-outline"
                            size={24}
                            color={isDark ? Colors.text : Colors.primary}
                        />
                    </TouchableOpacity>

                    <ScrollView contentContainerStyle={styles(Colors).scrollContent} showsVerticalScrollIndicator={false}>
                        <View style={styles(Colors).header}>
                            <View style={styles(Colors).iconContainer}>
                                <Ionicons name="wallet" size={48} color={Colors.primary} />
                            </View>
                            <Text style={styles(Colors).title}>{t('app_name')}</Text>
                            <Text style={styles(Colors).subtitle}>
                                {t('welcome_subtitle')} ({t('welcome_title')})
                            </Text>
                        </View>

                        <View style={styles(Colors).formCard}>
                            <View style={[styles(Colors).tabContainer, alignStyle]}>
                                <TouchableOpacity
                                    style={[styles(Colors).tab, isLogin && styles(Colors).activeTab]}
                                    onPress={() => setIsLogin(true)}
                                >
                                    <Text style={[styles(Colors).tabText, isLogin && styles(Colors).activeTabText]}>{t('login')}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles(Colors).tab, !isLogin && styles(Colors).activeTab]}
                                    onPress={() => setIsLogin(false)}
                                >
                                    <Text style={[styles(Colors).tabText, !isLogin && styles(Colors).activeTabText]}>{t('register')}</Text>
                                </TouchableOpacity>
                            </View>

                            {isLogin ? (
                                <View style={styles(Colors).formContent}>
                                    <Input
                                        label={t('username')}
                                        value={username}
                                        onChangeText={setUsername}
                                        placeholder="Ex: jean.dupont"
                                        autoCapitalize="none"
                                        leftIcon="person-outline"
                                        style={textAlign}
                                    />
                                    <Input
                                        label={t('password')}
                                        value={password}
                                        onChangeText={setPassword}
                                        placeholder="• • • • • • • •"
                                        secureTextEntry={true}
                                        leftIcon="lock-closed-outline"
                                        style={textAlign}
                                    />
                                    <Button
                                        title={t('login_button')}
                                        onPress={handleLogin}
                                        loading={loading}
                                        style={styles(Colors).submitButton}
                                        leftIcon="log-in-outline"
                                    />
                                </View>
                            ) : (
                                <View style={styles(Colors).formContent}>
                                    <Input
                                        label={t('full_name')}
                                        value={registerFullName}
                                        onChangeText={setRegisterFullName}
                                        placeholder="Jean Dupont"
                                        leftIcon="person"
                                        style={textAlign}
                                    />
                                    <Input
                                        label={t('username')}
                                        value={registerUsername}
                                        onChangeText={setRegisterUsername}
                                        placeholder="jean.dupont"
                                        autoCapitalize="none"
                                        leftIcon="at"
                                        style={textAlign}
                                    />
                                    <Input
                                        label={t('email')}
                                        value={registerEmail}
                                        onChangeText={setRegisterEmail}
                                        placeholder="jean@example.com"
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        leftIcon="mail"
                                        style={textAlign}
                                    />
                                    <Input
                                        label={t('password')}
                                        value={registerPassword}
                                        onChangeText={setRegisterPassword}
                                        placeholder="• • • • • • • •"
                                        secureTextEntry={true}
                                        leftIcon="lock-closed"
                                        style={textAlign}
                                    />
                                    <Button
                                        title={t('register_button')}
                                        onPress={handleRegister}
                                        loading={loading}
                                        style={styles(Colors).submitButton}
                                        leftIcon="person-add"
                                    />
                                </View>
                            )}
                        </View>

                        <Text style={styles(Colors).footerText}>
                            © 2026 {t('app_name')} Inc.
                        </Text>
                    </ScrollView>

                    {/* Language Modal */}
                    <Modal visible={langModalVisible} transparent animationType="fade">
                        <TouchableOpacity
                            style={styles(Colors).modalOverlay}
                            activeOpacity={1}
                            onPress={() => setLangModalVisible(false)}
                        >
                            <View style={styles(Colors).modalContent}>
                                <Text style={styles(Colors).modalTitle}>{t('select_language')}</Text>
                                <View style={styles(Colors).langList}>
                                    <TouchableOpacity style={styles(Colors).langOption} onPress={() => changeLanguage('fr')}>
                                        <Text style={styles(Colors).langText}>Français 🇫🇷</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles(Colors).langOption} onPress={() => changeLanguage('en')}>
                                        <Text style={styles(Colors).langText}>English 🇺🇸</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles(Colors).langOption} onPress={() => changeLanguage('ar')}>
                                        <Text style={styles(Colors).langText}>العربية 🇲🇦</Text>
                                    </TouchableOpacity>
                                </View>
                                <Button title={t('close')} onPress={() => setLangModalVisible(false)} variant="outline" style={{ marginTop: Spacing.md }} />
                            </View>
                        </TouchableOpacity>
                    </Modal>

                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    topButton: {
        position: 'absolute',
        top: 20,
        zIndex: 10,
        padding: 12,
        borderRadius: 30,
        backgroundColor: Colors.surface,
        ...Shadows.md,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        paddingTop: 80,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        ...Shadows.lg,
        transform: [{ rotate: '-5deg' }]
    },
    title: {
        fontSize: 36,
        fontWeight: '800',
        color: Colors.textInverse,
        marginBottom: 8,
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
    },
    formCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        ...Shadows.xl,
        shadowColor: Colors.primary,
        shadowOpacity: 0.15,
    },
    tabContainer: {
        marginBottom: 30,
        backgroundColor: Colors.background,
        borderRadius: BorderRadius.lg,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: BorderRadius.md,
    },
    activeTab: {
        backgroundColor: Colors.surface,
        ...Shadows.sm,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    activeTabText: {
        color: Colors.primary,
        fontWeight: '700',
    },
    formContent: {
        gap: 4,
    },
    submitButton: {
        marginTop: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    loadingText: {
        marginTop: 20,
        fontSize: 16,
        color: Colors.textSecondary,
    },
    footerText: {
        textAlign: 'center',
        marginTop: 40,
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        width: '100%',
        maxWidth: 400,
        ...Shadows.xl,
    },
    modalTitle: {
        ...Typography.h3,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    langList: {
        gap: Spacing.sm,
    },
    langOption: {
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surfaceLight,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    langText: {
        ...Typography.bodyLarge,
        color: Colors.text,
        fontWeight: '500',
    }
});
