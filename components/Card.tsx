import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { useTheme } from '../context/ThemeContext';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({ children, style }) => {
    const { theme } = useTheme();
    const Colors = Themes[theme];

    return <View style={[styles(Colors).card, style]}>{children}</View>;
};

const styles = (Colors: any) => StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        ...Shadows.md,
        marginBottom: Spacing.md,
    },
});
