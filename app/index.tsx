import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { authService } from '../services/auth.service';
import { databaseService } from '../services/database.service';
import { Colors } from '../constants/colors';

export default function LoginScreen() {
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [initializing, setInitializing] = useState(true);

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
                router.replace('/(tabs)/dashboard');
            }
        } catch (error) {
            console.error('Initialization error:', error);
            Alert.alert('Erreur', 'Erreur d\'initialisation de l\'application');
        } finally {
            setInitializing(false);
        }
    };

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            await authService.login(username, password);
            router.replace('/(tabs)/dashboard');
        } catch (error) {
            Alert.alert('Erreur', 'Nom d\'utilisateur ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!registerUsername || !registerEmail || !registerPassword || !registerFullName) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            await authService.register(registerUsername, registerEmail, registerPassword, registerFullName);
            router.replace('/(tabs)/dashboard');
        } catch (error) {
            Alert.alert('Erreur', 'Nom d\'utilisateur ou email déjà utilisé');
        } finally {
            setLoading(false);
        }
    };

    if (initializing) {
        return (
            <View style={styles.container}>
                <Text style={styles.loadingText}>Chargement...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>💰 Gestion Financière</Text>
                    <Text style={styles.subtitle}>
                        Gérez votre salaire et vos dépenses facilement
                    </Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.tabContainer}>
                        <Button
                            title="Connexion"
                            onPress={() => setIsLogin(true)}
                            variant={isLogin ? 'primary' : 'outline'}
                            style={styles.tab}
                        />
                        <Button
                            title="Inscription"
                            onPress={() => setIsLogin(false)}
                            variant={!isLogin ? 'primary' : 'outline'}
                            style={styles.tab}
                        />
                    </View>

                    {isLogin ? (
                        <>
                            <Input
                                label="Nom d'utilisateur"
                                value={username}
                                onChangeText={setUsername}
                                placeholder="Entrez votre nom d'utilisateur"
                                autoCapitalize="none"
                            />
                            <Input
                                label="Mot de passe"
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Entrez votre mot de passe"
                                secureTextEntry={true}
                            />
                            <Button
                                title="Se connecter"
                                onPress={handleLogin}
                                loading={loading}
                                style={styles.submitButton}
                            />
                        </>
                    ) : (
                        <>
                            <Input
                                label="Nom complet"
                                value={registerFullName}
                                onChangeText={setRegisterFullName}
                                placeholder="Entrez votre nom complet"
                            />
                            <Input
                                label="Nom d'utilisateur"
                                value={registerUsername}
                                onChangeText={setRegisterUsername}
                                placeholder="Choisissez un nom d'utilisateur"
                                autoCapitalize="none"
                            />
                            <Input
                                label="Email"
                                value={registerEmail}
                                onChangeText={setRegisterEmail}
                                placeholder="Entrez votre email"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                            <Input
                                label="Mot de passe"
                                value={registerPassword}
                                onChangeText={setRegisterPassword}
                                placeholder="Choisissez un mot de passe"
                                secureTextEntry={true}
                            />
                            <Button
                                title="S'inscrire"
                                onPress={handleRegister}
                                loading={loading}
                                style={styles.submitButton}
                            />
                        </>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 700,
        color: Colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    tabContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    tab: {
        flex: 1,
    },
    submitButton: {
        marginTop: 8,
    },
    loadingText: {
        fontSize: 18,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
});
