import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    TouchableOpacity,
    Modal,
    ActivityIndicator,
    I18nManager
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { authService } from '../../services/auth.service';
import { exportService } from '../../services/export.service';
import { expenseService } from '../../services/expense.service';
import { salaryService } from '../../services/salary.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserProfile } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();
    const { t, language, setLanguage, isRTL } = useLanguage();
    const Colors = Themes[theme];
    const isDark = theme === 'dark';

    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');

    // Feature States
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [langModalVisible, setLangModalVisible] = useState(false);

    // Password Modal
    const [pwdModalVisible, setPwdModalVisible] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    useEffect(() => {
        loadProfile();
        loadSettings();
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

    const loadSettings = async () => {
        const notif = await AsyncStorage.getItem('budget_reminders');
        setNotificationsEnabled(notif === 'true');
    };

    const handleUpdateProfile = async () => {
        if (!fullName || !email) {
            Alert.alert(t('error_update'), 'Veuillez remplir tous les champs');
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await authService.updateProfile(user.id, fullName, email);
            Alert.alert('Succès', t('success_update'));
            setIsEditing(false);
            loadProfile();
        } catch (error) {
            Alert.alert('Erreur', t('error_update'));
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!newPassword || !confirmPassword) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await authService.updatePassword(user.id, newPassword);
            Alert.alert('Succès', 'Mot de passe modifié avec succès');
            setPwdModalVisible(false);
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de modifier le mot de passe');
        } finally {
            setLoading(false);
        }
    };

    const toggleNotifications = async () => {
        const newValue = !notificationsEnabled;
        setNotificationsEnabled(newValue);
        await AsyncStorage.setItem('budget_reminders', newValue.toString());

        if (newValue) {
            Alert.alert(t('notifications_on'), t('budget_reminder'));
        } else {
            Alert.alert(t('notifications_off'));
        }
    };

    const handleExportData = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const currentMonth = new Date().toISOString().slice(0, 7);
            const [expenses, salary, summaryTotal] = await Promise.all([
                expenseService.getExpensesByMonth(user.id, currentMonth),
                salaryService.getCurrentMonthSalary(user.id),
                expenseService.getTotalExpensesForMonth(user.id, currentMonth)
            ]);

            const summary = {
                month: currentMonth,
                totalSalary: salary?.netSalary || 0,
                totalExpenses: summaryTotal,
                balance: (salary?.netSalary || 0) - summaryTotal,
                expensesByCategory: [] // Not used in current PDF export
            };

            await exportService.exportToPDF(
                summary,
                expenses,
                `Releve_${currentMonth}`,
                user.fullName,
                t('app_name')
            );
        } catch (error) {
            Alert.alert('Erreur', 'L\'export a échoué');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            t('delete_account'),
            t('warning_delete'),
            [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('confirm_delete'),
                    style: 'destructive',
                    onPress: async () => {
                        if (!user) return;
                        try {
                            await authService.deleteAccount(user.id);
                            router.replace('/');
                        } catch (error) {
                            Alert.alert('Erreur', 'Impossible de supprimer le compte');
                        }
                    },
                },
            ]
        );
    };

    const handleLogout = () => {
        Alert.alert(
            t('logout'),
            'Voulez-vous vraiment vous déconnecter ?',
            [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('logout'),
                    style: 'destructive',
                    onPress: async () => {
                        await authService.logout();
                        router.replace('/');
                    },
                },
            ]
        );
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : {};
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container} edges={['top']}>
            <KeyboardAvoider style={{ flex: 1 }}>
                <ScrollView
                    style={styles(Colors).scrollView}
                    contentContainerStyle={styles(Colors).content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Premium Header Card */}
                    <View style={styles(Colors).headerCard}>
                        <View style={styles(Colors).headerGradient}>
                            <View style={styles(Colors).avatarWrapper}>
                                <View style={styles(Colors).avatar}>
                                    <Text style={styles(Colors).avatarText}>
                                        {user?.fullName.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles(Colors).onlineBadge} />
                            </View>

                            <Text style={styles(Colors).userName}>{user?.fullName}</Text>
                            <Text style={styles(Colors).userHandle}>@{user?.username}</Text>

                            <View style={[styles(Colors).emailBadge, alignStyle]}>
                                <Ionicons name="mail" size={14} color={Colors.primary} />
                                <Text style={styles(Colors).emailText}>{user?.email}</Text>
                            </View>
                        </View>

                        <View style={[styles(Colors).statsRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            <View style={styles(Colors).statItem}>
                                <Text style={styles(Colors).statValue}>12</Text>
                                <Text style={styles(Colors).statLabel}>{t('months_active')}</Text>
                            </View>
                            <View style={styles(Colors).statDivider} />
                            <View style={styles(Colors).statItem}>
                                <Text style={styles(Colors).statValue}>156</Text>
                                <Text style={styles(Colors).statLabel}>{t('transactions')}</Text>
                            </View>
                            <View style={styles(Colors).statDivider} />
                            <View style={styles(Colors).statItem}>
                                <Text style={styles(Colors).statValue}>8</Text>
                                <Text style={styles(Colors).statLabel}>{t('budgets')}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Account Section */}
                    <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('account')}</Text>
                    <Card>
                        {!isEditing ? (
                            <>
                                <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={() => setIsEditing(true)}>
                                    <View style={[styles(Colors).menuLeft, alignStyle]}>
                                        <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.primary + '15' }]}>
                                            <Ionicons name="person" size={20} color={Colors.primary} />
                                        </View>
                                        <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                            <Text style={[styles(Colors).menuLabel, textAlign]}>{t('edit_profile')}</Text>
                                            <Text style={[styles(Colors).menuValue, textAlign]}>Nom, email</Text>
                                        </View>
                                    </View>
                                    <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={Colors.textTertiary} />
                                </TouchableOpacity>

                                <View style={styles(Colors).menuDivider} />

                                <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={() => setPwdModalVisible(true)}>
                                    <View style={[styles(Colors).menuLeft, alignStyle]}>
                                        <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.warning + '15' }]}>
                                            <Ionicons name="lock-closed" size={20} color={Colors.warning} />
                                        </View>
                                        <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                            <Text style={[styles(Colors).menuLabel, textAlign]}>{t('security')}</Text>
                                            <Text style={[styles(Colors).menuValue, textAlign]}>{t('change_password')}</Text>
                                        </View>
                                    </View>
                                    <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={Colors.textTertiary} />
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <Input
                                    label="Nom complet"
                                    value={fullName}
                                    onChangeText={setFullName}
                                    placeholder="Votre nom"
                                />
                                <Input
                                    label="Email"
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="votre@email.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    style={textAlign}
                                />
                                <View style={[styles(Colors).editButtons, alignStyle]}>
                                    <Button
                                        title={t('cancel')}
                                        onPress={() => { setIsEditing(false); loadProfile(); }}
                                        variant="outline"
                                        style={{ flex: 1, marginHorizontal: Spacing.sm }}
                                    />
                                    <Button
                                        title={t('save')}
                                        onPress={handleUpdateProfile}
                                        loading={loading}
                                        style={{ flex: 1 }}
                                    />
                                </View>
                            </>
                        )}
                    </Card>

                    {/* Preferences Section */}
                    <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('preferences')}</Text>
                    <Card>
                        <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={() => setLangModalVisible(true)}>
                            <View style={[styles(Colors).menuLeft, alignStyle]}>
                                <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.primary + '15' }]}>
                                    <Ionicons name="globe-outline" size={20} color={Colors.primary} />
                                </View>
                                <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                    <Text style={[styles(Colors).menuLabel, textAlign]}>{t('language')}</Text>
                                    <Text style={[styles(Colors).menuValue, textAlign]}>
                                        {language === 'fr' ? 'Français' : language === 'en' ? 'English' : 'العربية'}
                                    </Text>
                                </View>
                            </View>
                            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={Colors.textTertiary} />
                        </TouchableOpacity>

                        <View style={styles(Colors).menuDivider} />

                        <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={toggleTheme}>
                            <View style={[styles(Colors).menuLeft, alignStyle]}>
                                <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.info + '15' }]}>
                                    <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={Colors.info} />
                                </View>
                                <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                    <Text style={[styles(Colors).menuLabel, textAlign]}>{t('appearance')}</Text>
                                    <Text style={[styles(Colors).menuValue, textAlign]}>{isDark ? t('dark_mode') : t('light_mode')}</Text>
                                </View>
                            </View>
                            <View style={styles(Colors).toggleSwitch}>
                                <View style={[styles(Colors).toggleThumb, isDark && styles(Colors).toggleThumbActive]} />
                            </View>
                        </TouchableOpacity>

                        <View style={styles(Colors).menuDivider} />

                        <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={toggleNotifications}>
                            <View style={[styles(Colors).menuLeft, alignStyle]}>
                                <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.success + '15' }]}>
                                    <Ionicons name="notifications" size={20} color={Colors.success} />
                                </View>
                                <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                    <Text style={[styles(Colors).menuLabel, textAlign]}>{t('notifications')}</Text>
                                    <Text style={[styles(Colors).menuValue, textAlign]}>{t('budget_reminder')}</Text>
                                </View>
                            </View>
                            <View style={styles(Colors).toggleSwitch}>
                                <View style={[styles(Colors).toggleThumb, notificationsEnabled && styles(Colors).toggleThumbActive]} />
                            </View>
                        </TouchableOpacity>
                    </Card>

                    {/* Data Section */}
                    <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('data')}</Text>
                    <Card>
                        <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={handleExportData}>
                            <View style={[styles(Colors).menuLeft, alignStyle]}>
                                <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.secondary + '15' }]}>
                                    <Ionicons name="download" size={20} color={Colors.secondary} />
                                </View>
                                <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                    <Text style={[styles(Colors).menuLabel, textAlign]}>{t('export_data')}</Text>
                                    <Text style={[styles(Colors).menuValue, textAlign]}>PDF</Text>
                                </View>
                            </View>
                            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={Colors.textTertiary} />
                        </TouchableOpacity>

                        <View style={styles(Colors).menuDivider} />

                        <TouchableOpacity style={[styles(Colors).menuItem, alignStyle]} onPress={handleDeleteAccount}>
                            <View style={[styles(Colors).menuLeft, alignStyle]}>
                                <View style={[styles(Colors).menuIcon, { backgroundColor: Colors.error + '15' }]}>
                                    <Ionicons name="trash" size={20} color={Colors.error} />
                                </View>
                                <View style={isRTL ? { marginRight: Spacing.md } : {}}>
                                    <Text style={[styles(Colors).menuLabel, textAlign]}>{t('delete_account')}</Text>
                                    <Text style={[styles(Colors).menuValue, textAlign]}>{t('action_irreversible')}</Text>
                                </View>
                            </View>
                            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={Colors.textTertiary} />
                        </TouchableOpacity>
                    </Card>

                    {/* Logout Button */}
                    <View style={styles(Colors).logoutSection}>
                        <Button
                            title={t('logout')}
                            onPress={handleLogout}
                            variant="danger"
                            leftIcon="log-out-outline"
                        />
                    </View>

                    <Text style={styles(Colors).version}>{t('version')} 1.0.0</Text>
                </ScrollView>
            </KeyboardAvoider>

            {/* Password Modal */}
            <Modal visible={pwdModalVisible} animationType="fade" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>{t('change_password')}</Text>
                            <TouchableOpacity onPress={() => setPwdModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Input
                            label="Nouveau mot de passe"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                            placeholder="********"
                        />
                        <Input
                            label="Confirmer le mot de passe"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            placeholder="********"
                        />

                        <Button
                            title={t('save')}
                            onPress={handleChangePassword}
                            loading={loading}
                            style={{ marginTop: Spacing.md }}
                        />
                    </View>
                </KeyboardAvoider>
            </Modal>

            {/* Language Selection Modal */}
            <Modal visible={langModalVisible} animationType="fade" transparent>
                <View style={styles(Colors).modalOverlay}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>{t('select_language')}</Text>
                            <TouchableOpacity onPress={() => setLangModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={{ gap: Spacing.sm }}>
                            {[
                                { code: 'fr', label: 'Français', sub: 'French' },
                                { code: 'en', label: 'English', sub: 'Anglais' },
                                { code: 'ar', label: 'العربية', sub: 'Arabic' }
                            ].map((langItem) => (
                                <TouchableOpacity
                                    key={langItem.code}
                                    style={[
                                        styles(Colors).langOption,
                                        language === langItem.code && styles(Colors).langOptionSelected
                                    ]}
                                    onPress={() => {
                                        setLanguage(langItem.code as any);
                                        setLangModalVisible(false);
                                    }}
                                >
                                    <View>
                                        <Text style={[styles(Colors).langLabel, language === langItem.code && { color: Colors.primary }]}>
                                            {langItem.label}
                                        </Text>
                                        <Text style={styles(Colors).langSub}>
                                            {langItem.sub}
                                        </Text>
                                    </View>
                                    {language === langItem.code && (
                                        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: Spacing.md,
        paddingBottom: 40,
    },
    // Header Card
    headerCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
        ...Shadows.lg,
        elevation: 4,
    },
    headerGradient: {
        backgroundColor: Colors.primary,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
        alignItems: 'center',
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: Spacing.md,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    avatarText: {
        fontSize: 42,
        fontWeight: '700',
        color: Colors.primary,
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: Colors.success,
        borderWidth: 3,
        borderColor: Colors.primary,
    },
    userName: {
        ...Typography.h2,
        color: Colors.textInverse,
        marginBottom: 4,
    },
    userHandle: {
        ...Typography.body,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: Spacing.md,
    },
    emailBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        gap: Spacing.sm,
    },
    emailText: {
        ...Typography.bodySmall,
        color: Colors.text,
    },
    statsRow: {
        flexDirection: 'row',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        ...Typography.number,
        color: Colors.text,
        marginBottom: 4,
    },
    statLabel: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    statDivider: {
        width: 1,
        backgroundColor: Colors.border,
    },
    // Sections
    sectionTitle: {
        ...Typography.caption,
        color: Colors.textSecondary,
        marginBottom: Spacing.sm,
        marginTop: Spacing.sm,
        paddingHorizontal: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    // Menu Items
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    menuIcon: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuLabel: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
    },
    menuValue: {
        ...Typography.bodySmall,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    menuDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: Spacing.xs,
        marginLeft: 60,
    },
    // Toggle Switch
    toggleSwitch: {
        width: 50,
        height: 30,
        borderRadius: 15,
        backgroundColor: Colors.surfaceLight,
        padding: 2,
        justifyContent: 'center',
    },
    toggleThumb: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: Colors.textTertiary,
    },
    toggleThumbActive: {
        alignSelf: 'flex-end',
        backgroundColor: Colors.primary,
    },
    // Edit Buttons
    editButtons: {
        flexDirection: 'row',
        marginTop: Spacing.sm,
    },
    // Logout
    logoutSection: {
        marginTop: Spacing.lg,
    },
    version: {
        ...Typography.caption,
        color: Colors.textTertiary,
        textAlign: 'center',
        marginTop: Spacing.lg,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        ...Shadows.xl,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    modalTitle: {
        ...Typography.h3,
        color: Colors.text,
    },
    // Lang Options
    langOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.md,
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    langOptionSelected: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '15',
    },
    langLabel: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
    },
    langSub: {
        ...Typography.caption,
        color: Colors.textSecondary,
    }
});
