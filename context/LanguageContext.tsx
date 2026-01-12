import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, Language } from '../constants/translations';

type LanguageContextType = {
    language: Language;
    setLanguage: (lang: Language) => Promise<void>;
    t: (key: keyof typeof translations['fr']) => string;
    isRTL: boolean;
};

const LanguageContext = createContext<LanguageContextType>({
    language: 'fr',
    setLanguage: async () => { },
    t: (key) => key,
    isRTL: false,
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>('fr');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        loadLanguage();
    }, []);

    const loadLanguage = async () => {
        try {
            const stored = await AsyncStorage.getItem('app_language');
            if (stored && (stored === 'fr' || stored === 'en' || stored === 'ar')) {
                setLanguageState(stored as Language);
            }
        } catch (e) {
            console.error('Failed to load language', e);
        } finally {
            setIsLoaded(true);
        }
    };

    const setLanguage = async (lang: Language) => {
        setLanguageState(lang);
        await AsyncStorage.setItem('app_language', lang);
    };

    const t = (key: keyof typeof translations['fr']) => {
        return translations[language][key] || key;
    };

    if (!isLoaded) {
        return null; // Or a splash screen
    }

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, isRTL: language === 'ar' }}>
            {children}
        </LanguageContext.Provider>
    );
};
