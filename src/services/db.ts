import * as SQLite from 'expo-sqlite';

const dbPromise = SQLite.openDatabaseAsync('healthtracker.db');

export const initDB = async () => {
    console.log("initDB: start");
    try {
        const db = await dbPromise;
        console.log("initDB: db opened");
        await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS daily_stats (
      date TEXT PRIMARY KEY,
      steps INTEGER DEFAULT 0,
      water INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sleep_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      hours REAL NOT NULL,
      quality TEXT
    );
    CREATE TABLE IF NOT EXISTS meal_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      image_uri TEXT,
      food_name TEXT,
      calories INTEGER,
      protein REAL,
      carbs REAL,
      fats REAL
    );
  `);
        console.log("initDB: tables created");
    } catch (e) {
        console.error("initDB Error:", e);
        throw e;
    }
};

export const getDailyStats = async (date: string) => {
    const db = await dbPromise;
    const result = await db.getFirstAsync<{ steps: number, water: number }>(
        'SELECT steps, water FROM daily_stats WHERE date = ?',
        [date]
    );
    return result || { steps: 0, water: 0 };
};

export const updateSteps = async (date: string, steps: number) => {
    const db = await dbPromise;
    await db.runAsync(
        `INSERT INTO daily_stats (date, steps, water) VALUES (?, ?, 0)
     ON CONFLICT(date) DO UPDATE SET steps = ?`,
        [date, steps, steps]
    );
};

export const updateWater = async (date: string, water: number) => {
    const db = await dbPromise;
    await db.runAsync(
        `INSERT INTO daily_stats (date, steps, water) VALUES (?, 0, ?)
     ON CONFLICT(date) DO UPDATE SET water = ?`,
        [date, water, water]
    );
};

export const logSleep = async (date: string, hours: number, quality: string) => {
    const db = await dbPromise;
    await db.runAsync(
        'INSERT INTO sleep_logs (date, hours, quality) VALUES (?, ?, ?)',
        [date, hours, quality]
    );
};

export const getSleepLogs = async (date: string) => {
    const db = await dbPromise;
    return await db.getAllAsync<{ id: number, hours: number, quality: string }>(
        'SELECT * FROM sleep_logs WHERE date = ?',
        [date]
    );
};

export const logMeal = async (meal: any) => {
    const db = await dbPromise;
    const { date, image_uri, food_name, calories, protein, carbs, fats } = meal;
    await db.runAsync(
        `INSERT INTO meal_logs (date, image_uri, food_name, calories, protein, carbs, fats)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [date, image_uri, food_name, calories, protein, carbs, fats]
    );
};

export const getMeals = async (date: string) => {
    const db = await dbPromise;
    return await db.getAllAsync(
        'SELECT * FROM meal_logs WHERE date = ?',
        [date]
    );
};

// For Coach RAG - fetch last 7 days
export const getWeeklyHistory = async () => {
    const db = await dbPromise;
    const today = new Date();
    const result = [];

    // Loop back 7 days
    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const stats = await getDailyStats(dateStr);
        const sleep = await db.getFirstAsync<{ total_sleep: number }>(
            'SELECT SUM(hours) as total_sleep FROM sleep_logs WHERE date = ?',
            [dateStr]
        );

        result.push({
            date: dateStr,
            steps: stats.steps,
            water: stats.water,
            sleep: sleep?.total_sleep || 0
        });
    }
    return result;
};
