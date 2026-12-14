/**
 * Computes sleep duration in total minutes between bedtime ("HH:mm") and wakeTime ("HH:mm"),
 * accurately handling sleep sessions that cross midnight.
 */
export function calculateSleepMinutes(bedtime, wakeTime) {
  if (!bedtime || !wakeTime || !bedtime.includes(':') || !wakeTime.includes(':')) {
    return 0;
  }
  const [bedH, bedM] = bedtime.split(':').map(Number);
  const [wakeH, wakeM] = wakeTime.split(':').map(Number);

  if (
    Number.isNaN(bedH) ||
    Number.isNaN(bedM) ||
    Number.isNaN(wakeH) ||
    Number.isNaN(wakeM)
  ) {
    return 0;
  }

  const bedTotal = bedH * 60 + bedM;
  const wakeTotal = wakeH * 60 + wakeM;

  if (wakeTotal <= bedTotal) {
    // Crosses midnight (e.g., 23:30 -> 06:50)
    return 24 * 60 - bedTotal + wakeTotal;
  }
  return wakeTotal - bedTotal;
}

export function formatMinutesToDuration(totalMinutes) {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h 00m`;
  return `${hours}h ${minutes}m`;
}

export function formatTime12Hour(time24) {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const hour24 = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(hour24) || Number.isNaN(minute)) return time24;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function getCurrentTime24() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getDateOffsets() {
  const now = new Date();
  const formatIso = (d) => d.toISOString().slice(0, 10);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const todayFormatted = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const pastSixDays = [];
  for (let offset = 6; offset >= 1; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    pastSixDays.push({
      dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }

  return {
    todayIso: formatIso(now),
    yesterdayIso: formatIso(yesterday),
    todayFormatted,
    pastSixDays,
  };
}

/**
 * Computes percentage position [0..100] on a 15-hour sleep timeline (20:00 -> 11:00 next day)
 * for visualizing bedtime and wake-up intervals cleanly.
 */
export function getSleepTimelineRange(bedtime, wakeTime) {
  const axisStartMin = 20 * 60; // 20:00 (8 PM)
  const axisTotalMin = 15 * 60; // up to 11:00 AM next day (900 min)

  const parseOffset = (t, isWake) => {
    const [h, m] = t.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) {
      return isWake ? axisTotalMin * 0.7 : axisTotalMin * 0.2;
    }
    let total = h * 60 + m;
    if (total < 14 * 60) {
      total += 24 * 60;
    }
    return total - axisStartMin;
  };

  const startOffset = Math.max(0, Math.min(axisTotalMin, parseOffset(bedtime, false)));
  const endOffset = Math.max(startOffset + 15, Math.min(axisTotalMin, parseOffset(wakeTime, true)));

  const leftPercent = (startOffset / axisTotalMin) * 100;
  const widthPercent = Math.max(4, ((endOffset - startOffset) / axisTotalMin) * 100);

  return { leftPercent, widthPercent };
}
