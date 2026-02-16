import { View, ViewProps } from 'react-native';
import { cssInterop } from 'nativewind';

cssInterop(View, { className: 'style' });

interface CardProps extends ViewProps {
    className?: string;
}

export function Card({ children, className, ...props }: CardProps) {
    return (
        <View className={`bg-white rounded-2xl p-4 shadow-sm ${className}`} {...props}>
            {children}
        </View>
    );
}
