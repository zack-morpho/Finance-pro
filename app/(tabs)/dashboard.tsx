import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/Card';
import { SalaryCard } from '../../components/SalaryCard';
import { ExpenseItem } from '../../components/ExpenseItem';
import { authService } from '../../services/auth.service';
import { reportService } from '../../services/report.service';
import { expenseService } from '../../services/expense.service';
import { salaryService } from '../../services/salary.service';
import { Colors } from '../../constants/colors';
import { MonthlySummary, Expense, Salary, Category } from '../../types';

export default function DashboardScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [summary, setSummary] = useState<MonthlySummary | null>(null);
    const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
    const [currentSalary, setCurrentSalary] = useState<Salary | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const isAuth = await authService.isAuthenticated();
        if (!isAuth) {
            router.replace('/');
        } else {
            loadData();
        }
    };

    const loadData = async () => {
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;

            const [summaryData, expenses, salary, cats] = await Promise.all([
                reportService.getCurrentMonthSummary(userId),
                expenseService.getRecentExpenses(userId, 5),
                salaryService.getCurrentMonthSalary(userId),
                expenseService.getAllCategories(),
            ]);

            setSummary(summaryData);
            setRecentExpenses(expenses);
            setCurrentSalary(salary);
            setCategories(cats);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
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

    const formatCurrency = (amount: number): string => {
        return `${amount.toFixed(2)} DH`;
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size={24} color={Colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {/* Current Month Salary */}
            {currentSalary && <SalaryCard salary={currentSalary} />}

            {/* Monthly Summary */}
            {summary && (
                <Card>
                    <Text style={styles.cardTitle}>Résumé du mois</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Salaire total</Text>
                        <Text style={[styles.summaryValue, styles.positive]}>
                            +{formatCurrency(summary.totalSalary)}
                        </Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Dépenses totales</Text>
                        <Text style={[styles.summaryValue, styles.negative]}>
                            -{formatCurrency(summary.totalExpenses)}
                        </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.balanceLabel}>Reste</Text>
                        <Text style={[
                            styles.balanceValue,
                            summary.balance >= 0 ? styles.positive : styles.negative
                        ]}>
                            {formatCurrency(summary.balance)}
                        </Text>
                    </View>
                </Card>
            )}

            {/* Recent Expenses */}
            <Card>
                <Text style={styles.cardTitle}>Dépenses récentes</Text>
                {recentExpenses.length > 0 ? (
                    recentExpenses.map((expense) => {
                        const { icon, color } = getCategoryDetails(expense.categoryId);
                        return (
                            <ExpenseItem
                                key={expense.id}
                                expense={expense}
                                categoryIcon={icon}
                                categoryColor={color}
                            />
                        );
                    })
                ) : (
                    <Text style={styles.emptyText}>Aucune dépense enregistrée</Text>
                )}
            </Card>

            {/* Expense Breakdown */}
            {summary && summary.expensesByCategory.length > 0 && (
                <Card>
                    <Text style={styles.cardTitle}>Répartition par catégorie</Text>
                    {summary.expensesByCategory.map((cat) => (
                        <View key={cat.categoryId} style={styles.categoryRow}>
                            <View style={styles.categoryInfo}>
                                <View style={[styles.categoryDot, { backgroundColor: cat.categoryColor }]} />
                                <Text style={styles.categoryName}>{cat.categoryName}</Text>
                            </View>
                            <Text style={styles.categoryAmount}>{formatCurrency(cat.total)}</Text>
                        </View>
                    ))}
                </Card>
            )}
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 700,
        color: Colors.text,
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryLabel: {
        fontSize: 15,
        color: Colors.textSecondary,
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: 600,
    },
    positive: {
        color: Colors.success,
    },
    negative: {
        color: Colors.error,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 12,
    },
    balanceLabel: {
        fontSize: 17,
        fontWeight: 700,
        color: Colors.text,
    },
    balanceValue: {
        fontSize: 20,
        fontWeight: 700,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textLight,
        textAlign: 'center',
        paddingVertical: 20,
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    categoryDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 10,
    },
    categoryName: {
        fontSize: 15,
        color: Colors.text,
    },
    categoryAmount: {
        fontSize: 15,
        fontWeight: 600,
        color: Colors.text,
    },
});
