import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Modal,
    TouchableOpacity,
    Alert,
    RefreshControl,
    ActivityIndicator,
    ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ExpenseItem } from '../../components/ExpenseItem';
import { CategoryItem } from '../../components/CategoryItem';
import { authService } from '../../services/auth.service';
import { expenseService } from '../../services/expense.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { Expense, Category } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';
import { CategoryModal } from '../../components/CategoryModal';

const COMMON_ICONS = ['cart', 'restaurant', 'car', 'home', 'medkit', 'game-controller', 'shirt', 'gift', 'phone-portrait', 'wallet', 'fitness', 'book', 'airplane', 'brush', 'water', 'flash'];

export default function ExpensesScreen() {
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [detailsModalVisible, setDetailsModalVisible] = useState(false);
    const [userId, setUserId] = useState<number | null>(null);

    // Data state
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState(0);
    const [selectedCategoryDetails, setSelectedCategoryDetails] = useState<Category | null>(null);
    const [categoryExpenses, setCategoryExpenses] = useState<Expense[]>([]);

    // Form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

    // New Category state
    const [catModalVisible, setCatModalVisible] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const currentUserId = await authService.getCurrentUserId();
            if (!currentUserId) return;
            setUserId(currentUserId);

            const currentMonth = new Date().toISOString().slice(0, 7);
            const [expensesData, categoriesData, total] = await Promise.all([
                expenseService.getExpensesByMonth(currentUserId, currentMonth),
                expenseService.getAllCategories(currentUserId),
                expenseService.getTotalExpensesForMonth(currentUserId, currentMonth),
            ]);

            setExpenses(expensesData);
            setCategories(categoriesData);
            setMonthlyTotal(total);
        } catch (error) {
            console.error('Error loading expenses:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const resetForm = () => {
        setAmount('');
        setDescription('');
        setSelectedCategory(null);
        setEditingExpense(null);
        setDate(new Date().toISOString().slice(0, 10));
    };

    const handleSaveExpense = async () => {
        if (!amount || !selectedCategory) {
            Alert.alert(t('error'), 'Veuillez saisir un montant et une catégorie');
            return;
        }

        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            if (editingExpense) {
                await expenseService.updateExpense(editingExpense.id, {
                    amount: parseFloat(amount),
                    description,
                    categoryId: selectedCategory,
                    date: date,
                });
                Alert.alert(t('success'), 'Dépense modifiée');
            } else {
                await expenseService.createExpense(userId, {
                    amount: parseFloat(amount),
                    description,
                    categoryId: selectedCategory,
                    date: date,
                });
                Alert.alert(t('success'), 'Dépense ajoutée');
            }

            setModalVisible(false);
            resetForm();
            loadData();
        } catch (error) {
            Alert.alert(t('error'), 'Impossible d\'enregistrer la dépense');
        }
    };

    const openEditModal = (expense: Expense) => {
        setEditingExpense(expense);
        setAmount(expense.amount.toString());
        setDescription(expense.description);
        setSelectedCategory(expense.categoryId);
        setDate(expense.date);

        setDetailsModalVisible(false);
        setModalVisible(true);
    };

    const groupedExpenses = expenses.reduce((acc, expense) => {
        const existing = acc.find(e => e.categoryId === expense.categoryId);
        if (existing) {
            existing.amount += expense.amount;
        } else {
            acc.push({ ...expense, amount: expense.amount });
        }
        return acc;
    }, [] as Expense[]);

    const openCategoryDetails = (categoryId: number) => {
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            const details = expenses.filter(e => e.categoryId === categoryId);
            setSelectedCategoryDetails(category);
            setCategoryExpenses(details);
            setDetailsModalVisible(true);
        }
    };

    const handleDeleteExpense = async (expenseId: number) => {
        Alert.alert(t('delete'), t('delete_expense_confirm'), [
            { text: t('cancel'), style: 'cancel' },
            {
                text: t('delete'),
                style: 'destructive',
                onPress: async () => {
                    const userId = await authService.getCurrentUserId();
                    if (!userId) return;
                    await expenseService.deleteExpense(expenseId);
                    setModalVisible(false);
                    resetForm();
                    loadData();
                }
            }
        ]);
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <SafeAreaView style={styles(Colors).container}>
            <View style={[styles(Colors).header, alignStyle]}>
                <View>
                    <Text style={[styles(Colors).title, textAlign]}>{t('expenses_title')}</Text>
                    <Text style={[styles(Colors).subtitle, textAlign]}>{t('monthly_view')}</Text>
                </View>
                <View style={styles(Colors).totalBadge}>
                    <Text style={styles(Colors).totalLabel}>Total</Text>
                    <Text style={styles(Colors).totalAmount}>{monthlyTotal.toLocaleString('fr-FR')} DH</Text>
                </View>
            </View>

            <ScrollView
                style={styles(Colors).content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
                showsVerticalScrollIndicator={false}
            >
                {groupedExpenses.length > 0 ? (
                    <View style={styles(Colors).listContainer}>
                        {groupedExpenses.map((expense) => {
                            const category = categories.find(c => c.id === expense.categoryId);
                            return (
                                <TouchableOpacity
                                    key={expense.categoryId}
                                    onPress={() => openCategoryDetails(expense.categoryId)}
                                    activeOpacity={0.7}
                                >
                                    <CategoryItem
                                        name={category?.name || 'Autre'}
                                        spent={expense.amount}
                                        budget={0}
                                        icon={category?.icon as any}
                                        color={category?.color || Colors.textSecondary}
                                        style={{ marginBottom: Spacing.sm }}
                                        hideProgress={true}
                                    />
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ) : (
                    <View style={styles(Colors).emptyContainer}>
                        <Ionicons name="receipt-outline" size={80} color={Colors.textTertiary} style={{ opacity: 0.3 }} />
                        <Text style={styles(Colors).emptyText}>{t('no_expenses')}</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles(Colors).footer}>
                <Button
                    title={t('new_expense')}
                    onPress={() => setModalVisible(true)}
                    leftIcon="add-circle"
                />
            </View>

            {/* Create Category Modal */}
            {userId && (
                <CategoryModal
                    visible={catModalVisible}
                    onClose={() => { setCatModalVisible(false); setModalVisible(true); }}
                    onSuccess={loadData}
                    userId={userId}
                />
            )}

            {/* Add/Edit Expense Modal */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>
                                {editingExpense ? t('edit_expense') : t('add_expense')}
                            </Text>
                            <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Input
                            label={`${t('amount')} (DH)`}
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0.00"
                            keyboardType="numeric"
                            style={textAlign}
                        />

                        <Input
                            label={t('description')}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Ex: Courses, Essence..."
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
                                        selectedCategory === cat.id && styles(Colors).categoryChipSelected
                                    ]}
                                    onPress={() => setSelectedCategory(cat.id)}
                                >
                                    <Ionicons name={cat.icon as any} size={16} color={selectedCategory === cat.id ? Colors.primary : Colors.text} />
                                    <Text style={[styles(Colors).categoryChipText, selectedCategory === cat.id && { color: Colors.primary }]}>
                                        {cat.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={{ gap: Spacing.sm, marginTop: Spacing.md }}>
                            <Button
                                title={editingExpense ? t('update') : t('add')}
                                onPress={handleSaveExpense}
                            />
                            {editingExpense && (
                                <Button
                                    title={t('delete')}
                                    onPress={() => handleDeleteExpense(editingExpense.id)}
                                    variant="outline"
                                    style={{ borderColor: Colors.error }}
                                    textStyle={{ color: Colors.error }}
                                />
                            )}
                        </View>
                    </View>
                </KeyboardAvoider>
            </Modal>

            {/* Category Details Modal */}
            <Modal visible={detailsModalVisible} animationType="slide" transparent>
                <View style={styles(Colors).modalOverlay}>
                    <View style={[styles(Colors).modalContent, { height: '80%' }]}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>
                                {selectedCategoryDetails?.name}
                            </Text>
                            <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {categoryExpenses.map(expense => (
                                <ExpenseItem
                                    key={expense.id}
                                    expense={expense}
                                    categoryIcon={selectedCategoryDetails?.icon}
                                    categoryColor={selectedCategoryDetails?.color}
                                    onPress={() => openEditModal(expense)}
                                />
                            ))}
                        </ScrollView>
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
    totalBadge: {
        alignItems: 'flex-end',
        backgroundColor: Colors.primary + '15',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.md,
    },
    totalLabel: {
        ...Typography.caption,
        color: Colors.primary,
        fontWeight: '600',
    },
    totalAmount: {
        ...Typography.h3,
        color: Colors.primary,
        fontSize: 18,
    },
    content: {
        flex: 1,
        padding: Spacing.md,
    },
    listContainer: {
        paddingBottom: 100,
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
    // Modals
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
        marginBottom: Spacing.xs,
    },
    link: {
        ...Typography.bodySmall,
        color: Colors.primary,
        fontWeight: '600',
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
});
