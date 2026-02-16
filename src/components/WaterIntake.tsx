import { View, Text, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { Plus, Minus, Droplet } from 'lucide-react-native';

interface WaterIntakeProps {
    current: number;
    onAdd: () => void;
    onRemove: () => void;
}

export function WaterIntake({ current, onAdd, onRemove }: WaterIntakeProps) {
    return (
        <Card className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
                <View className="bg-blue-100 p-2 rounded-full">
                    <Droplet size={24} color="#3b82f6" fill="#3b82f6" />
                </View>
                <View>
                    <Text className="text-lg font-bold text-slate-800">Water</Text>
                    <Text className="text-slate-500">{current} glasses</Text>
                </View>
            </View>

            <View className="flex-row items-center gap-2">
                <TouchableOpacity onPress={onRemove} className="bg-slate-100 p-2 rounded-full">
                    <Minus size={20} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity onPress={onAdd} className="bg-blue-500 p-2 rounded-full">
                    <Plus size={20} color="white" />
                </TouchableOpacity>
            </View>
        </Card>
    );
}
