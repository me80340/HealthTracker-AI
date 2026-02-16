import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Card } from '../components/Card';
import { analyzeMealImage } from '../services/ai';
import { logMeal } from '../services/db';
import { Camera, Utensils } from 'lucide-react-native';

export default function MealScreen() {
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState<any>(null);

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5, // Reduce quality to save bandwidth/token size
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            analyze(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Camera permission is required to take photos.');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            analyze(result.assets[0].uri);
        }
    }

    const analyze = async (uri: string) => {
        setLoading(true);
        setAnalysis(null);
        try {
            const result = await analyzeMealImage(uri);
            setAnalysis(result);

            if (result.is_food) {
                // Auto log if it's food
                const today = new Date().toISOString().split('T')[0];
                await logMeal({
                    date: today,
                    image_uri: uri,
                    food_name: result.food_name,
                    calories: result.calories,
                    protein: result.protein,
                    carbs: result.carbs,
                    fats: result.fats
                });
            }
        } catch (e) {
            Alert.alert("Error", "Failed to analyze image.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                <Text className="text-3xl font-bold text-slate-900 mb-2">Meals</Text>

                <Card>
                    <View className="flex-row items-center gap-3 mb-4">
                        <View className="bg-green-100 p-2 rounded-full">
                            <Utensils size={24} color="#22c55e" />
                        </View>
                        <Text className="text-lg font-bold text-slate-800">AI Food Scanner</Text>
                    </View>
                    <Text className="text-slate-500 mb-4">Take a photo of your meal to track calories automatically.</Text>

                    <View className="flex-row gap-4">
                        <TouchableOpacity onPress={takePhoto} className="flex-1 bg-green-500 p-4 rounded-xl items-center flex-row justify-center gap-2">
                            <Camera size={20} color="white" />
                            <Text className="text-white font-bold">Take Photo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={pickImage} className="flex-1 bg-slate-200 p-4 rounded-xl items-center">
                            <Text className="text-slate-700 font-bold">Upload</Text>
                        </TouchableOpacity>
                    </View>
                </Card>

                {image && (
                    <View className="items-center">
                        <Image source={{ uri: image }} className="w-full h-64 rounded-2xl mb-4" resizeMode="cover" />
                    </View>
                )}

                {loading && <ActivityIndicator size="large" color="#22c55e" />}

                {analysis && (
                    <Card className="bg-white border border-slate-100">
                        <Text className="text-xl font-bold text-slate-800 mb-2">{analysis.food_name}</Text>

                        {analysis.is_food ? (
                            <View className="flex-row justify-between flex-wrap gap-4">
                                <View>
                                    <Text className="text-slate-500 text-xs">Calories</Text>
                                    <Text className="text-lg font-bold text-green-600">{analysis.calories}</Text>
                                </View>
                                <View>
                                    <Text className="text-slate-500 text-xs">Protein</Text>
                                    <Text className="text-lg font-bold text-slate-700">{analysis.protein}g</Text>
                                </View>
                                <View>
                                    <Text className="text-slate-500 text-xs">Carbs</Text>
                                    <Text className="text-lg font-bold text-slate-700">{analysis.carbs}g</Text>
                                </View>
                                <View>
                                    <Text className="text-slate-500 text-xs">Fats</Text>
                                    <Text className="text-lg font-bold text-slate-700">{analysis.fats}g</Text>
                                </View>
                            </View>
                        ) : (
                            <Text className="text-red-500">Not identified as food.</Text>
                        )}
                    </Card>
                )}

            </ScrollView>
        </SafeAreaView>
    );
}
