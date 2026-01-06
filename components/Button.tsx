import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Colors } from '../constants/colors';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'outline';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
}) => {
    const getButtonStyle = (): ViewStyle => {
        const baseStyle = styles.button;

        switch (variant) {
            case 'secondary':
                return { ...baseStyle, backgroundColor: Colors.secondary };
            case 'danger':
                return { ...baseStyle, backgroundColor: Colors.error };
            case 'outline':
                return { ...baseStyle, backgroundColor: 'transparent', borderWidth: 2, borderColor: Colors.primary };
            default:
                return { ...baseStyle, backgroundColor: Colors.primary };
        }
    };

    const getTextStyle = (): TextStyle => {
        return variant === 'outline' ? { ...styles.text, color: Colors.primary } : styles.text;
    };

    return (
        <TouchableOpacity
            style={[getButtonStyle(), disabled && styles.disabled, style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'outline' ? Colors.primary : '#FFFFFF'} size={20} />
            ) : (
                <Text style={getTextStyle()}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 50,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    text: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 600,
    },
    disabled: {
        opacity: 0.5,
    },
});
