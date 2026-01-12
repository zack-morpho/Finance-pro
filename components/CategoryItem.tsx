import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';

interface CategoryItemProps {
    name: string;
    spent: number;
    budget: number;
    icon: string;
    color: string;
    currency?: string;
    style?: ViewStyle;
    hideProgress?: boolean;
}

export const CategoryItem: React.FC<CategoryItemProps> = ({
    name,
    spent,
    budget,
    icon,
    color,
    currency = 'DH',
    style,
    hideProgress = false,
}) => {
    const { theme } = useTheme();
    const Colors = Themes[theme];

    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    const isWarning = percentage >= 80 && percentage < 100;
    const isDanger = percentage >= 100;

    // Progress bar color
    let progressColor = Colors.success;
    if (isWarning) progressColor = Colors.warning;
    if (isDanger) progressColor = Colors.error;

    return (
        <View style={[styles(Colors).container, style]}>
            {/* Icon & Name */}
            <View style={styles(Colors).header}>
                <View style={styles(Colors).iconRow}>
                    <View style={[styles(Colors).iconContainer, { backgroundColor: color + '20' }]}>
                        <Ionicons name={icon as any} size={24} color={color} />
                    </View>
                    <View style={styles(Colors).textContainer}>
                        <Text style={styles(Colors).categoryName}>{name}</Text>
                        <Text style={styles(Colors).budgetText}>
                            {spent.toLocaleString('fr-FR')} {budget > 0 ? `/ ${budget.toLocaleString('fr-FR')}` : ''} {currency}
                        </Text>
                    </View>
                </View>

                {/* Percentage Badge */}
                {!hideProgress && budget > 0 && (
                    <View style={[
                        styles(Colors).badge,
                        { backgroundColor: progressColor + '15' }
                    ]}>
                        <Text style={[styles(Colors).badgeText, { color: progressColor }]}>
                            {percentage.toFixed(0)}%
                        </Text>
                    </View>
                )}
            </View>

            {/* Progress Bar */}
            {!hideProgress && budget > 0 && (
                <View style={styles(Colors).progressContainer}>
                    <View
                        style={[
                            styles(Colors).progressBar,
                            {
                                width: `${Math.min(percentage, 100)}%`,
                                backgroundColor: progressColor
                            }
                        ]}
                    />
                </View>
            )}
        </View>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        ...Shadows.sm,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    iconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    textContainer: {
        flex: 1,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 2,
    },
    budgetText: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    badgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    progressContainer: {
        height: 6,
        backgroundColor: Colors.surfaceLight,
        borderRadius: BorderRadius.sm,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: BorderRadius.sm,
    },
});
