import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/Button';
import { authService } from '../services/auth.service';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export default function OnboardingScreen() {
    const router = useRouter();
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [confirmed, setConfirmed] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        if (!confirmed) return;

        setLoading(true);
        try {
            const user = await authService.getCurrentUser();
            if (user) {
                await authService.completeOnboarding(user.id);
                router.replace('/(tabs)/dashboard');
            }
        } catch (error) {
            console.error('Onboarding confirmation error:', error);
        } finally {
            setLoading(false);
        }
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container}>
            <ScrollView contentContainerStyle={styles(Colors).scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles(Colors).header}>
                    <View style={styles(Colors).emojiContainer}>
                        <Text style={styles(Colors).emoji}>🚀</Text>
                    </View>
                    <Text style={styles(Colors).title}>{t('onboarding_title')}</Text>
                    <Text style={[styles(Colors).subtitle, { textAlign: 'center' }]}>{t('onboarding_subtitle')}</Text>
                </View>

                <View style={styles(Colors).section}>
                    <View style={[styles(Colors).featureRow, alignStyle]}>
                        <View style={[styles(Colors).iconContainer, { backgroundColor: Colors.primary + '15' }, isRTL ? { marginLeft: Spacing.md, marginRight: 0 } : { marginRight: Spacing.md }]}>
                            <Ionicons name="bar-chart" size={28} color={Colors.primary} />
                        </View>
                        <View style={styles(Colors).featureText}>
                            <Text style={[styles(Colors).featureTitle, textAlign]}>{t('feature_track_title')}</Text>
                            <Text style={[styles(Colors).featureDescription, textAlign]}>{t('feature_track_desc')}</Text>
                        </View>
                    </View>

                    <View style={[styles(Colors).featureRow, alignStyle]}>
                        <View style={[styles(Colors).iconContainer, { backgroundColor: Colors.success + '15' }, isRTL ? { marginLeft: Spacing.md, marginRight: 0 } : { marginRight: Spacing.md }]}>
                            <Ionicons name="wallet" size={28} color={Colors.success} />
                        </View>
                        <View style={styles(Colors).featureText}>
                            <Text style={[styles(Colors).featureTitle, textAlign]}>{t('feature_budget_title')}</Text>
                            <Text style={[styles(Colors).featureDescription, textAlign]}>{t('feature_budget_desc')}</Text>
                        </View>
                    </View>

                    <View style={[styles(Colors).featureRow, alignStyle]}>
                        <View style={[styles(Colors).iconContainer, { backgroundColor: Colors.warning + '15' }, isRTL ? { marginLeft: Spacing.md, marginRight: 0 } : { marginRight: Spacing.md }]}>
                            <Ionicons name="trophy" size={28} color={Colors.warning} />
                        </View>
                        <View style={styles(Colors).featureText}>
                            <Text style={[styles(Colors).featureTitle, textAlign]}>{t('feature_goals_title')}</Text>
                            <Text style={[styles(Colors).featureDescription, textAlign]}>{t('feature_goals_desc')}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles(Colors).rightsSection}>
                    <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('rights_title')}</Text>
                    <View style={styles(Colors).rightsCard}>
                        <Text style={[styles(Colors).rightsText, textAlign]}>
                            {t('rights_desc')}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles(Colors).checkboxContainer, alignStyle]}
                    onPress={() => setConfirmed(!confirmed)}
                    activeOpacity={0.7}
                >
                    <View style={[styles(Colors).checkbox, confirmed && styles(Colors).checkboxChecked, isRTL ? { marginLeft: Spacing.md, marginRight: 0 } : { marginRight: Spacing.md }]}>
                        {confirmed && <Ionicons name="checkmark" size={18} color={Colors.textInverse} />}
                    </View>
                    <Text style={[styles(Colors).checkboxLabel, textAlign]}>
                        {t('accept_terms')}
                    </Text>
                </TouchableOpacity>

                <Button
                    title={t('start_adventure')}
                    onPress={handleConfirm}
                    disabled={!confirmed}
                    loading={loading}
                    leftIcon="rocket"
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        padding: Spacing.lg,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    emojiContainer: {
        width: 100,
        height: 100,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
        ...Shadows.lg,
    },
    emoji: {
        fontSize: 56,
    },
    title: {
        ...Typography.h1,
        color: Colors.text,
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    subtitle: {
        ...Typography.bodyLarge,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    section: {
        marginBottom: Spacing.xl,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        ...Shadows.sm,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    featureText: {
        flex: 1,
    },
    featureTitle: {
        ...Typography.bodyLarge,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 4,
    },
    featureDescription: {
        ...Typography.body,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    rightsSection: {
        marginBottom: Spacing.xl,
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    rightsCard: {
        backgroundColor: Colors.surfaceLight,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    rightsText: {
        ...Typography.bodySmall,
        color: Colors.textSecondary,
        lineHeight: 22,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
        padding: Spacing.sm,
    },
    checkbox: {
        width: 28,
        height: 28,
        borderRadius: BorderRadius.sm,
        borderWidth: 2,
        borderColor: Colors.primary,
        marginRight: Spacing.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: Colors.primary,
    },
    checkboxLabel: {
        ...Typography.body,
        color: Colors.text,
        flex: 1,
    },
});
