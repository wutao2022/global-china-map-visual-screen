export type LiveRow = { name: string; share: number; trend: number };
export type RouteRank = { route: string; departures: number; loadFactor: number; growth: number };
export type Kpi = { label: string; value: number; unit: string };
export type AlertItem = { level: 'danger' | 'warning' | 'safe'; message: string; time: string };

export type DashboardSnapshot = {
  generatedAt: string;
  liveRows: LiveRow[];
  trafficTrend: number[];
  routeRanks: RouteRank[];
  kpis: Kpi[];
  alerts: AlertItem[];
  status: { label: string; value: number; color: string }[];
  bottomCards: { title: string; value: string; label: string; icon: string; color: string }[];
};

export type RegionDescriptor = {
  adcode: number;
  name: string;
  english: string;
  level: 'country' | 'province' | 'city' | 'district';
};

export type RegionMetric = {
  name: string;
  coordinate: [number, number];
  value: number;
};

export type CityLabelDatum = {
  adcode: number;
  name: string;
  priority: 1 | 2;
  tone?: 'normal' | 'focus';
};
