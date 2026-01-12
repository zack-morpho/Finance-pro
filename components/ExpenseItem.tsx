import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Expense } from '../types';

interface ExpenseItemProps {
    expense: Expense;
    onPress?: () => void;
    categoryIcon?: string;
    categoryColor?: string;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({
    expense,
    onPress,
    categoryIcon = 'ellipsis-horizontal',
    categoryColor,
}) => {
    const { theme } = useTheme();
    const { t, language, isRTL } = useLanguage();
    const Colors = Themes[theme];

    // Use default category color if not provided
    const finalCategoryColor = categoryColor || Colors.textSecondary;

    const dateLocale = language === 'ar' ? 'ar-SA' : language === 'en' ? 'en-US' : 'fr-FR';

    const formatDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(dateLocale, { day: '2-digit', month: 'short' });
    };

    const formatCurrency = (amount: number): string => {
        return `${amount.toFixed(2)} DH`;
    };

    const containerStyle: any = {
        flexDirection: isRTL ? 'row-reverse' : 'row',
    };

    const iconStyle: any = isRTL ? {
        marginLeft: Spacing.md,
        marginRight: 0,
    } : {
        marginRight: Spacing.md,
        marginLeft: 0,
    };

    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };
    const rightAlign: any = isRTL ? { alignItems: 'flex-start' } : { alignItems: 'flex-end' };

    return (
        <TouchableOpacity
            style={[styles(Colors).container, containerStyle]}
            onPress={onPress}
            activeOpacity={onPress ? 0.7 : 1}
        >
            <View style={[styles(Colors).iconContainer, iconStyle, { backgroundColor: finalCategoryColor + '15' }]}>
                <Ionicons name={categoryIcon as any} size={24} color={finalCategoryColor} />
            </View>

            <View style={styles(Colors).content}>
                <Text style={[styles(Colors).category, textAlign]}>{expense.categoryName || t('category')}</Text>
                <Text style={[styles(Colors).description, textAlign]} numberOfLines={1}>
                    {expense.description || ''}
                </Text>
            </View>

            <View style={[styles(Colors).rightContent, rightAlign]}>
                <Text style={styles(Colors).amount}>-{formatCurrency(expense.amount)}</Text>
                <Text style={styles(Colors).date}>{formatDate(expense.date)}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    container: {
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flex: 1,
    },
    category: {
        ...Typography.bodyLarge,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 2,
    },
    description: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    rightContent: {
        // Alignment handled dynamically
    },
    amount: {
        ...Typography.bodyLarge,
        fontWeight: '700',
        color: Colors.error,
        marginBottom: 2,
    },
    date: {
        ...Typography.caption,
        color: Colors.textTertiary,
    },
});
