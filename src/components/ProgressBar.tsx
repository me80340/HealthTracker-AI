import { View, Text } from 'react-native';

interface ProgressBarProps {
    progress: number; // 0 to 1
    color?: string;
    label?: string;
}

export function ProgressBar({ progress, color = 'bg-blue-500', label }: ProgressBarProps) {
    const width = Math.min(Math.max(progress, 0), 1) * 100;

    return (
        <View className="w-full">
            {label && <Text className="text-gray-500 mb-1 text-sm">{label}</Text>}
            <View className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                <View className={`h-full ${color}`} style={{ width: `${width}%` }} />
            </View>
        </View>
    );
}
