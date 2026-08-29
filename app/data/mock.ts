import type { CityLabelDatum, DashboardSnapshot, RegionMetric } from './types';

export const CHINA_CITY_LABELS: CityLabelDatum[] = [
  [110000,'北京',1,'focus'],[120000,'天津',2],[130000,'石家庄',2],[140000,'太原',2],[150000,'呼和浩特',2],
  [210000,'沈阳',2],[220000,'长春',2],[230000,'哈尔滨',1],[310000,'上海',2],[320000,'南京',2],[330000,'杭州',2],
  [340000,'合肥',2],[350000,'福州',2],[360000,'南昌',2],[370000,'济南',2],[410000,'郑州',2],[420000,'武汉',1],
  [430000,'长沙',2],[440000,'广州',1],[450000,'南宁',2],[460000,'海口',2],[500000,'重庆',2],[510000,'成都',1],
  [520000,'贵阳',2],[530000,'昆明',2],[540000,'拉萨',1],[610000,'西安',1],[620000,'兰州',2],[630000,'西宁',2],
  [640000,'银川',2],[650000,'乌鲁木齐',1],[710000,'台北',2],[810000,'香港',2],[820000,'澳门',2],
].map(([adcode,name,priority,tone])=>({adcode:Number(adcode),name:String(name),priority:Number(priority) as 1|2,tone:tone as CityLabelDatum['tone']}));

export const MOCK_DASHBOARD: DashboardSnapshot = {
  generatedAt: '2026-08-29 17:26:40',
  liveRows: [
    { name: '星海轮渡', share: 68.5, trend: 5.2 },
    { name: '远航客轮', share: 22.6, trend: -2.1 },
    { name: '环球航线', share: 5.4, trend: 1.8 },
    { name: '其他航线', share: 3.5, trend: -0.6 },
  ],
  trafficTrend: [286, 352, 511, 749, 664, 928, 843, 1035, 914, 1088, 972, 1112, 941, 815, 530],
  routeRanks: [
    { route: '上海 → 北京', departures: 286, loadFactor: 87.2, growth: 12.5 },
    { route: '广州 → 深圳', departures: 238, loadFactor: 83.6, growth: 8.3 },
    { route: '北京 → 成都', departures: 195, loadFactor: 79.1, growth: 5.7 },
    { route: '上海 → 广州', departures: 186, loadFactor: 75.8, growth: 2.1 },
    { route: '北京 → 深圳', departures: 162, loadFactor: 72.3, growth: 3.8 },
  ],
  kpis: [
    { label: '日运送人数', value: 186532, unit: '人' },
    { label: '在飞航班', value: 1263, unit: '架次' },
    { label: '覆盖城市', value: 287, unit: '个' },
    { label: '全球航线', value: 12365, unit: '条' },
  ],
  alerts: [
    { level: 'danger', message: '广州白云机场大面积延误预警', time: '14:20' },
    { level: 'warning', message: '华东地区雷雨天气影响航班运行', time: '14:15' },
    { level: 'safe', message: '四川空域流量控制，请注意调配', time: '14:10' },
  ],
  status: [
    { label: '安全运行', value: 99.2, color: '#38dcff' },
    { label: '准点率', value: 76.8, color: '#ff8b2d' },
    { label: '天气影响', value: 12.3, color: '#bc5fff' },
    { label: '燃油效率', value: 68.5, color: '#48e68a' },
  ],
  bottomCards: [
    { title: '航班统计', value: '87.6%', label: '准点率', icon: '◔', color: '#39d9ff' },
    { title: '机场运行状况', value: '3,265', label: '起降航次', icon: '◉', color: '#41e489' },
    { title: '天气影响概况', value: '287', label: '影响航班', icon: '☂', color: '#7b88ff' },
    { title: '燃油使用情况', value: '12,856', label: '今日用油', icon: '▣', color: '#579cff' },
    { title: '关键告警概览', value: '23', label: '未处理告警', icon: '!', color: '#ff525d' },
  ],
};

export const REGION_METRICS: Record<number, RegionMetric[]> = {
  100000: [
    ['北京',116.4074,39.9042,13911],['上海',121.4737,31.2304,5950],['广州',113.2644,23.1291,13684],
    ['成都',104.0665,30.5723,12209],['武汉',114.3054,30.5931,10354],['西安',108.9398,34.3416,9974],
    ['郑州',113.6254,34.7466,9435],['乌鲁木齐',87.6168,43.8256,4274],['拉萨',91.1409,29.6456,3050],
    ['昆明',102.8329,24.8801,1987],['哈尔滨',126.6424,45.7569,8061],['长春',125.3235,43.8171,1550],
  ].map(([name, lng, lat, value]) => ({ name: String(name), coordinate: [Number(lng), Number(lat)], value: Number(value) })),
  410000: [
    ['郑州市',113.6254,34.7466,14909],['洛阳市',112.4540,34.6197,13682],['开封市',114.3076,34.7972,12624],
    ['商丘市',115.6564,34.4142,12266],['南阳市',112.5283,32.9908,11987],['安阳市',114.3924,36.0988,10903],
    ['周口市',114.6969,33.6258,9883],['驻马店市',114.0223,33.0115,8254],['信阳市',114.0910,32.1470,6359],
  ].map(([name, lng, lat, value]) => ({ name: String(name), coordinate: [Number(lng), Number(lat)], value: Number(value) })),
  410300: [
    ['洛宁县',111.6529,34.3892,8249],['宜阳县',112.1792,34.5146,2330],['偃师区',112.7895,34.7272,6471],
  ].map(([name, lng, lat, value]) => ({ name: String(name), coordinate: [Number(lng), Number(lat)], value: Number(value) })),
  411400: [['夏邑县',116.1314,34.2378,8876]].map(([name, lng, lat, value]) => ({ name: String(name), coordinate: [Number(lng), Number(lat)], value: Number(value) })),
  410328: [{ name: '洛宁县', coordinate: [111.6529,34.3892], value: 8249 }],
  410327: [{ name: '宜阳县', coordinate: [112.1792,34.5146], value: 2330 }],
  411426: [{ name: '夏邑县', coordinate: [116.1314,34.2378], value: 8876 }],
};
