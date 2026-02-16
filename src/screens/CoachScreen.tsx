import { useCallback, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { getWeeklyHistory } from '../services/db';
import { getCoachTips } from '../services/ai';
import { Sparkles, Lightbulb } from 'lucide-react-native';

export default function CoachScreen() {
    const [tips, setTips] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [lastFetch, setLastFetch] = useState<string | null>(null);

    const fetchAdvice = useCallback(async () => {
        // Basic caching strategy: only fetch once per day or session to save API calls
        const today = new Date().toISOString().split('T')[0];
        if (lastFetch === today && tips.length > 0) return;

        setLoading(true);
        try {
            const history = await getWeeklyHistory();
            const newTips = await getCoachTips(history);
            setTips(newTips);
            setLastFetch(today);
        } catch (e) {
            console.error(e);
            setTips(["Could not load tips today.", "Stay active!", "Drink Water."]);
        } finally {
            setLoading(false);
        }
    }, [lastFetch, tips.length]);

    useFocusEffect(
        useCallback(() => {
            fetchAdvice();
        }, [fetchAdvice])
    );

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                <Text className="text-3xl font-bold text-slate-900 mb-2">AI Coach</Text>

                <Card className="bg-indigo-600">
                    <View className="flex-row items-center gap-3 mb-2">
                        <Sparkles size={24} color="white" />
                        <Text className="text-white font-bold text-lg">Morning Briefing</Text>
                    </View>
                    <Text className="text-indigo-100">
                        I've analyzed your last 7 days of activity. Here is your personalized plan for today.
                    </Text>
                </Card>

                {loading ? (
                    <View className="py-20">
                        <ActivityIndicator size="large" color="#4f46e5" />
                        <Text className="text-center text-slate-500 mt-4">Analyzing your health data...</Text>
                    </View>
                ) : (
                    <View className="gap-4">
                        {tips.map((tip, index) => (
                            <Card key={index} className="flex-row gap-4 items-start">
                                <View className="bg-yellow-100 p-2 rounded-full mt-1">
                                    <Lightbulb size={20} color="#ca8a04" />
                                </View>
                                <Text className="flex-1 text-slate-700 text-lg leading-6">{tip}</Text>
                            </Card>
                        ))}
                    </View>
                )}

            </ScrollView>
        </SafeAreaView>
    );
}
