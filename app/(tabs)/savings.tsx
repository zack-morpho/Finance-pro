import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { savingsService } from '../../services/savings.service';
import { authService } from '../../services/auth.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SavingsGoal } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';

export default function SavingsScreen() {
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [loading, setLoading] = useState(true);
    const [goals, setGoals] = useState<SavingsGoal[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [contributionModalVisible, setContributionModalVisible] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
    const [contributionAmount, setContributionAmount] = useState('');

    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [currentAmount, setCurrentAmount] = useState('0');
    const [deadline, setDeadline] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;
            const data = await savingsService.getGoals(userId);
            setGoals(data);
        } catch (error) {
            console.error('Error loading savings goals:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveGoal = async () => {
        if (!name || !targetAmount) {
            Alert.alert(t('error'), 'Veuillez remplir le nom et le montant cible'); // Consider adding generic "fill all fields" key
            return;
        }

        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await savingsService.createGoal(userId, {
                name,
                targetAmount: parseFloat(targetAmount),
                currentAmount: parseFloat(currentAmount || '0'),
                deadline,
            });

            setModalVisible(false);
            setName('');
            setTargetAmount('');
            setCurrentAmount('0');
            setDeadline('');
            loadData();
            Alert.alert(t('success'), 'Objectif d\'épargne créé');
        } catch (error) {
            Alert.alert(t('error'), 'Impossible de créer l\'objectif');
        }
    };

    const handleContribute = async () => {
        if (!selectedGoal || !contributionAmount) return;

        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await savingsService.addToGoal(selectedGoal.id, userId, parseFloat(contributionAmount));
            setContributionModalVisible(false);
            setContributionAmount('');
            setSelectedGoal(null);
            loadData();
            Alert.alert(t('success'), 'Épargne mise à jour');
        } catch (error) {
            Alert.alert(t('error'), 'Impossible de mettre à jour l\'épargne');
        }
    };

    const handleDeleteGoal = async (id: number) => {
        Alert.alert(
            t('delete'),
            t('confirm_delete') + ' ?',
            [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('delete'),
                    style: 'destructive',
                    onPress: async () => {
                        const userId = await authService.getCurrentUserId();
                        if (!userId) return;
                        await savingsService.deleteGoal(id, userId);
                        loadData();
                    }
                }
            ]
        );
    };

    const openContribution = (goal: SavingsGoal) => {
        setSelectedGoal(goal);
        setContributionModalVisible(true);
    };

    const getProgressColor = (percentage: number) => {
        if (percentage < 50) return Colors.warning;
        if (percentage < 80) return Colors.info;
        return Colors.success;
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container}>
            <View style={[styles(Colors).header, alignStyle]}>
                <View>
                    <Text style={[styles(Colors).title, textAlign]}>{t('savings_title')}</Text>
                    <Text style={[styles(Colors).subtitle, textAlign]}>{t('my_savings')}</Text>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles(Colors).content}
                showsVerticalScrollIndicator={false}
            >
                {goals.length > 0 ? (
                    goals.map(goal => {
                        const progress = (goal.currentAmount / goal.targetAmount) * 100;
                        const progressColor = getProgressColor(progress);

                        return (
                            <Card key={goal.id} style={styles(Colors).goalCard}>
                                <View style={[styles(Colors).goalHeader, alignStyle]}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles(Colors).goalName, textAlign]}>{goal.name}</Text>
                                        {goal.deadline && (
                                            <Text style={[styles(Colors).deadline, textAlign]}>
                                                <Ionicons name="calendar-outline" size={14} color={Colors.textSecondary} /> {goal.deadline}
                                            </Text>
                                        )}
                                    </View>
                                    <View style={[styles(Colors).goalActions, isRTL ? { marginRight: undefined, marginLeft: Spacing.sm } : { marginLeft: Spacing.sm }]}>
                                        <TouchableOpacity
                                            onPress={() => openContribution(goal)}
                                            style={[styles(Colors).actionButton, { backgroundColor: Colors.primary }]}
                                        >
                                            <Ionicons name="add" size={20} color="#FFF" />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleDeleteGoal(goal.id)}
                                            style={[styles(Colors).actionButton, { backgroundColor: Colors.error + '15' }]}
                                        >
                                            <Ionicons name="trash" size={18} color={Colors.error} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={[styles(Colors).amounts, alignStyle]}>
                                    <View style={styles(Colors).amountItem}>
                                        <Text style={[styles(Colors).amountLabel, textAlign]}>{t('current_saved')}</Text>
                                        <Text style={[styles(Colors).amountValue, { color: progressColor }, textAlign]}>
                                            {goal.currentAmount.toLocaleString('fr-FR')} DH
                                        </Text>
                                    </View>
                                    <View style={styles(Colors).amountItem}>
                                        <Text style={[styles(Colors).amountLabel, textAlign]}>{t('goal_amount')}</Text>
                                        <Text style={[styles(Colors).amountValue, textAlign]}>
                                            {goal.targetAmount.toLocaleString('fr-FR')} DH
                                        </Text>
                                    </View>
                                </View>

                                <View style={[styles(Colors).progressContainer, isRTL && { direction: 'rtl' }]}>
                                    <View
                                        style={[
                                            styles(Colors).progressBar,
                                            {
                                                width: `${Math.min(progress, 100)}%`,
                                                backgroundColor: progressColor
                                            }
                                        ]}
                                    />
                                </View>
                                <Text style={[styles(Colors).progressText, textAlign]}>{progress.toFixed(0)}% atteint</Text>
                            </Card>
                        );
                    })
                ) : (
                    <View style={styles(Colors).emptyContainer}>
                        <Ionicons name="trophy-outline" size={80} color={Colors.textTertiary} style={{ opacity: 0.3 }} />
                        <Text style={styles(Colors).emptyText}>Aucun objectif d'épargne</Text>
                        <Text style={styles(Colors).emptySubtext}>Créez votre premier objectif pour commencer à économiser</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles(Colors).footer}>
                <Button
                    title={t('create_goal')}
                    onPress={() => setModalVisible(true)}
                    leftIcon="add-circle-outline"
                />
            </View>

            {/* Modal de création */}
            <Modal visible={modalVisible} animationType="fade" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>{t('create_goal')}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Input
                            label={t('name')}
                            value={name}
                            onChangeText={setName}
                            placeholder="Ex: Voyage, Voiture..."
                            style={textAlign}
                        />

                        <Input
                            label={`${t('goal_amount')} (DH)`}
                            value={targetAmount}
                            onChangeText={setTargetAmount}
                            placeholder="Ex: 10000"
                            keyboardType="numeric"
                            style={textAlign}
                        />

                        <Input
                            label={`${t('current_saved')} (DH)`}
                            value={currentAmount}
                            onChangeText={setCurrentAmount}
                            placeholder="0"
                            keyboardType="numeric"
                            style={textAlign}
                        />

                        <Input
                            label={`${t('date')} (optionnel)`}
                            value={deadline}
                            onChangeText={setDeadline}
                            placeholder="JJ/MM/AAAA"
                            style={textAlign}
                        />

                        <View style={[styles(Colors).modalButtons, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Button title={t('cancel')} onPress={() => setModalVisible(false)} variant="outline" style={{ flex: 1, [isRTL ? 'marginLeft' : 'marginRight']: Spacing.sm }} />
                            <Button title={t('save')} onPress={handleSaveGoal} style={{ flex: 1 }} />
                        </View>
                    </View>
                </KeyboardAvoider>
            </Modal>

            {/* Modal de contribution */}
            <Modal visible={contributionModalVisible} animationType="fade" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>{t('add_contribution')}</Text>
                            <TouchableOpacity onPress={() => setContributionModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        {selectedGoal && (
                            <View style={styles(Colors).selectedGoalInfo}>
                                <Text style={[styles(Colors).selectedGoalName, textAlign]}>{selectedGoal.name}</Text>
                                <Text style={[styles(Colors).selectedGoalAmount, textAlign]}>
                                    {selectedGoal.currentAmount.toLocaleString('fr-FR')} / {selectedGoal.targetAmount.toLocaleString('fr-FR')} DH
                                </Text>
                            </View>
                        )}

                        <Input
                            label={`${t('contribution_amount')} (DH)`}
                            value={contributionAmount}
                            onChangeText={setContributionAmount}
                            placeholder="Ex: 500"
                            keyboardType="numeric"
                            autoFocus
                            style={textAlign}
                        />

                        <View style={[styles(Colors).modalButtons, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Button title={t('cancel')} onPress={() => setContributionModalVisible(false)} variant="outline" style={{ flex: 1, [isRTL ? 'marginLeft' : 'marginRight']: Spacing.sm }} />
                            <Button title={t('add')} onPress={handleContribute} style={{ flex: 1 }} />
                        </View>
                    </View>
                </KeyboardAvoider>
            </Modal>
        </SafeAreaView>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        ...Typography.h2,
        color: Colors.text,
    },
    subtitle: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    content: {
        padding: Spacing.md,
        paddingBottom: 100,
    },
    goalCard: {
        marginBottom: Spacing.md,
    },
    goalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    goalName: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: 4,
    },
    deadline: {
        ...Typography.bodySmall,
        color: Colors.textSecondary,
    },
    goalActions: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    actionButton: {
        width: 36,
        height: 36,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
    },
    amounts: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    amountItem: {
        flex: 1,
    },
    amountLabel: {
        ...Typography.caption,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    amountValue: {
        ...Typography.number,
        fontSize: 20,
        color: Colors.text,
    },
    progressContainer: {
        height: 8,
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.sm,
        overflow: 'hidden',
        marginBottom: Spacing.sm,
    },
    progressBar: {
        height: '100%',
        borderRadius: BorderRadius.sm,
    },
    progressText: {
        ...Typography.caption,
        color: Colors.textSecondary,
        textAlign: 'right',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyText: {
        ...Typography.bodyLarge,
        color: Colors.textSecondary,
        marginTop: Spacing.lg,
        textAlign: 'center',
    },
    emptySubtext: {
        ...Typography.body,
        color: Colors.textTertiary,
        marginTop: Spacing.sm,
        textAlign: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.md,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        ...Shadows.lg,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        maxHeight: '90%',
        ...Shadows.xl,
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
    modalButtons: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
    selectedGoalInfo: {
        backgroundColor: Colors.surfaceLight,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.md,
    },
    selectedGoalName: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    selectedGoalAmount: {
        ...Typography.body,
        color: Colors.textSecondary,
    },
});
