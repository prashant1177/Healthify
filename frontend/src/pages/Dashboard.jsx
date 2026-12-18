import { useMemo, useRef, useState } from 'react';
import { Droplets, Flame, Moon, Utensils } from 'lucide-react';
import { ActivityLog } from '../components/ActivityLog.jsx';
import { DashboardHeader } from '../components/DashboardHeader.jsx';
import { FoodLog } from '../components/FoodLog.jsx';
import { GoalsModal } from '../components/GoalsModal.jsx';
import { HealthChart } from '../components/HealthChart.jsx';
import { MonthlyOverview } from '../components/MonthlyOverview.jsx';
import { Sidebar } from '../components/Sidebar.jsx';
import { SleepTracker } from '../components/SleepTracker.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { WaterTracker } from '../components/WaterTracker.jsx';
import { WeeklyOverview } from '../components/WeeklyOverview.jsx';
import {
  DEFAULT_GOALS,
  getHistoricalSixDays,
  getInitialSleepRecords,
  INITIAL_ACTIVITY_ENTRIES,
  INITIAL_FOOD_ENTRIES,
  INITIAL_WATER_ENTRIES,
} from '../data/mockHealthData.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import axiosInstance from '../axiosInstance.js';
import {
  calculateSleepMinutes,
  formatMinutesToDuration,
  getCurrentTime24,
  getDateOffsets,
} from '../utils/healthUtils.js';

export function Dashboard() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persisted health state
  const [foodEntries, setFoodEntries] = useLocalStorage(
    'healtyfy_food_entries_v1',
    INITIAL_FOOD_ENTRIES
  );
  const [activityEntries, setActivityEntries] = useLocalStorage(
    'healtyfy_activity_entries_v1',
    INITIAL_ACTIVITY_ENTRIES
  );
  const [waterEntries, setWaterEntries] = useLocalStorage(
    'healtyfy_water_entries_v1',
    INITIAL_WATER_ENTRIES
  );
  const [sleepRecords, setSleepRecords] = useLocalStorage(
    'healtyfy_sleep_records_v1',
    getInitialSleepRecords()
  );
  const [goals, setGoals] = useLocalStorage(
    'healtyfy_daily_goals_v1',
    DEFAULT_GOALS
  );

  // UI modal & chart states
  const [activeChartMetric, setActiveChartMetric] = useState('caloriesIntake');
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [externalSleepModalDay, setExternalSleepModalDay] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const waterInputRef = useRef(null);

  // Derived today totals
  const todayCaloriesIntake = useMemo(
    () => foodEntries.reduce((sum, item) => sum + item.calories, 0),
    [foodEntries]
  );

  const todayCaloriesBurned = useMemo(
    () => activityEntries.reduce((sum, item) => sum + item.caloriesBurned, 0),
    [activityEntries]
  );

  const todayActiveMinutes = useMemo(
    () => activityEntries.reduce((sum, item) => sum + item.durationMinutes, 0),
    [activityEntries]
  );

  const todayWaterMl = useMemo(
    () => waterEntries.reduce((sum, item) => sum + item.amountMl, 0),
    [waterEntries]
  );
  const todayWaterL = Number((todayWaterMl / 1000).toFixed(2));

  const todaySleepRecord = useMemo(
    () => sleepRecords.find((r) => r.dayKey === 'today'),
    [sleepRecords]
  );

  const todaySleepMinutes = useMemo(() => {
    if (!todaySleepRecord) return 0;
    return calculateSleepMinutes(
      todaySleepRecord.bedtime,
      todaySleepRecord.wakeTime
    );
  }, [todaySleepRecord]);

  const { todayFormatted } = useMemo(() => getDateOffsets(), []);

  // Build 7-day trend dataset with live "Today" as the 7th bar/point
  const sevenDayMetrics = useMemo(() => {
    const pastSix = getHistoricalSixDays();
    const todayShort = new Date().toLocaleDateString('en-US', {
      weekday: 'short',
    });
    const todayDateShort = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return [
      ...pastSix,
      {
        dayShort: `${todayShort}`,
        fullDate: `${todayDateShort} (Today)`,
        caloriesIntake: todayCaloriesIntake,
        caloriesBurned: todayCaloriesBurned,
        waterIntakeL: todayWaterL,
        sleepHours: Number((todaySleepMinutes / 60).toFixed(2)),
      },
    ];
  }, [
    todayCaloriesIntake,
    todayCaloriesBurned,
    todayWaterL,
    todaySleepMinutes,
  ]);

  // Handlers
  const handleSelectNav = (id) => {
    setActiveNav(id);
    if (id === 'dashboard') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddFood = (entry) => {
    setFoodEntries((prev) => [
      { ...entry, id: entry.id ?? `food-${Date.now()}` },
      ...prev,
    ]);
  };

  const handleRemoveFood = async (id) => {
    if (/^[a-f\d]{24}$/i.test(id)) {
      try {
        await axiosInstance.delete(`/food/log/${id}`);
      } catch (err) {
        console.error('Failed to remove food log:', err);
        return;
      }
    }

    setFoodEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddActivity = (entry) => {
    setActivityEntries((prev) => [
      { ...entry, id: `act-${Date.now()}` },
      ...prev,
    ]);
  };

  const handleRemoveActivity = (id) => {
    setActivityEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddWater = (amountMl, time) => {
    setWaterEntries((prev) => [
      ...prev,
      {
        id: `water-${Date.now()}`,
        amountMl,
        time: time || getCurrentTime24(),
      },
    ]);
  };

  const handleRemoveWater = (id) => {
    setWaterEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveSleep = (record) => {
    setSleepRecords((prev) => {
      const exists = prev.some((r) => r.dayKey === record.dayKey);
      if (exists) {
        return prev.map((r) => (r.dayKey === record.dayKey ? record : r));
      }
      return [...prev, record];
    });
  };

  const handleResetDemoData = () => {
    setFoodEntries(INITIAL_FOOD_ENTRIES);
    setActivityEntries(INITIAL_ACTIVITY_ENTRIES);
    setWaterEntries(INITIAL_WATER_ENTRIES);
    setSleepRecords(getInitialSleepRecords());
    setGoals(DEFAULT_GOALS);
  };

  const remainingCalories = Math.max(0, goals.caloriesIntake - todayCaloriesIntake);

  return (
    <div id="top" className="min-h-screen bg-[#F7F8F6] text-[#1A1D1B]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Viewport */}
      <div className="lg:pl-64">
        <main className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <DashboardHeader
            todayDateText={todayFormatted}
            onOpenMenu={() => setMobileMenuOpen(true)}
            onQuickAddFood={() => setIsFoodModalOpen(true)}
            onQuickAddActivity={() => setIsActivityModalOpen(true)}
            onQuickAddWater={() => {
              handleSelectNav('water');
              window.setTimeout(() => {
                waterInputRef.current?.focus();
              }, 350);
            }}
            onQuickAddSleep={() => setExternalSleepModalDay('today')}
          />

          {/* Section 1: Today's Health Overview (4 Summary Cards) */}
          <section aria-label="Today's health overview">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Calories Intake"
                value={todayCaloriesIntake.toLocaleString()}
                target={`/ ${goals.caloriesIntake.toLocaleString()} kcal`}
                subtitle={
                  remainingCalories === 0
                    ? 'Daily calorie target reached'
                    : `${remainingCalories.toLocaleString()} kcal remaining`
                }
                progressPercent={(todayCaloriesIntake / goals.caloriesIntake) * 100}
                icon={Utensils}
                accentTone="green"
              />

              <StatCard
                title="Water Intake"
                value={`${todayWaterL.toFixed(1)}`}
                target={`/ ${(goals.waterIntakeMl / 1000).toFixed(1)} L`}
                subtitle={`${todayWaterMl.toLocaleString()} ml consumed`}
                progressPercent={(todayWaterMl / goals.waterIntakeMl) * 100}
                icon={Droplets}
                accentTone="sky"
              />

              <StatCard
                title="Sleep"
                value={
                  todaySleepMinutes > 0
                    ? formatMinutesToDuration(todaySleepMinutes)
                    : 'Not logged'
                }
                target={`/ ${goals.sleepHours}h`}
                subtitle={
                  todaySleepRecord?.quality
                    ? `Quality: ${todaySleepRecord.quality}`
                    : 'Log last night’s rest'
                }
                progressPercent={
                  (todaySleepMinutes / (goals.sleepHours * 60)) * 100
                }
                icon={Moon}
                accentTone="indigo"
              />

              <StatCard
                title="Calories Burned"
                value={`${todayCaloriesBurned.toLocaleString()} kcal`}
                target={`/ ${goals.caloriesBurned} kcal`}
                subtitle={`${todayActiveMinutes} min across ${activityEntries.length} ${
                  activityEntries.length === 1 ? 'activity' : 'activities'
                }`}
                progressPercent={(todayCaloriesBurned / goals.caloriesBurned) * 100}
                icon={Flame}
                accentTone="amber"
              />
            </div>
          </section>

          {false && (
            <>
              {/***  Section 2: Analytics – Weekly & Monthly Overview (50% / 50%) ***/}
              <section
                aria-label="Weekly and monthly analytics"
                className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
              >
                {/* Left Column (50%) – Stacked Weekly Average & This Month */}
                <div className="flex flex-col gap-6">
                  <WeeklyOverview sevenDayData={sevenDayMetrics} goals={goals} />
                  <MonthlyOverview
                    todayCaloriesIntake={todayCaloriesIntake}
                    todaySleepMinutes={todaySleepMinutes}
                    todayActivitiesCount={activityEntries.length}
                    todayWaterL={todayWaterL}
                  />
                </div>

                {/* Right Column (50%) – Weekly Activity & Health Trends Chart */}
                <div>
                  <HealthChart
                    data={sevenDayMetrics}
                    activeMetric={activeChartMetric}
                    onChangeMetric={setActiveChartMetric}
                  />
                </div>
              </section>
            </>
          )}

          {/* Section 3: Food & Activity Tracking (Side-by-side) */}
          <section
            aria-label="Daily food and activity logs"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
          >
            <FoodLog
              entries={foodEntries}
              onEntriesChange={setFoodEntries}
              onAddFood={handleAddFood}
              onRemoveFood={handleRemoveFood}
              isModalOpen={isFoodModalOpen}
              onOpenModal={() => setIsFoodModalOpen(true)}
              onCloseModal={() => setIsFoodModalOpen(false)}
            />

            <ActivityLog
              entries={activityEntries}
              onAddActivity={handleAddActivity}
              onRemoveActivity={handleRemoveActivity}
              isModalOpen={isActivityModalOpen}
              onOpenModal={() => setIsActivityModalOpen(true)}
              onCloseModal={() => setIsActivityModalOpen(false)}
            />
          </section>

          {/* Section 4: Water Intake & Sleep Trackers (Side-by-side) */}
          <section
            aria-label="Hydration and sleep tracking"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
          >
            <WaterTracker
              entries={waterEntries}
              targetMl={goals.waterIntakeMl}
              onAddWater={handleAddWater}
              onRemoveWater={handleRemoveWater}
              customInputRef={waterInputRef}
            />

            <SleepTracker
              records={sleepRecords}
              sleepGoalHours={goals.sleepHours}
              onSaveSleep={handleSaveSleep}
              externalModalDayKey={externalSleepModalDay}
              onClearExternalModal={() => setExternalSleepModalDay(null)}
            />
          </section>
        </main>
      </div>

      {/* Daily Goals Settings Modal */}
      <GoalsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        goals={goals}
        onSaveGoals={setGoals}
        onResetDemoData={handleResetDemoData}
      />
    </div>
  );
}
