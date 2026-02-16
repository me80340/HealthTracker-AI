import './global.css';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabNavigator } from './src/navigation/TabNavigator';
import { initDB } from './src/services/db';
import { View, ActivityIndicator } from 'react-native';

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    console.log("App mounted, initializing DB...");
    initDB()
      .then(() => {
        console.log("DB Initialized successfully");
        setDbReady(true);
      })
      .catch((e) => {
        console.error("DB Initialization failed:", e);
        // Still set ready to allow app to open (maybe with limited functionality)
        // or show error. For now, let's load to see the UI.
        setDbReady(true);
      });
  }, []);

  if (!dbReady) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <TabNavigator />
        <StatusBar style="auto" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
