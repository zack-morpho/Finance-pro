import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
    TouchableOpacity,
    Alert
} from 'react-native';
import { PieChart, LineChart } from 'react-native-chart-kit';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { ExpenseItem } from '../../components/ExpenseItem';
import { authService } from '../../services/auth.service';
import { reportService } from '../../services/report.service';
import { expenseService } from '../../services/expense.service';
import { salaryService } from '../../services/salary.service';
import { budgetService } from '../../services/budget.service';
import { exportService } from '../../services/export.service';
import { Themes } from '../../constants/colors';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { MonthlySummary, Expense, Salary, Category, BudgetStatus } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { BalanceCard } from '../../components/BalanceCard';
import { CategoryItem } from '../../components/CategoryItem';
import { Spacing } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

export default function DashboardScreen() {
    const router = useRouter();
    const { theme, toggleTheme, isDark } = useTheme();
    const { t, language, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [summary, setSummary] = useState<MonthlySummary | null>(null);
    const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
    const [currentSalary, setCurrentSalary] = useState<Salary | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [history, setHistory] = useState<MonthlySummary[]>([]);
    const [budgets, setBudgets] = useState<BudgetStatus[]>([]);

    const screenWidth = Dimensions.get('window').width;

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

            const currentMonth = new Date().toISOString().slice(0, 7);
            const [summaryData, expenses, salary, cats, historyData, budgetData] = await Promise.all([
                reportService.getCurrentMonthSummary(userId),
                expenseService.getRecentExpenses(userId, 5),
                salaryService.getCurrentMonthSalary(userId),
                expenseService.getAllCategories(userId),
                reportService.getMonthlyHistory(userId, 6),
                budgetService.getBudgetsWithStatus(userId, currentMonth),
            ]);

            setSummary(summaryData);
            setRecentExpenses(expenses);
            setCurrentSalary(salary);
            setCategories(cats);
            setHistory(historyData.reverse());
            setBudgets(budgetData);

            // Alert for budget exceeding 80%
            budgetData.forEach(b => {
                if (b.percentage >= 80) {
                    Alert.alert(
                        t('budget_reminder'),
                        `${t('warning_delete')} ${b.categoryName} (${b.percentage.toFixed(0)}%)` // Using warning key as generic 'warning' isn't available, maybe I should just use generic text
                    );
                }
            });
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleExportPDF = async () => {
        if (!summary) {
            Alert.alert(t('error'), 'Aucune donnée de résumé disponible');
            return;
        }
        if (recentExpenses.length === 0) {
            // We can still export even if no recent expenses shown in dashboard, 
            // because we fetch allExpenses for the month anyway.
            // But let's check if we want to allow it. 
            // The logic below fetches 'allMonthExpenses'. So we don't need recentExpenses check.
        }
        try {
            const userId = await authService.getCurrentUserId();
            if (!userId) return;
            if (!userId) return;
            const [allMonthExpenses, user] = await Promise.all([
                expenseService.getExpensesByMonth(userId, summary.month),
                authService.getCurrentUser()
            ]);
            await exportService.exportToPDF(
                summary,
                allMonthExpenses,
                `Rapport_${summary.month}`,
                user?.fullName || 'Utilisateur',
                t('app_name')
            );
        } catch (error) {
            Alert.alert(t('error'), 'Impossible de générer le PDF');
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

    const dateLocale = language === 'ar' ? 'ar-SA' : language === 'en' ? 'en-US' : 'fr-FR';
    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    if (loading) {
        return (
            <View style={styles(Colors).loadingContainer}>
                <ActivityIndicator size={24} color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles(Colors).container} edges={['top']}>
            <ScrollView
                style={styles(Colors).container}
                contentContainerStyle={styles(Colors).content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <View style={[styles(Colors).headerRow, alignStyle]}>
                    <View>
                        <Text style={[styles(Colors).welcome, textAlign]}>{t('dashboard_title')}</Text>
                        <Text style={[styles(Colors).dateText, textAlign]}>
                            {new Date().toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })}
                        </Text>
                    </View>
                    <View style={styles(Colors).headerActions}>
                        <TouchableOpacity onPress={handleExportPDF} style={[styles(Colors).themeToggle, { marginRight: 8, backgroundColor: Colors.secondary }]}>
                            <Ionicons name="share-outline" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={toggleTheme} style={styles(Colors).themeToggle}>
                            <Ionicons name={isDark ? 'sunny' : 'moon'} size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Balance Card */}
                {summary && (
                    <BalanceCard
                        balance={summary.balance}
                        income={summary.totalSalary}
                        expenses={summary.totalExpenses}
                        style={{ marginBottom: Spacing.lg }}
                    />
                )}

                {/* Monthly Trends */}
                {history.length > 1 && (
                    <Card>
                        <Text style={[styles(Colors).cardTitle, textAlign]}>{t('monthly_view')}</Text>
                        <LineChart
                            data={{
                                labels: history.map(h => {
                                    const [year, month] = h.month.split('-');
                                    // Basic month map, ideally use locale datestring
                                    const date = new Date(parseInt(year), parseInt(month) - 1);
                                    return date.toLocaleDateString(dateLocale, { month: 'short' });
                                }),
                                datasets: [
                                    {
                                        data: history.map(h => h.totalSalary),
                                        color: (opacity = 1) => Colors.success,
                                        strokeWidth: 2
                                    },
                                    {
                                        data: history.map(h => h.totalExpenses),
                                        color: (opacity = 1) => Colors.error,
                                        strokeWidth: 2
                                    }
                                ],
                                legend: [t('income'), t('expenses')]
                            }}
                            width={screenWidth - 64}
                            height={220}
                            chartConfig={{
                                backgroundColor: Colors.surface,
                                backgroundGradientFrom: Colors.surface,
                                backgroundGradientTo: Colors.surface,
                                decimalPlaces: 0,
                                color: (opacity = 1) => Colors.textSecondary,
                                labelColor: (opacity = 1) => Colors.textSecondary,
                                style: {
                                    borderRadius: 16
                                },
                                propsForDots: {
                                    r: '4',
                                    strokeWidth: '2',
                                }
                            }}
                            bezier
                            style={{
                                marginVertical: 8,
                                borderRadius: 16
                            }}
                        />
                    </Card>
                )}

                {/* Budgets Progress */}
                {budgets.length > 0 && (
                    <View style={{ marginBottom: Spacing.lg }}>
                        <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('monthly_budget')}</Text>
                        {budgets.map(budget => {
                            const categoryDetails = getCategoryDetails(budget.categoryId);
                            return (
                                <CategoryItem
                                    key={budget.id}
                                    name={budget.categoryName || t('category')}
                                    spent={budget.spent}
                                    budget={budget.amount}
                                    icon={categoryDetails.icon}
                                    color={categoryDetails.color}
                                />
                            );
                        })}
                    </View>
                )}

                {/* Expense Breakdown Chart */}
                {summary && summary.expensesByCategory.length > 0 && (
                    <View style={{ marginBottom: Spacing.lg }}>
                        <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('expenses')}</Text>
                        <Card>
                            <PieChart
                                data={summary.expensesByCategory.map(cat => ({
                                    name: cat.categoryName,
                                    population: cat.total,
                                    color: cat.categoryColor,
                                    legendFontColor: Colors.textSecondary,
                                    legendFontSize: 12
                                }))}
                                width={screenWidth - 64}
                                height={200}
                                chartConfig={{
                                    color: (opacity = 1) => Colors.text,
                                }}
                                accessor={"population"}
                                backgroundColor={"transparent"}
                                paddingLeft={"15"}
                                center={[10, 0]}
                                absolute
                            />
                        </Card>
                    </View>
                )}

                {/* Recent Expenses */}
                <View style={{ marginBottom: Spacing.lg }}>
                    <Text style={[styles(Colors).sectionTitle, textAlign]}>{t('recent_transactions')}</Text>
                    <Card>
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
                            <Text style={[styles(Colors).emptyText, textAlign]}>{t('no_transactions')}</Text>
                        )}
                    </Card>
                </View>

                {/* Expense Breakdown List */}
                {summary && summary.expensesByCategory.length > 0 && (
                    <Card>
                        <Text style={[styles(Colors).cardTitle, textAlign]}>{t('category')}</Text>
                        {summary.expensesByCategory.map((cat) => (
                            <View key={cat.categoryId} style={[styles(Colors).categoryRow, alignStyle]}>
                                <View style={styles(Colors).categoryInfo}>
                                    <View style={[styles(Colors).categoryDot, { backgroundColor: cat.categoryColor }]} />
                                    <Text style={styles(Colors).categoryName}>{cat.categoryName}</Text>
                                </View>
                                <Text style={styles(Colors).categoryAmount}>{formatCurrency(cat.total)}</Text>
                            </View>
                        ))}
                    </Card>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    content: {
        padding: Spacing.md,
        paddingBottom: 32,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    welcome: {
        ...Typography.h2,
        color: Colors.text,
    },
    dateText: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    themeToggle: {
        padding: 10,
        borderRadius: 25,
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    cardTitle: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.text,
        marginBottom: Spacing.md,
        paddingHorizontal: 4,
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
        fontWeight: '600',
        color: Colors.text,
    },
});
