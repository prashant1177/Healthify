import { getDateOffsets } from '../utils/healthUtils.js';

export const DEFAULT_GOALS = {
  caloriesIntake: 2600,
  waterIntakeMl: 3000,
  sleepHours: 8,
  caloriesBurned: 600,
};

export const INITIAL_FOOD_ENTRIES = [
  {
    id: 'food-1',
    name: '3 Boiled Eggs',
    mealType: 'Breakfast',
    quantity: '3 large eggs',
    calories: 210,
    protein: 18,
    carbs: 1.5,
    fats: 15,
    time: '08:15',
  },
  {
    id: 'food-2',
    name: '2 Bananas',
    mealType: 'Breakfast',
    quantity: '2 medium',
    calories: 210,
    protein: 2.6,
    carbs: 54,
    fats: 0.8,
    time: '08:35',
  },
  {
    id: 'food-3',
    name: 'Peanut Butter – 40g',
    mealType: 'Snacks',
    quantity: '40g',
    calories: 240,
    protein: 10,
    carbs: 8,
    fats: 20,
    time: '11:15',
  },
  {
    id: 'food-4',
    name: 'Grilled Paneer & Brown Rice Bowl',
    mealType: 'Lunch',
    quantity: '1 bowl (380g)',
    calories: 640,
    protein: 34,
    carbs: 68,
    fats: 24,
    time: '13:20',
  },
  {
    id: 'food-5',
    name: 'Milk – 350ml',
    mealType: 'Snacks',
    quantity: '350ml',
    calories: 220,
    protein: 11.5,
    carbs: 17,
    fats: 12,
    time: '16:10',
  },
  {
    id: 'food-6',
    name: 'Roasted Chickpeas & Greek Yogurt',
    mealType: 'Snacks',
    quantity: '180g',
    calories: 330,
    protein: 22,
    carbs: 36,
    fats: 9,
    time: '18:00',
  },
];

export const INITIAL_ACTIVITY_ENTRIES = [
  {
    id: 'act-1',
    name: 'Walking',
    type: 'Cardio',
    durationMinutes: 35,
    caloriesBurned: 140,
    time: '07:10',
  },
  {
    id: 'act-2',
    name: 'Weight Training',
    type: 'Strength',
    durationMinutes: 60,
    caloriesBurned: 180,
    time: '17:45',
  },
  {
    id: 'act-3',
    name: 'Cricket',
    type: 'Sports',
    durationMinutes: 45,
    caloriesBurned: 250,
    time: '19:15',
  },
];

export const INITIAL_WATER_ENTRIES = [
  { id: 'water-1', amountMl: 500, time: '07:30' },
  { id: 'water-2', amountMl: 500, time: '10:25' },
  { id: 'water-3', amountMl: 450, time: '13:50' },
  { id: 'water-4', amountMl: 350, time: '16:40' },
];

export function getInitialSleepRecords() {
  const { todayIso, yesterdayIso } = getDateOffsets();
  return [
    {
      dayKey: 'today',
      dateLabel: 'Today',
      isoDate: todayIso,
      bedtime: '23:30',
      wakeTime: '06:50',
      quality: 'Good',
    },
    {
      dayKey: 'yesterday',
      dateLabel: 'Yesterday',
      isoDate: yesterdayIso,
      bedtime: '23:15',
      wakeTime: '07:05',
      quality: 'Excellent',
    },
  ];
}

export function getHistoricalSixDays() {
  const { pastSixDays } = getDateOffsets();
  const presets = [
    { caloriesIntake: 2340, caloriesBurned: 410, waterIntakeL: 2.6, sleepHours: 7.4 },
    { caloriesIntake: 2480, caloriesBurned: 520, waterIntakeL: 2.9, sleepHours: 7.8 },
    { caloriesIntake: 2190, caloriesBurned: 290, waterIntakeL: 2.4, sleepHours: 6.9 },
    { caloriesIntake: 2540, caloriesBurned: 610, waterIntakeL: 3.1, sleepHours: 8.1 },
    { caloriesIntake: 2410, caloriesBurned: 460, waterIntakeL: 2.7, sleepHours: 7.5 },
    { caloriesIntake: 2290, caloriesBurned: 380, waterIntakeL: 2.5, sleepHours: 7.8 },
  ];

  return pastSixDays.map((day, idx) => ({
    dayShort: day.dayShort,
    fullDate: day.fullDate,
    ...presets[idx],
  }));
}

export const MONTHLY_BASELINE = {
  pastDaysCount: 29,
  avgCaloriesIntake: 2390,
  avgSleepHours: 7.55,
  pastActivitiesCount: 44,
  avgWaterIntakeL: 2.68,
};
