import { useCallback, useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, RefreshControl, Button, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pedometer } from 'expo-sensors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { WaterIntake } from '../components/WaterIntake';
import { initDB, getDailyStats, updateWater, updateSteps } from '../services/db';
import { initializeHealthConnect, requestHealthPermissions, getStepsForLast24Hours } from '../services/healthConnect';
import { Footprints, Flame } from 'lucide-react-native';

export default function DashboardScreen() {
    const [stats, setStats] = useState({ steps: 0, water: 0 });
    const [refreshing, setRefreshing] = useState(false);
    const [debugInfo, setDebugInfo] = useState('Init...');

    const today = new Date().toISOString().split('T')[0];
    const subscription = useRef<Pedometer.Subscription | null>(null);
    const previousStepCount = useRef<number | null>(null);

    const loadData = useCallback(async () => {
        try {
            await initDB();
            const data = await getDailyStats(today);

            // Try Health Connect (Android only)
            if (Platform.OS === 'android') {
                const isHcInitialized = await initializeHealthConnect();
                if (isHcInitialized) {
                    const granted = await requestHealthPermissions();
                    if (granted) {
                        const hcSteps = await getStepsForLast24Hours();
                        setDebugInfo(prev => `HC Steps: ${hcSteps}`);
                        if (hcSteps > data.steps) {
                            data.steps = hcSteps;
                            updateSteps(today, hcSteps).catch(console.error);
                        }
                    }
                }
            }

            setStats(prev => ({ ...prev, ...data }));
        } catch (e) {
            console.error(e);
            setDebugInfo(`DB/HC Error: ${e}`);
        }
    }, [today]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    useEffect(() => {
        const subscribe = async () => {
            try {
                const isAvailable = await Pedometer.isAvailableAsync();
                setDebugInfo(prev => `Avail: ${isAvailable}`);

                if (isAvailable) {
                    const perm = await Pedometer.requestPermissionsAsync();
                    setDebugInfo(prev => `${prev}, Perm: ${perm.granted}`);

                    if (perm.granted) {
                        previousStepCount.current = null; // Reset on new subscription
                        subscription.current = Pedometer.watchStepCount(result => {
                            if (previousStepCount.current === null) {
                                // First event: just store the current count (since boot on Android)
                                // Don't add anything yet.
                                previousStepCount.current = result.steps;
                                setDebugInfo(prev => `${prev}, First: ${result.steps}`);
                            } else {
                                // Subsequent events: calculate delta
                                const delta = result.steps - previousStepCount.current;
                                previousStepCount.current = result.steps;

                                if (delta > 0) {
                                    setStats(prev => {
                                        const newSteps = prev.steps + delta;
                                        updateSteps(today, newSteps).catch(console.error);
                                        setDebugInfo(`Steps: ${result.steps}, Delta: ${delta}`);
                                        return { ...prev, steps: newSteps };
                                    });
                                }
                            }
                        });
                    }
                } else {
                    setDebugInfo(prev => `${prev}, Pedometer Unavailable`);
                }
            } catch (e) {
                setDebugInfo(`Err: ${e}`);
            }
        };

        subscribe();

        return () => {
            subscription.current && subscription.current.remove();
            subscription.current = null;
        };
    }, [today]);

    const handleManualAddStep = () => {
        setStats(prev => {
            const newSteps = prev.steps + 10;
            updateSteps(today, newSteps).catch(console.error);
            return { ...prev, steps: newSteps };
        });
    };

    const handleWaterAdd = async () => {
        const newCount = stats.water + 1;
        setStats(prev => ({ ...prev, water: newCount }));
        await updateWater(today, newCount);
    };

    const handleWaterRemove = async () => {
        if (stats.water > 0) {
            const newCount = stats.water - 1;
            setStats(prev => ({ ...prev, water: newCount }));
            await updateWater(today, newCount);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, [loadData]);

    // Estimate calories: ~0.04 kcal per step
    const calories = Math.round(stats.steps * 0.04);

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <ScrollView
                contentContainerStyle={{ padding: 16, gap: 16 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <Text className="text-3xl font-bold text-slate-900 mb-2">Today</Text>

                {/* Debug Info */}
                <Text className="text-xs text-slate-400 mb-2">{debugInfo}</Text>

                {/* Activity Card */}
                <Card className="bg-white">
                    <View className="flex-row items-center gap-3 mb-4">
                        <View className="bg-orange-100 p-2 rounded-full">
                            <Footprints size={24} color="#f97316" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-lg font-bold text-slate-800">Steps</Text>
                        </View>
                    </View>

                    <View className="mb-2">
                        <Text className="text-4xl font-bold text-slate-900">{stats.steps.toLocaleString()}</Text>
                        <Text className="text-slate-500">Goal: 10,000</Text>
                    </View>

                    <ProgressBar progress={stats.steps / 10000} color="bg-orange-500" />

                    {/* Simulator Button - Always show for now to allow testing even if Pedometer is buggy */}
                    <View className="mt-4">
                        <Button title="Simulate +10 Steps" onPress={handleManualAddStep} color="#f97316" />
                    </View>
                </Card>

                {/* Calories Burned */}
                <Card className="bg-white">
                    <View className="flex-row items-center gap-3 mb-4">
                        <View className="bg-red-100 p-2 rounded-full">
                            <Flame size={24} color="#ef4444" />
                        </View>
                        <Text className="text-lg font-bold text-slate-800">Calories Burned</Text>
                    </View>
                    <View>
                        <Text className="text-4xl font-bold text-slate-900">{calories}</Text>
                        <Text className="text-slate-500">kcal (estimated)</Text>
                    </View>
                </Card>

                {/* Water Intake */}
                <WaterIntake
                    current={stats.water}
                    onAdd={handleWaterAdd}
                    onRemove={handleWaterRemove}
                />

            </ScrollView>
        </SafeAreaView>
    );
}
