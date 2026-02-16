import {
    initialize,
    requestPermission,
    readRecords,
    readRecord,
    getGrantedPermissions,
    revokeAllPermissions,
} from 'react-native-health-connect';
import { Permission } from 'react-native-health-connect/lib/typescript/types';

export const initializeHealthConnect = async () => {
    try {
        const isInitialized = await initialize();
        console.log('Health Connect initialized:', isInitialized);
        return isInitialized;
    } catch (error) {
        console.error('Failed to initialize Health Connect:', error);
        return false;
    }
};

export const requestHealthPermissions = async () => {
    try {
        const permissions = [
            { accessType: 'read', recordType: 'Steps' },
        ] as Permission[];

        // Check if permissions are already granted
        // const granted = await getGrantedPermissions();
        // if (granted.some(p => p.recordType === 'Steps')) {
        //    return true;
        // }

        const result = await requestPermission(permissions);
        console.log('Health Connect permissions granted:', result);
        return true; // result might be void on success, assuming true if no error
    } catch (error) {
        console.error('Failed to request Health Connect permissions:', error);
        return false;
    }
};

export const getStepsForLast24Hours = async () => {
    try {
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const result = await readRecords('Steps', {
            timeRangeFilter: {
                operator: 'between',
                startTime: twentyFourHoursAgo.toISOString(),
                endTime: now.toISOString(),
            },
        });

        // Summing up steps from all records
        const totalSteps = result.records.reduce((sum, record) => sum + record.count, 0);
        console.log('Total steps last 24h:', totalSteps);

        return totalSteps;
    } catch (error) {
        console.error('Failed to fetch steps from Health Connect:', error);
        // Return 0 or re-throw depending on how we want to handle failures in UI
        return 0;
    }
};
