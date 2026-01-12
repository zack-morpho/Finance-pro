import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, View } from 'react-native';
import { Themes } from '../constants/colors';
import { Spacing, BorderRadius, Shadows } from '../constants/spacing';
import { Typography } from '../constants/typography';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'outline';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
    leftIcon?: string;
    textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
    leftIcon,
    textStyle,
}) => {
    const { theme } = useTheme();
    const Colors = Themes[theme];

    const getButtonStyle = (): ViewStyle => {
        const baseStyle = styles(Colors).button;

        switch (variant) {
            case 'secondary':
                return { ...baseStyle, backgroundColor: Colors.secondary };
            case 'danger':
                return { ...baseStyle, backgroundColor: Colors.error };
            case 'outline':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderColor: Colors.primary,
                    ...Shadows.sm, // Lighter shadow for outline
                };
            default:
                return { ...baseStyle, backgroundColor: Colors.primary };
        }
    };

    const getTextStyle = (): TextStyle => {
        const baseTextStyle = variant === 'outline' ? { ...styles(Colors).text, color: Colors.primary } : styles(Colors).text;
        return textStyle ? { ...baseTextStyle, ...textStyle } : baseTextStyle;
    };

    const getIconColor = () => {
        if (textStyle && (textStyle as any).color) return (textStyle as any).color;
        return variant === 'outline' ? Colors.primary : Colors.textInverse;
    };

    return (
        <TouchableOpacity
            style={[getButtonStyle(), disabled && styles(Colors).disabled, style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={getIconColor()} size={20} />
            ) : (
                <View style={styles(Colors).content}>
                    {leftIcon && <Ionicons name={leftIcon as any} size={20} color={getIconColor()} style={{ marginRight: Spacing.sm }} />}
                    <Text style={getTextStyle()}>{title}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    button: {
        paddingVertical: 14,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 50,
        ...Shadows.md,
    },
    text: {
        ...Typography.button,
        color: Colors.textInverse,
    },
    disabled: {
        opacity: 0.5,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
