import React from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    ViewStyle,
    TouchableWithoutFeedback,
    Keyboard,
    View,
} from 'react-native';

interface KeyboardAvoiderProps {
    children: React.ReactNode;
    style?: ViewStyle;
    contentContainerStyle?: ViewStyle;
    offset?: number;
}

export const KeyboardAvoider: React.FC<KeyboardAvoiderProps> = ({
    children,
    style,
    contentContainerStyle,
    offset = 0,
}) => {
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={Platform.OS === 'ios' ? offset : 0}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={[styles.inner, style, contentContainerStyle]}>
                    {children}
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    inner: {
        flex: 1,
    },
});
