import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { logSleep, getSleepLogs } from '../services/db';
import { Moon, Plus } from 'lucide-react-native';

export default function SleepScreen() {
    const [hours, setHours] = useState('');
    const [logs, setLogs] = useState<any[]>([]);

    const today = new Date().toISOString().split('T')[0];

    const loadLogs = useCallback(async () => {
        try {
            const data = await getSleepLogs(today);
            setLogs(data);
        } catch (e) {
            console.error(e);
        }
    }, [today]);

    useFocusEffect(
        useCallback(() => {
            loadLogs();
        }, [loadLogs])
    );

    const handleSave = async () => {
        const h = parseFloat(hours);
        if (isNaN(h) || h <= 0 || h > 24) {
            Alert.alert("Invalid Input", "Please enter a valid number of hours");
            return;
        }

        await logSleep(today, h, "Good"); // Defaulting quality for now
        setHours('');
        await loadLogs();
        Alert.alert("Success", "Sleep logged!");
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                    <Text className="text-3xl font-bold text-slate-900 mb-2">Sleep</Text>

                    <Card>
                        <View className="flex-row items-center gap-3 mb-4">
                            <View className="bg-indigo-100 p-2 rounded-full">
                                <Moon size={24} color="#6366f1" />
                            </View>
                            <Text className="text-lg font-bold text-slate-800">Log Sleep</Text>
                        </View>

                        <View className="flex-row items-center gap-4">
                            <TextInput
                                className="flex-1 bg-slate-100 p-4 rounded-xl text-lg"
                                placeholder="Hours (e.g. 7.5)"
                                keyboardType="numeric"
                                value={hours}
                                onChangeText={setHours}
                            />
                            <TouchableOpacity onPress={handleSave} className="bg-indigo-500 p-4 rounded-xl">
                                <Plus size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                    </Card>

                    <Text className="text-xl font-bold text-slate-800 mt-4">Today's Logs</Text>

                    {logs.length === 0 ? (
                        <Text className="text-slate-500 italic">No sleep logged for today.</Text>
                    ) : (
                        logs.map((log) => (
                            <Card key={log.id} className="flex-row justify-between items-center mb-2">
                                <Text className="text-lg font-medium text-slate-700">{log.hours} hours</Text>
                                <Text className="text-slate-500 bg-slate-100 px-2 py-1 rounded text-xs">Quality: {log.quality}</Text>
                            </Card>
                        ))
                    )}

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
