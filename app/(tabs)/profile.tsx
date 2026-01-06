import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { authService } from '../../services/auth.service';
import { Colors } from '../../constants/colors';
import { UserProfile } from '../../types';

export default function ProfileScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<UserProfile | null>(null);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const currentUser = await authService.getCurrentUser();
            if (currentUser) {
                setUser(currentUser);
                setFullName(currentUser.fullName);
                setEmail(currentUser.email);
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const handleUpdateProfile = async () => {
        if (!fullName || !email) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await authService.updateProfile(user.id, fullName, email);
            Alert.alert('Succès', 'Profil mis à jour avec succès');
            loadProfile();
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de mettre à jour le profil');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Déconnexion',
            'Voulez-vous vraiment vous déconnecter ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Déconnexion',
                    style: 'destructive',
                    onPress: async () => {
                        await authService.logout();
                        router.replace('/');
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* User Info Card */}
            <Card style={styles.userCard}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user?.fullName.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                </View>
                <Text style={styles.username}>@{user?.username}</Text>
            </Card>

            {/* Edit Profile */}
            <Card>
                <Text style={styles.cardTitle}>Modifier le profil</Text>

                <Input
                    label="Nom complet"
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Votre nom complet"
                />

                <Input
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="votre@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Button
                    title="Mettre à jour"
                    onPress={handleUpdateProfile}
                    loading={loading}
                />
            </Card>

            {/* App Info */}
            <Card>
                <Text style={styles.cardTitle}>À propos</Text>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Version</Text>
                    <Text style={styles.infoValue}>1.0.0</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Développé avec</Text>
                    <Text style={styles.infoValue}>React Native & Expo</Text>
                </View>
            </Card>

            {/* Logout Button */}
            <Button
                title="Se déconnecter"
                onPress={handleLogout}
                variant="danger"
                style={styles.logoutButton}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        padding: 16,
    },
    userCard: {
        alignItems: 'center',
    },
    avatarContainer: {
        marginBottom: 12,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 32,
        fontWeight: 700,
        color: '#FFFFFF',
    },
    username: {
        fontSize: 16,
        color: Colors.textSecondary,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 700,
        color: Colors.text,
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
    },
    infoLabel: {
        fontSize: 15,
        color: Colors.textSecondary,
    },
    infoValue: {
        fontSize: 15,
        fontWeight: 600,
        color: Colors.text,
    },
    logoutButton: {
        marginTop: 8,
        marginBottom: 32,
    },
});
