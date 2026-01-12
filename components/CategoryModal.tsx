import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from './Input';
import { Button } from './Button';
import { Themes } from '../constants/colors';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Category } from '../types';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants/category_assets';
import { expenseService } from '../services/expense.service';
import { KeyboardAvoider } from './KeyboardAvoider';

interface CategoryModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    userId: number;
    category?: Category | null;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
    visible,
    onClose,
    onSuccess,
    userId,
    category,
}) => {
    const { theme } = useTheme();
    const { t, isRTL } = useLanguage();
    const Colors = Themes[theme];

    const [name, setName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState(CATEGORY_ICONS[0]);
    const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (category) {
            setName(category.name);
            setSelectedIcon(category.icon);
            setSelectedColor(category.color);
        } else {
            setName('');
            setSelectedIcon(CATEGORY_ICONS[0]);
            setSelectedColor(CATEGORY_COLORS[0]);
        }
    }, [category, visible]);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert(t('error'), 'Veuillez saisir un nom pour la catégorie'); // Keep specific msg or generic
            return;
        }

        setLoading(true);
        try {
            if (category) {
                await expenseService.updateCategory(category.id, userId, name, selectedIcon, selectedColor);
                Alert.alert(t('success'), 'Catégorie modifiée avec succès');
            } else {
                await expenseService.createCategory(userId, name, selectedIcon, selectedColor);
                Alert.alert(t('success'), 'Catégorie créée avec succès');
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            Alert.alert(t('error'), error.message || 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!category) return;

        Alert.alert(
            t('confirm'),
            'Voulez-vous vraiment supprimer cette catégorie ? Cela n\'est possible que si aucune dépense n\'y est associée.',
            [
                { text: t('cancel'), style: 'cancel' },
                {
                    text: t('delete'),
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            await expenseService.deleteCategory(category.id, userId);
                            Alert.alert(t('success'), 'Catégorie supprimée avec succès');
                            onSuccess();
                            onClose();
                        } catch (error: any) {
                            Alert.alert(t('error'), error.message || 'Impossible de supprimer la catégorie');
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const predictIcon = (text: string) => {
        const lowerText = text.toLowerCase();
        const KEYWORDS: Record<string, string> = {
            'wifi': 'wifi', 'internet': 'wifi', 'box': 'wifi', 'fibre': 'wifi',
            'elec': 'flash', 'ste': 'flash', 'lumi': 'flash', 'élec': 'flash', 'courant': 'flash',
            'eau': 'water', 'facture': 'water', 'plombier': 'water',
            'auto': 'car', 'voiture': 'car', 'essence': 'car', 'diesel': 'car', 'garage': 'car', 'taxis': 'car', 'uber': 'car',
            'restau': 'restaurant', 'mcdo': 'restaurant', 'burger': 'restaurant', 'pizza': 'restaurant', 'repas': 'restaurant', 'manger': 'restaurant',
            'course': 'cart', 'marché': 'cart', 'super': 'cart', 'lidl': 'cart', 'bim': 'cart', 'marjane': 'cart', 'carrefour': 'cart',
            'loyer': 'home', 'maison': 'home', 'appart': 'home', 'immo': 'home',
            'santé': 'medical', 'medecin': 'medical', 'pharma': 'medical', 'docteur': 'medical', 'medicament': 'medical',
            'sport': 'fitness', 'gym': 'fitness', 'fit': 'fitness', 'foot': 'fitness',
            'école': 'school', 'scolaire': 'school', 'etude': 'school', 'cour': 'school',
            'bus': 'bus', 'billet': 'bus', 'tram': 'bus', 'train': 'bus',
            'voyage': 'airplane', 'avion': 'airplane', 'holidays': 'airplane', 'vacance': 'airplane',
            'cadeau': 'gift', 'anniv': 'gift', 'plaisir': 'gift',
            'jeu': 'game-controller', 'gaming': 'game-controller', 'ps5': 'game-controller', 'xbox': 'game-controller',
            'vetement': 'shirt', 'habit': 'shirt', 'mode': 'shirt', 'zara': 'shirt', 'hm': 'shirt',
            'telephone': 'call', 'tel': 'call', 'mobile': 'call', 'inwi': 'call', 'orange': 'call', 'maroc telecom': 'call',
            'netflix': 'tv', 'spotify': 'musical-notes', 'cinema': 'videocam', 'film': 'videocam'
        };

        for (const [key, icon] of Object.entries(KEYWORDS)) {
            if (lowerText.includes(key)) {
                setSelectedIcon(icon);
                return;
            }
        }
    };

    const handleNameChange = (text: string) => {
        setName(text);
        if (!category) {
            predictIcon(text);
        }
    };

    const alignStyle: any = isRTL ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' };
    const textAlign: any = isRTL ? { textAlign: 'right' } : { textAlign: 'left' };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <KeyboardAvoider style={styles(Colors).modalOverlay} offset={20}>
                <View style={styles(Colors).modalContent}>
                    <View style={[styles(Colors).modalHeader, alignStyle]}>
                        <Text style={styles(Colors).modalTitle}>
                            {category ? t('edit') : t('add') + ' ' + t('category')}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={Colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Input
                            label={t('name')}
                            value={name}
                            onChangeText={handleNameChange}
                            placeholder="ex: Loisirs, Cadeaux..."
                            style={textAlign}
                        />

                        <Text style={[styles(Colors).label, textAlign]}>{t('icon')}</Text>
                        <View style={[styles(Colors).iconGrid, isRTL && { direction: 'rtl' }]}>
                            {CATEGORY_ICONS.map((icon) => (
                                <TouchableOpacity
                                    key={icon}
                                    style={[
                                        styles(Colors).iconButton,
                                        selectedIcon === icon && { backgroundColor: selectedColor + '20', borderColor: selectedColor },
                                    ]}
                                    onPress={() => setSelectedIcon(icon)}
                                >
                                    <Ionicons
                                        name={icon as any}
                                        size={24}
                                        color={selectedIcon === icon ? selectedColor : Colors.textLight}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={[styles(Colors).label, textAlign]}>{t('color')}</Text>
                        <View style={[styles(Colors).colorGrid, isRTL && { direction: 'rtl' }]}>
                            {CATEGORY_COLORS.map((color) => (
                                <TouchableOpacity
                                    key={color}
                                    style={[
                                        styles(Colors).colorButton,
                                        { backgroundColor: color },
                                        selectedColor === color && styles(Colors).colorButtonSelected,
                                    ]}
                                    onPress={() => setSelectedColor(color)}
                                />
                            ))}
                        </View>
                    </ScrollView>

                    <View style={[styles(Colors).footer, isRTL && { flexDirection: 'row-reverse' }]}>
                        {category && (
                            <Button
                                title={t('delete')}
                                onPress={handleDelete}
                                variant="danger"
                                style={styles(Colors).deleteButton}
                                loading={loading}
                            />
                        )}
                        <Button
                            title={category ? t('update') : t('save')} // or create
                            onPress={handleSave}
                            style={styles(Colors).saveButton}
                            loading={loading}
                        />
                    </View>
                </View>
            </KeyboardAvoider>
        </Modal>
    );
};

const styles = (Colors: any) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: 24,
        maxHeight: '90%',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 12,
        marginTop: 16,
    },
    iconGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 8,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
        backgroundColor: Colors.surfaceLight,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    colorButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    colorButtonSelected: {
        borderWidth: 3,
        borderColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
        marginBottom: 12,
    },
    deleteButton: {
        flex: 1,
    },
    saveButton: {
        flex: 2,
    },
});
