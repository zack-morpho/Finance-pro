import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Alert,
    TouchableOpacity,
    Modal,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { recurringService } from '../../services/recurring.service';
import { expenseService } from '../../services/expense.service';
import { authService } from '../../services/auth.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { RecurringExpense, Category, Frequency } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';

import { CategoryModal } from '../../components/CategoryModal';

export default function RecurringScreen() {
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [userId, setUserId] = useState<number | null>(null);

    // Form state
    const [editingItem, setEditingItem] = useState<RecurringExpense | null>(null);
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [frequency, setFrequency] = useState<Frequency>('monthly');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

    // New Category state
    const [catModalVisible, setCatModalVisible] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const currentUserId = await authService.getCurrentUserId();
            if (!currentUserId) return;
            setUserId(currentUserId);

            const [expenses, cats] = await Promise.all([
                recurringService.getRecurringExpenses(currentUserId),
                expenseService.getAllCategories(currentUserId),
            ]);

            setRecurringExpenses(expenses);
            setCategories(cats);
        } catch (error) {
            console.error('Error loading recurring expenses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRecurring = async () => {
        if (!categoryId || !amount || !description) {
            Alert.alert(t('error'), 'Veuillez remplir tous les champs');
            return;
        }

        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            const input = {
                categoryId,
                amount: parseFloat(amount),
                description,
                frequency,
                startDate,
            };

            if (editingItem) {
                await recurringService.updateRecurringExpense(editingItem.id, input);
                Alert.alert(t('success'), 'Dépense récurrente modifiée');
            } else {
                await recurringService.createRecurringExpense(userId, input);
                Alert.alert(t('success'), 'Dépense récurrente créée');
            }

            setModalVisible(false);
            resetForm();
            loadData();
        } catch (error) {
            Alert.alert(t('error'), 'Impossible d\'enregistrer');
        }
    };

    const resetForm = () => {
        setEditingItem(null);
        setCategoryId(null);
        setAmount('');
        setDescription('');
        setFrequency('monthly');
        setStartDate(new Date().toISOString().split('T')[0]);
    };

    const openEdit = (item: RecurringExpense) => {
        setEditingItem(item);
        setCategoryId(item.categoryId);
        setAmount(item.amount.toString());
        setDescription(item.description);
        setFrequency(item.frequency);
        setStartDate(item.startDate);
        setModalVisible(true);
    };

    const deleteItem = async (id: number) => {
        Alert.alert(t('delete'), t('confirm_delete') + ' ?', [
            { text: t('cancel'), style: 'cancel' },
            {
                text: t('delete'),
                style: 'destructive',
                onPress: async () => {
                    await recurringService.deleteRecurringExpense(id);
                    loadData();
                }
            }
        ]);
    };

    const getFrequencyLabel = (freq: Frequency) => {
        return t(freq);
    };

    const getFrequencyColor = (freq: Frequency) => {
        switch (freq) {
            case 'daily': return Colors.info;
            case 'weekly': return Colors.success;
            case 'monthly': return Colors.primary;
            case 'yearly': return Colors.warning;
            default: return Colors.textSecondary;
        }
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container}>
            <View style={[styles(Colors).header, alignStyle]}>
                <View>
                    <Text style={[styles(Colors).title, textAlign]}>{t('recurring_title')}</Text>
                    <Text style={[styles(Colors).subtitle, textAlign]}>{t('fixed_expenses')}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles(Colors).content} showsVerticalScrollIndicator={false}>
                {recurringExpenses.length > 0 ? (
                    recurringExpenses.map(item => {
                        const category = categories.find(c => c.id === item.categoryId);
                        const freqColor = getFrequencyColor(item.frequency);

                        return (
                            <Card key={item.id} style={styles(Colors).card}>
                                <View style={[styles(Colors).cardHeader, alignStyle]}>
                                    <View style={[styles(Colors).iconContainer, { backgroundColor: (category?.color || Colors.textSecondary) + '15' }, isRTL ? { marginLeft: Spacing.md, marginRight: 0 } : { marginRight: Spacing.md }]}>
                                        <Ionicons name={category?.icon as any || 'help'} size={24} color={category?.color || Colors.textSecondary} />
                                    </View>
                                    <View style={styles(Colors).cardTexts}>
                                        <Text style={[styles(Colors).itemTitle, textAlign]}>{item.description}</Text>
                                        <Text style={[styles(Colors).itemCategory, textAlign]}>{category?.name || t('category')}</Text>
                                    </View>
                                    <View style={[styles(Colors).freqBadge, { backgroundColor: freqColor + '15' }]}>
                                        <Text style={[styles(Colors).freqText, { color: freqColor }]}>
                                            {getFrequencyLabel(item.frequency)}
                                        </Text>
                                    </View>
                                </View>

                                <View style={[styles(Colors).cardFooter, alignStyle]}>
                                    <Text style={styles(Colors).amount}>{item.amount.toLocaleString('fr-FR')} DH</Text>
                                    <View style={[styles(Colors).actions, isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' }]}>
                                        <TouchableOpacity onPress={() => openEdit(item)} style={styles(Colors).actionBtn}>
                                            <Ionicons name="pencil" size={18} color={Colors.primary} />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles(Colors).actionBtn}>
                                            <Ionicons name="trash" size={18} color={Colors.error} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </Card>
                        );
                    })
                ) : (
                    <View style={styles(Colors).emptyContainer}>
                        <Ionicons name="calendar-outline" size={80} color={Colors.textTertiary} style={{ opacity: 0.3 }} />
                        <Text style={styles(Colors).emptyText}>Aucune dépense récurrente</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles(Colors).footer}>
                <Button
                    title={t('add_recurring')}
                    onPress={() => { resetForm(); setModalVisible(true); }}
                    leftIcon="add-circle"
                />
            </View>

            {/* Modal */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>{editingItem ? t('edit') : t('add_recurring')}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Input
                            label={t('description')}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Ex: Netflix, Loyer..."
                            style={textAlign}
                        />

                        <Input
                            label={`${t('amount')} (DH)`}
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0.00"
                            keyboardType="numeric"
                            style={textAlign}
                        />

                        <View style={[styles(Colors).labelRow, alignStyle]}>
                            <Text style={styles(Colors).label}>{t('category')}</Text>
                            <TouchableOpacity onPress={() => { setModalVisible(false); setCatModalVisible(true); }}>
                                <Text style={styles(Colors).link}>+ {t('add')}</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles(Colors).categoriesList, isRTL && { flexDirection: 'row-reverse' }]}>
                            {categories.map(cat => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles(Colors).categoryChip,
                                        categoryId === cat.id && styles(Colors).categoryChipSelected
                                    ]}
                                    onPress={() => setCategoryId(cat.id)}
                                >
                                    <Ionicons name={cat.icon as any} size={16} color={categoryId === cat.id ? Colors.primary : Colors.text} />
                                    <Text style={[styles(Colors).categoryChipText, categoryId === cat.id && { color: Colors.primary }]}>
                                        {cat.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={[styles(Colors).labelRow, alignStyle]}>
                            <Text style={styles(Colors).label}>{t('frequency')}</Text>
                        </View>
                        <View style={[styles(Colors).freqRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            {(['weekly', 'monthly', 'yearly'] as Frequency[]).map(freq => (
                                <TouchableOpacity
                                    key={freq}
                                    style={[
                                        styles(Colors).freqOption,
                                        frequency === freq && { backgroundColor: Colors.primary, borderColor: Colors.primary }
                                    ]}
                                    onPress={() => setFrequency(freq)}
                                >
                                    <Text style={[
                                        styles(Colors).freqOptionText,
                                        frequency === freq && { color: Colors.textInverse }
                                    ]}>
                                        {getFrequencyLabel(freq)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Button
                            title={editingItem ? t('update') : t('add')}
                            onPress={handleAddRecurring}
                            style={{ marginTop: Spacing.md }}
                        />
                    </View>
                </KeyboardAvoider>
            </Modal>
            {/* Category Modal */}
            {userId && (
                <CategoryModal
                    visible={catModalVisible}
                    onClose={() => { setCatModalVisible(false); setModalVisible(true); }}
                    onSuccess={loadData}
                    userId={userId}
                />
            )}
        </SafeAreaView>
    );
}

const styles = (Colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    link: {
        ...Typography.bodySmall,
        color: Colors.primary,
        fontWeight: '600',
    },
    header: {
        padding: Spacing.md,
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
    },
    content: {
        padding: Spacing.md,
        paddingBottom: 100,
    },
    card: {
        marginBottom: Spacing.md,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardTexts: {
        flex: 1,
    },
    itemTitle: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 2,
    },
    itemCategory: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    freqBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    freqText: {
        ...Typography.caption,
        fontWeight: '600',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: Colors.borderLight,
        paddingTop: Spacing.md,
    },
    amount: {
        ...Typography.h3,
        color: Colors.text,
    },
    actions: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    actionBtn: {
        padding: Spacing.xs,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 80,
    },
    emptyText: {
        ...Typography.bodyLarge,
        color: Colors.textSecondary,
        marginTop: Spacing.md,
    },
    footer: {
        padding: Spacing.md,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        ...Shadows.lg,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        padding: Spacing.lg,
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
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    label: {
        ...Typography.caption,
        color: Colors.text,
    },
    categoriesList: {
        flexDirection: 'row',
        marginBottom: Spacing.md,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.full,
        marginRight: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: 6,
    },
    categoryChipSelected: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary,
    },
    categoryChipText: {
        ...Typography.bodySmall,
        color: Colors.text,
        fontWeight: '500',
    },
    freqRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    freqOption: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    freqOptionText: {
        ...Typography.body,
        fontWeight: '500',
        color: Colors.text,
    },
});
