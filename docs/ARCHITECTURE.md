# 项目架构

## 页面层

`app/page.tsx` 负责大屏主视图、中国地图视图和全局状态切换。页面通过统一数据源读取快照，不直接依赖具体后端实现。

## 可视化层

- `GlobeScene.tsx`：Three.js 地球、航线、粒子、标签和交互控制。
- `MapExplorer.tsx`：中国地图、省市边界、城市坐标和图层模式。
- `WorldMiniMap.tsx`：世界航线覆盖小地图。
- `EChart.tsx`：ECharts 生命周期与容器适配。

## 数据层

- `types.ts` 定义页面数据契约；
- `mock.ts` 提供可重复的本地演示数据；
- `api.ts` 暴露读取和订阅接口。

替换后端时应保留这一边界，使 UI、Three.js 场景和图表不感知 REST、WebSocket 或其他传输方式。

## 静态资源

地图和纹理位于 `public`，由应用同源加载。生产部署时应配置正确的缓存策略，并确保资产URL仍位于站点根路径。
