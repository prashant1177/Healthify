import { MONTHLY_BASELINE } from '../data/mockHealthData.js';
import { formatMinutesToDuration } from '../utils/healthUtils.js';

export function MonthlyOverview({
  todayCaloriesIntake,
  todaySleepMinutes,
  todayActivitiesCount,
  todayWaterL,
}) {
  const totalDays = MONTHLY_BASELINE.pastDaysCount + 1;

  const monthlyAvgCalories = Math.round(
    (MONTHLY_BASELINE.avgCaloriesIntake * MONTHLY_BASELINE.pastDaysCount +
      todayCaloriesIntake) /
      totalDays
  );

  const todaySleepHours = todaySleepMinutes / 60;
  const monthlyAvgSleepHours =
    (MONTHLY_BASELINE.avgSleepHours * MONTHLY_BASELINE.pastDaysCount +
      todaySleepHours) /
    totalDays;

  const totalMonthlyActivities =
    MONTHLY_BASELINE.pastActivitiesCount + todayActivitiesCount;

  const monthlyAvgWaterL = Number(
    (
      (MONTHLY_BASELINE.avgWaterIntakeL * MONTHLY_BASELINE.pastDaysCount +
        todayWaterL) /
      totalDays
    ).toFixed(2)
  );

  const stats = [
    {
      label: 'Avg. Calorie Intake',
      value: `${monthlyAvgCalories.toLocaleString()} kcal`,
      meta: 'per day',
    },
    {
      label: 'Avg. Sleep Duration',
      value: formatMinutesToDuration(monthlyAvgSleepHours * 60),
      meta: 'per night',
    },
    {
      label: 'Activities Completed',
      value: `${totalMonthlyActivities}`,
      meta: 'sessions logged',
    },
    {
      label: 'Avg. Daily Water',
      value: `${monthlyAvgWaterL.toFixed(1)} L`,
      meta: 'per day',
    },
  ];

  const monthTitle = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)]">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#1A1D1B]">This Month</h2>
          <p className="mt-0.5 text-xs text-[#646B66]">
            Monthly cumulative averages and activity volume
          </p>
        </div>
        <span className="text-xs font-medium text-[#646B66] whitespace-nowrap">
          {monthTitle}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-6 divide-y sm:divide-y-0">
        {stats.map((item, idx) => (
          <div
            key={item.label}
            className={`py-3.5 ${
              idx >= 2 ? 'border-t border-[#ECEEEB]' : ''
            } ${idx < 2 ? 'border-t-0' : ''}`}
          >
            <p className="text-xs text-[#646B66]">{item.label}</p>
            <p className="mt-1 text-xl font-bold text-[#1A1D1B] tabular-nums">
              {item.value}
            </p>
            <p className="mt-0.5 text-[11px] text-[#7A827C]">{item.meta}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
