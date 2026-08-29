import { CHINA_CITY_LABELS, MOCK_DASHBOARD, REGION_METRICS } from './mock';
import type { CityLabelDatum, DashboardSnapshot, RegionMetric } from './types';

export interface DashboardDataSource {
  getDashboard(): Promise<DashboardSnapshot>;
  getRegionGeoJson(adcode: number): Promise<unknown>;
  getRegionMetrics(adcode: number): Promise<RegionMetric[]>;
  getCityLabels(): Promise<CityLabelDatum[]>;
  subscribeDashboard(listener: (snapshot: DashboardSnapshot) => void): () => void;
}

const cloneDashboard = (): DashboardSnapshot => JSON.parse(JSON.stringify(MOCK_DASHBOARD));

class MockDashboardDataSource implements DashboardDataSource {
  async getDashboard() {
    await new Promise((resolve) => setTimeout(resolve, 120));
    return cloneDashboard();
  }

  async getRegionGeoJson(adcode: number) {
    const response = await fetch(`/maps/${adcode}.json`);
    if (!response.ok) throw new Error(`Map ${adcode} failed: ${response.status}`);
    return response.json();
  }

  async getRegionMetrics(adcode: number) {
    await new Promise((resolve) => setTimeout(resolve, 80));
    return REGION_METRICS[adcode] ?? [];
  }

  async getCityLabels() {
    await new Promise((resolve)=>setTimeout(resolve,40));
    return CHINA_CITY_LABELS.map((item)=>({...item}));
  }

  subscribeDashboard(listener: (snapshot: DashboardSnapshot) => void) {
    const timer = window.setInterval(() => {
      const next = cloneDashboard();
      next.generatedAt = new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(new Date()).replaceAll('/', '-');
      next.kpis[1].value += Math.round(Math.random() * 6 - 3);
      next.trafficTrend = next.trafficTrend.map((value) => Math.max(120, value + Math.round(Math.random() * 30 - 15)));
      listener(next);
    }, 5000);
    return () => window.clearInterval(timer);
  }
}

// Replace this instance with a REST/WebSocket adapter without changing UI components.
export const dataSource: DashboardDataSource = new MockDashboardDataSource();
