/* Simulated time series for the dashboard. Labelled "Simulated" wherever they are shown. */

/** Review items queued per day (flags plus routine audit trail checks) and items reviewed. Last 14 days. */
export const workload: { date: string; queued: number; reviewed: number }[] = [
  { date: "2026-10-09", queued: 9, reviewed: 9 },
  { date: "2026-10-10", queued: 11, reviewed: 11 },
  { date: "2026-10-11", queued: 6, reviewed: 6 },
  { date: "2026-10-12", queued: 5, reviewed: 5 },
  { date: "2026-10-13", queued: 10, reviewed: 10 },
  { date: "2026-10-14", queued: 13, reviewed: 12 },
  { date: "2026-10-15", queued: 12, reviewed: 12 },
  { date: "2026-10-16", queued: 9, reviewed: 9 },
  { date: "2026-10-17", queued: 14, reviewed: 12 },
  { date: "2026-10-18", queued: 8, reviewed: 8 },
  { date: "2026-10-19", queued: 15, reviewed: 12 },
  { date: "2026-10-20", queued: 11, reviewed: 11 },
  { date: "2026-10-21", queued: 16, reviewed: 12 },
  { date: "2026-10-22", queued: 7, reviewed: 2 },
];

/** Share of reviewed flags dismissed as false alarms, per week. */
export const falseAlarms: { week: string; rate: number }[] = [
  { week: "1 Sep", rate: 0.46 },
  { week: "8 Sep", rate: 0.42 },
  { week: "15 Sep", rate: 0.39 },
  { week: "22 Sep", rate: 0.35 },
  { week: "29 Sep", rate: 0.33 },
  { week: "6 Oct", rate: 0.3 },
  { week: "13 Oct", rate: 0.28 },
  { week: "20 Oct", rate: 0.26 },
];
