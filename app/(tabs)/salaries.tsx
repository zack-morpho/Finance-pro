import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    RefreshControl,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { SalaryCard } from '../../components/SalaryCard';
import { authService } from '../../services/auth.service';
import { salaryService } from '../../services/salary.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { Salary } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';

export default function SalariesScreen() {
    const { theme } = useTheme();
    const { t, language, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [currentSalary, setCurrentSalary] = useState<Salary | null>(null);
    const [salaryHistory, setSalaryHistory] = useState<Salary[]>([]);

    const [month, setMonth] = useState('');
    const [grossSalary, setGrossSalary] = useState('');
    const [primes, setPrimes] = useState('');
    const [deductions, setDeductions] = useState('');
    const [netSalary, setNetSalary] = useState('0.00');

    // Layout state
    const [isFormVisible, setIsFormVisible] = useState(false);

    const dateLocale = language === 'ar' ? 'ar-SA' : language === 'en' ? 'en-US' : 'fr-FR';

    useEffect(() => {
        loadData();
        setCurrentMonth();
    }, []);

    useEffect(() => {
        calculateNetSalary();
    }, [grossSalary, primes, deductions]);

    const setCurrentMonth = () => {
        const now = new Date();
        const monthStr = now.toISOString().slice(0, 7);
        setMonth(monthStr);
    };

    const loadData = async () => {
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            const [current, history] = await Promise.all([
                salaryService.getCurrentMonthSalary(userId),
                salaryService.getSalaryHistory(userId, 6),
            ]);

            setCurrentSalary(current);
            setSalaryHistory(history);

            // If no current salary, show form by default
            if (!current) {
                setIsFormVisible(true);
            }
        } catch (error) {
            console.error('Error loading salaries:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const calculateNetSalary = () => {
        const gross = parseFloat(grossSalary) || 0;
        const primesVal = parseFloat(primes) || 0;
        const deductionsVal = parseFloat(deductions) || 0;
        const net = gross + primesVal - deductionsVal;
        setNetSalary(net.toFixed(2));
    };

    const handleSave = async () => {
        if (!month || !grossSalary) {
            Alert.alert(t('error'), 'Veuillez remplir au moins le mois et le salaire brut');
            return;
        }

        setLoading(true);
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await salaryService.createOrUpdateSalary(userId, {
                month,
                grossSalary: parseFloat(grossSalary),
                primes: parseFloat(primes) || 0,
                deductions: parseFloat(deductions) || 0,
            });

            Alert.alert(t('success'), 'Salaire enregistré avec succès');
            resetForm();
            setIsFormVisible(false);
            loadData();
        } catch (error) {
            Alert.alert(t('error'), 'Impossible d\'enregistrer le salaire');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setGrossSalary('');
        setPrimes('');
        setDeductions('');
        setNetSalary('0.00');
    };

    const toggleForm = () => {
        setIsFormVisible(!isFormVisible);
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container}>
            <View style={[styles(Colors).header, alignStyle]}>
                <View>
                    <Text style={[styles(Colors).title, textAlign]}>{t('salaries_title')}</Text>
                    <Text style={[styles(Colors).subtitle, textAlign]}>{t('income_history')}</Text>
                </View>
                {currentSalary && !isFormVisible && (
                    <TouchableOpacity onPress={toggleForm} style={styles(Colors).editBtn}>
                        <Ionicons name="pencil" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView
                contentContainerStyle={styles(Colors).content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
                showsVerticalScrollIndicator={false}
            >
                {/* Current Salary or Form */}
                {isFormVisible ? (
                    <Card style={styles(Colors).formCard}>
                        <View style={[styles(Colors).formHeader, alignStyle]}>
                            <Text style={styles(Colors).formTitle}>{t('add_salary')}</Text>
                            {currentSalary && (
                                <TouchableOpacity onPress={toggleForm}>
                                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <Input
                            label={`${t('monthly')} (AAAA-MM)`}
                            value={month}
                            onChangeText={setMonth}
                            placeholder="2024-01"
                            style={textAlign}
                        />
                        <Input
                            label={`${t('gross_salary')} (DH)`}
                            value={grossSalary}
                            onChangeText={setGrossSalary}
                            placeholder="Ex: 8000"
                            keyboardType="numeric"
                            style={textAlign}
                        />
                        <View style={[styles(Colors).row, alignStyle]}>
                            <View style={{ flex: 1, [isRTL ? 'marginLeft' : 'marginRight']: Spacing.sm }}>
                                <Input
                                    label="Primes (+)" // Using hardcoded fallback if key missing, or add 'bonus' later
                                    value={primes}
                                    onChangeText={setPrimes}
                                    placeholder="0"
                                    keyboardType="numeric"
                                    style={textAlign}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Input
                                    label={`${t('deductions')} (-)`}
                                    value={deductions}
                                    onChangeText={setDeductions}
                                    placeholder="0"
                                    keyboardType="numeric"
                                    style={textAlign}
                                />
                            </View>
                        </View>

                        <View style={[styles(Colors).previewContainer, alignStyle]}>
                            <Text style={styles(Colors).previewLabel}>{t('net_salary')} :</Text>
                            <Text style={styles(Colors).previewValue}>{netSalary} DH</Text>
                        </View>

                        <Button
                            title={t('save')}
                            onPress={handleSave}
                            loading={loading}
                        />
                    </Card>
                ) : (
                    currentSalary && (
                        <View style={styles(Colors).currentSection}>
                            <SalaryCard salary={currentSalary} />
                        </View>
                    )
                )}

                {/* History */}
                <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('recent_transactions')}</Text>
                {salaryHistory.length > 0 ? (
                    salaryHistory.map(salary => (
                        <View key={salary.id} style={[styles(Colors).historyItem, alignStyle]}>
                            <View style={[styles(Colors).historyLeft, alignStyle]}>
                                <View style={styles(Colors).historyIcon}>
                                    <Ionicons name="cash-outline" size={22} color={Colors.primary} />
                                </View>
                                <View style={[isRTL && { marginRight: Spacing.md }]}>
                                    <Text style={[styles(Colors).historyMonth, textAlign]}>
                                        {new Date(salary.month).toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })}
                                    </Text>
                                    <Text style={[styles(Colors).historySub, textAlign]}>{t('net_salary')}</Text>
                                </View>
                            </View>
                            <Text style={styles(Colors).historyAmount}>
                                {salary.netSalary.toLocaleString('fr-FR')} DH
                            </Text>
                        </View>
                    ))
                ) : (
                    <Text style={[styles(Colors).emptyText, textAlign]}>{t('no_transactions')}</Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.md,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    title: {
        ...Typography.h2,
        color: Colors.text,
    },
    subtitle: {
        ...Typography.body,
        color: Colors.textSecondary,
    },
    editBtn: {
        padding: Spacing.sm,
        backgroundColor: Colors.primary + '15',
        borderRadius: BorderRadius.full,
    },
    content: {
        padding: Spacing.md,
        paddingBottom: 40,
    },
    formCard: {
        marginBottom: Spacing.lg,
    },
    formHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    formTitle: {
        ...Typography.h3,
        color: Colors.text,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    previewContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.background,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    previewLabel: {
        ...Typography.bodyLarge,
        color: Colors.textSecondary,
    },
    previewValue: {
        ...Typography.h3,
        color: Colors.primary,
    },
    currentSection: {
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: Spacing.md,
        paddingHorizontal: 4,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
        ...Shadows.sm,
    },
    historyLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    historyIcon: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
    },
    historyMonth: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
        textTransform: 'capitalize',
    },
    historySub: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    historyAmount: {
        ...Typography.bodyLarge,
        fontWeight: '700',
        color: Colors.success,
    },
    emptyText: {
        ...Typography.body,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: Spacing.lg,
    },
});
