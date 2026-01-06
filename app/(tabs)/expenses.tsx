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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ExpenseItem } from '../../components/ExpenseItem';
import { authService } from '../../services/auth.service';
import { expenseService } from '../../services/expense.service';
import { Colors } from '../../constants/colors';
import { Expense, Category } from '../../types';

export default function ExpensesScreen() {
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [monthlyTotal, setMonthlyTotal] = useState(0);

    // Form state
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');

    useEffect(() => {
        loadData();
        setCurrentDate();
    }, []);

    const setCurrentDate = () => {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);
        setDate(dateStr);
    };

    const loadData = async () => {
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            const currentMonth = new Date().toISOString().slice(0, 7);
            const [expensesData, categoriesData, total] = await Promise.all([
                expenseService.getExpensesByMonth(userId, currentMonth),
                expenseService.getAllCategories(),
                expenseService.getTotalExpensesForMonth(userId, currentMonth),
            ]);

            setExpenses(expensesData);
            setCategories(categoriesData);
            setMonthlyTotal(total);
        } catch (error) {
            console.error('Error loading expenses:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const handleAddExpense = async () => {
        if (!selectedCategory || !amount || !date) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
            return;
        }

        setLoading(true);
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            await expenseService.createExpense(userId, {
                categoryId: selectedCategory,
                amount: parseFloat(amount),
                description,
                date,
            });

            Alert.alert('Succès', 'Dépense ajoutée avec succès');
            resetForm();
            setModalVisible(false);
            loadData();
        } catch (error) {
            Alert.alert('Erreur', 'Impossible d\'ajouter la dépense');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteExpense = async (expenseId: number) => {
        Alert.alert(
            'Confirmation',
            'Voulez-vous vraiment supprimer cette dépense ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await expenseService.deleteExpense(expenseId);
                            loadData();
                        } catch (error) {
                            Alert.alert('Erreur', 'Impossible de supprimer la dépense');
                        }
                    },
                },
            ]
        );
    };

    const resetForm = () => {
        setSelectedCategory(null);
        setAmount('');
        setDescription('');
        setCurrentDate();
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const getCategoryDetails = (categoryId: number) => {
        const category = categories.find(c => c.id === categoryId);
        return {
            icon: category?.icon || 'ellipsis-horizontal',
            color: category?.color || Colors.other,
        };
    };

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Monthly Total */}
                <Card style={styles.totalCard}>
                    <Text style={styles.totalLabel}>Total des dépenses ce mois</Text>
                    <Text style={styles.totalAmount}>{monthlyTotal.toFixed(2)} DH</Text>
                </Card>

                {/* Expenses List */}
                <Card>
                    <Text style={styles.cardTitle}>Dépenses du mois</Text>
                    {expenses.length > 0 ? (
                        expenses.map((expense) => {
                            const { icon, color } = getCategoryDetails(expense.categoryId);
                            return (
                                <ExpenseItem
                                    key={expense.id}
                                    expense={expense}
                                    categoryIcon={icon}
                                    categoryColor={color}
                                    onPress={() => handleDeleteExpense(expense.id)}
                                />
                            );
                        })
                    ) : (
                        <Text style={styles.emptyText}>Aucune dépense ce mois</Text>
                    )}
                </Card>
            </ScrollView>

            {/* Add Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
            >
                <Ionicons name="add" size={28} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Add Expense Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Ajouter une dépense</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <Text style={styles.label}>Catégorie *</Text>
                            <View style={styles.categoriesGrid}>
                                {categories.map((category) => (
                                    <TouchableOpacity
                                        key={category.id}
                                        style={[
                                            styles.categoryButton,
                                            selectedCategory === category.id && styles.categoryButtonSelected,
                                            { borderColor: category.color },
                                        ]}
                                        onPress={() => setSelectedCategory(category.id)}
                                    >
                                        <Ionicons
                                            name={category.icon as any}
                                            size={24}
                                            color={selectedCategory === category.id ? category.color : Colors.textLight}
                                        />
                                        <Text style={[
                                            styles.categoryButtonText,
                                            selectedCategory === category.id && { color: category.color },
                                        ]}>
                                            {category.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Input
                                label="Montant (DH) *"
                                value={amount}
                                onChangeText={setAmount}
                                placeholder="100.00"
                                keyboardType="decimal-pad"
                            />

                            <Input
                                label="Description"
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Facture internet, courses..."
                            />

                            <Input
                                label="Date (AAAA-MM-JJ) *"
                                value={date}
                                onChangeText={setDate}
                                placeholder="2024-01-15"
                            />

                            <Button
                                title="Ajouter"
                                onPress={handleAddExpense}
                                loading={loading}
                            />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        padding: 16,
        paddingBottom: 80,
    },
    totalCard: {
        backgroundColor: Colors.error,
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: 4,
    },
    totalAmount: {
        fontSize: 32,
        fontWeight: 700,
        color: '#FFFFFF',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 700,
        color: Colors.text,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textLight,
        textAlign: 'center',
        paddingVertical: 20,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 700,
        color: Colors.text,
    },
    label: {
        fontSize: 14,
        fontWeight: 600,
        color: Colors.text,
        marginBottom: 12,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    categoryButton: {
        width: '30%',
        aspectRatio: 1,
        borderWidth: 2,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.surface,
    },
    categoryButtonSelected: {
        backgroundColor: Colors.surfaceLight,
    },
    categoryButtonText: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 4,
        textAlign: 'center',
    },
});
