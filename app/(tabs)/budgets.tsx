import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { CategoryItem } from '../../components/CategoryItem';
import { budgetService } from '../../services/budget.service';
import { expenseService } from '../../services/expense.service';
import { authService } from '../../services/auth.service';
import { Themes } from '../../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../../constants/spacing';
import { Typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { Category, Budget } from '../../types';
import { KeyboardAvoider } from '../../components/KeyboardAvoider';
import { CategoryModal } from '../../components/CategoryModal';

const COMMON_ICONS = ['restaurant', 'car', 'home', 'medkit', 'game-controller', 'shirt', 'gift', 'phone-portrait', 'wallet', 'fitness', 'book', 'airplane', 'brush', 'cart', 'water', 'flash'];

export default function BudgetsScreen() {
    const { theme } = useTheme();
    const { t, language, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [loading, setLoading] = useState(true);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [catModalVisible, setCatModalVisible] = useState(false);
    const [userId, setUserId] = useState<number | null>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [amount, setAmount] = useState('');

    const currentMonth = new Date().toISOString().slice(0, 7);
    const dateLocale = language === 'ar' ? 'ar-SA' : language === 'en' ? 'en-US' : 'fr-FR';

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const currentUserId = await authService.getCurrentUserId();
            if (!currentUserId) return;
            setUserId(currentUserId);

            const [budgetData, catData] = await Promise.all([
                budgetService.getBudgets(currentUserId, currentMonth),
                expenseService.getAllCategories(currentUserId),
            ]);

            setBudgets(budgetData);
            setCategories(catData);
        } catch (error) {
            console.error('Error loading budgets:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAdd = () => {
        setIsEditing(false);
        setSelectedCategory(null);
        setAmount('');
        setModalVisible(true);
    };

    const handleOpenEdit = (budget: Budget) => {
        setIsEditing(true);
        setSelectedCategory(budget.categoryId);
        setAmount(budget.amount.toString());
        setModalVisible(true);
    };

    const handleSaveBudget = async () => {
        if (!selectedCategory || !amount) {
            Alert.alert(t('error'), 'Veuillez remplir tous les champs');
            return;
        }

        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await budgetService.setBudget(userId, {
                categoryId: selectedCategory,
                amount: parseFloat(amount),
                month: currentMonth,
            });

            setModalVisible(false);
            loadData();
            Alert.alert(t('success'), isEditing ? 'Budget mis à jour' : 'Budget enregistré');
        } catch (error) {
            Alert.alert(t('error'), 'Impossible d\'enregistrer le budget');
        }
    };

    const openNewCatModal = () => {
        setModalVisible(false);
        setCatModalVisible(true);
    };

    const handleDeleteBudget = async (id: number) => {
        Alert.alert(
            t('delete'),
            t('confirm_delete') + ' ?', // Using confirm_delete which is "Supprimer définitivement" or I should us generic "Confirm deletion?"
            // Actually I'll use generic text for now as key implies strong delete.
            // But let's stick to French hardcoded logic replacement?
            // No, I must use t().
            // I'll use t('delete') for title.
            [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('delete'),
                    style: 'destructive',
                    onPress: async () => {
                        const userId = await authService.getCurrentUserId();
                        if (!userId) return;
                        await budgetService.deleteBudget(id, userId);
                        loadData();
                    }
                }
            ]
        );
    };

    const getCategoryDetails = (categoryId: number) => {
        const category = categories.find(c => c.id === categoryId);
        return {
            icon: category?.icon || 'ellipsis-horizontal',
            color: category?.color || Colors.primary,
        };
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    if (loading && budgets.length === 0) {
        return (
            <SafeAreaView style={[styles(Colors).container, styles(Colors).center]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles(Colors).container}>
            <View style={[styles(Colors).header, alignStyle]}>
                <View>
                    <Text style={[styles(Colors).title, textAlign]}>{t('budgets_title')}</Text>
                    <Text style={[styles(Colors).subtitle, textAlign]}>
                        {new Date().toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })}
                    </Text>
                </View>
            </View>

            <ScrollView
                style={styles(Colors).scrollArea}
                contentContainerStyle={styles(Colors).scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {budgets.length > 0 ? (
                    <View>
                        <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('budgets_title')}</Text>
                        {budgets.map(budget => {
                            const categoryDetails = getCategoryDetails(budget.categoryId);
                            return (
                                <View key={budget.id} style={styles(Colors).budgetItemContainer}>
                                    <CategoryItem
                                        name={budget.categoryName || t('category')}
                                        spent={0}
                                        budget={budget.amount}
                                        icon={categoryDetails.icon as any}
                                        color={categoryDetails.color}
                                    />
                                    <View style={[styles(Colors).budgetActions, isRTL ? { left: Spacing.md, right: undefined } : { right: Spacing.md }]}>
                                        <TouchableOpacity onPress={() => handleOpenEdit(budget)} style={styles(Colors).actionButton}>
                                            <Ionicons name="pencil" size={20} color={Colors.primary} />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => handleDeleteBudget(budget.id)} style={styles(Colors).actionButton}>
                                            <Ionicons name="trash" size={20} color={Colors.error} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                ) : (
                    <View style={styles(Colors).emptyContainer}>
                        <Ionicons name="pie-chart-outline" size={80} color={Colors.textTertiary} style={{ opacity: 0.3 }} />
                        <Text style={styles(Colors).emptyText}>{t('no_budgets')}</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles(Colors).footer}>
                <Button
                    title={t('add_budget')}
                    onPress={handleOpenAdd}
                    leftIcon="add-circle-outline"
                />
            </View>

            {/* Modal de Budget */}
            <Modal visible={modalVisible} animationType="fade" transparent>
                <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                    <View style={styles(Colors).modalContent}>
                        <View style={[styles(Colors).modalHeader, alignStyle]}>
                            <Text style={styles(Colors).modalTitle}>
                                {isEditing ? t('edit') + ' Budget' : t('create_budget')}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles(Colors).closeBtn}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={[styles(Colors).labelRow, alignStyle]}>
                            <Text style={styles(Colors).label}>{t('category')}</Text>
                            {!isEditing && (
                                <TouchableOpacity onPress={openNewCatModal}>
                                    <Text style={styles(Colors).newCatLink}>+ {t('add')}</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles(Colors).categoryList, isRTL && { flexDirection: 'row-reverse' }]}>
                            {categories.map(cat => (
                                <TouchableOpacity
                                    key={cat.id}
                                    disabled={isEditing}
                                    style={[
                                        styles(Colors).categoryItem,
                                        selectedCategory === cat.id && styles(Colors).categoryItemSelected,
                                        isEditing && selectedCategory !== cat.id && { opacity: 0.5 }
                                    ]}
                                    onPress={() => setSelectedCategory(cat.id)}
                                >
                                    <Ionicons name={cat.icon as any} size={20} color={selectedCategory === cat.id ? Colors.primary : Colors.text} />
                                    <Text style={[styles(Colors).categoryItemText, selectedCategory === cat.id && { color: Colors.primary }]}>{cat.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <Input
                            label={`${t('amount')} (DH)`}
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="Ex: 2000"
                            keyboardType="numeric"
                            style={textAlign}
                        />

                        <View style={[styles(Colors).modalButtons, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Button title={t('cancel')} onPress={() => setModalVisible(false)} variant="outline" style={{ flex: 1, [isRTL ? 'marginLeft' : 'marginRight']: Spacing.sm }} />
                            <Button title={isEditing ? t('update') : t('save')} onPress={handleSaveBudget} style={{ flex: 1 }} />
                        </View>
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
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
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
        marginTop: 4,
        textTransform: 'capitalize',
    },
    scrollArea: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.md,
        paddingBottom: 100,
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: Spacing.md,
        paddingHorizontal: 4,
    },
    budgetItemContainer: {
        marginBottom: Spacing.sm,
        position: 'relative',
    },
    budgetActions: {
        position: 'absolute',
        top: Spacing.md,
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    actionButton: {
        width: 36,
        height: 36,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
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
    // Modal Styles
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
    closeBtn: {
        padding: Spacing.sm,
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
    newCatLink: {
        ...Typography.caption,
        color: Colors.primary,
        fontWeight: '600',
    },
    categoryList: {
        marginBottom: Spacing.md,
    },
    categoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.surfaceLight,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.md,
        marginRight: Spacing.sm,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    categoryItemSelected: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary + '10',
    },
    categoryItemText: {
        ...Typography.body,
        color: Colors.text,
        fontWeight: '500',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
});
