import { Category } from '../types';
import { Colors } from './colors';

export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
    {
        name: 'WiFi',
        icon: 'wifi',
        color: Colors.wifi,
    },
    {
        name: 'Électricité',
        icon: 'flash',
        color: Colors.electricity,
    },
    {
        name: 'Eau',
        icon: 'water',
        color: Colors.water,
    },
    {
        name: 'Transport',
        icon: 'car',
        color: Colors.transport,
    },
    {
        name: 'Alimentation',
        icon: 'restaurant',
        color: Colors.food,
    },
    {
        name: 'Autre',
        icon: 'ellipsis-horizontal',
        color: Colors.other,
    },
];
