import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Expense } from '../types';
import { Colors } from '../constants/colors';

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
    categoryColor = Colors.other,
}) => {
    const formatDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    };

    const formatCurrency = (amount: number): string => {
        return `${amount.toFixed(2)} DH`;
    };

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={onPress ? 0.7 : 1}
        >
            <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
                <Ionicons name={categoryIcon as any} size={24} color={categoryColor} />
            </View>

            <View style={styles.content}>
                <Text style={styles.category}>{expense.categoryName || 'Autre'}</Text>
                <Text style={styles.description} numberOfLines={1}>
                    {expense.description || 'Aucune description'}
                </Text>
            </View>

            <View style={styles.rightContent}>
                <Text style={styles.amount}>-{formatCurrency(expense.amount)}</Text>
                <Text style={styles.date}>{formatDate(expense.date)}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    content: {
        flex: 1,
    },
    category: {
        fontSize: 15,
        fontWeight: 600,
        color: Colors.text,
        marginBottom: 2,
    },
    description: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    rightContent: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 16,
        fontWeight: 700,
        color: Colors.error,
        marginBottom: 2,
    },
    date: {
        fontSize: 12,
        color: Colors.textLight,
    },
});
