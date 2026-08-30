# 全球航运 3D 可视化大屏

[![Web CI](https://github.com/wutao2022/global-china-map-visual-screen/actions/workflows/web-ci.yml/badge.svg)](https://github.com/wutao2022/global-china-map-visual-screen/actions/workflows/web-ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](package.json)
[![Three.js](https://img.shields.io/badge/Three.js-0.185-black?logo=threedotjs)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](tsconfig.json)

一个可本地运行、可交互、可二次开发的全球航运可视化大屏。项目使用 React、TypeScript、Three.js 与 ECharts，实现三维地球、中国省市地图、动态航线、图层切换、数据面板和 Mock 数据接口层，不依赖数据库，也不需要 API Key。

> A deployable 3D global shipping visualization dashboard built with React, TypeScript, Three.js and ECharts. The current dataset is local mock data and can be replaced through the data-source interface.

![全球航运 3D 可视化大屏](public/og.png)

## 主要功能

- **三维全球地球**：鼠标拖动、缩放、平滑旋转与惯性控制。
- **动态航线系统**：弧线、粒子、光点、扫描环和多层轨道效果。
- **中国地图模式**：省级边界、城市经纬度定位、城市名称与下钻交互。
- **多图层切换**：航线、标签、粒子、自转、网格、昼夜、风险、热力与世界视图。
- **业务数据面板**：航运动态、趋势、排名、状态、告警和底部统计卡片。
- **可替换数据接口层**：默认使用 Mock 数据，后续可接 REST、WebSocket 或业务后端。
- **自适应大屏画布**：针对 16:9 数据大屏布局，同时支持普通浏览器查看。

## 快速开始

环境要求：Node.js `22.13.0` 或更高版本。

```bash
git clone https://github.com/wutao2022/global-china-map-visual-screen.git
cd global-china-map-visual-screen
npm ci
npm run dev
```

浏览器打开：

```text
http://localhost:3000/
```

Windows PowerShell 使用：

```powershell
git clone https://github.com/wutao2022/global-china-map-visual-screen.git
Set-Location global-china-map-visual-screen
npm.cmd ci
npm.cmd run dev
```

## 生产构建

```bash
npm ci
npm run lint
npm run build
npm run start
```

项目会启动 Node.js 生产服务。部署平台需要支持 Node.js 22；也可以根据 `vite.config.ts` 与 `.openai/hosting.json` 接入兼容的构建平台。

## 项目结构

```text
.
├─ app/
│  ├─ components/          # Three.js、ECharts 与地图组件
│  ├─ data/                # 类型、Mock 数据和数据接口层
│  ├─ globals.css          # 大屏视觉、布局和动效
│  ├─ layout.tsx           # 页面元信息与应用布局
│  └─ page.tsx             # 大屏主页面和视图切换
├─ public/
│  ├─ maps/                # 中国省市与世界 GeoJSON
│  ├─ textures/            # 地球纹理资源
│  └─ og.png               # 项目预览图
├─ docs/                   # 架构、数据接入与本地运行文档
├─ .github/                # CI、Issue 与 PR 模板
├─ package.json
├─ package-lock.json
└─ vite.config.ts
```

## 替换 Mock 数据

数据边界位于：

- `app/data/types.ts`：数据结构定义；
- `app/data/mock.ts`：当前演示数据；
- `app/data/api.ts`：统一数据源接口、读取和订阅入口。

接入真实业务时，保持页面组件只依赖数据源接口，不要把请求逻辑分散到视图组件中。长期密钥、数据库凭据和服务端签名不能写入浏览器端代码。

详细说明见 [数据接入说明](docs/DATA_SOURCE.md)。

## 文档

- [本地运行与常见问题](docs/LOCAL_SETUP.md)
- [项目架构](docs/ARCHITECTURE.md)
- [数据接入说明](docs/DATA_SOURCE.md)
- [参与贡献](CONTRIBUTING.md)
- [安全策略](SECURITY.md)

## 地图说明

仓库中的行政区划与世界地图数据仅用于可视化演示、界面开发与技术学习，不作为行政边界、导航、测绘或其他权威地理依据。生产项目应根据实际使用地区和业务要求替换为具备明确授权与合规来源的数据。

## 贡献与许可证

欢迎提交 Issue 与 Pull Request。提交前请运行：

```bash
npm run lint
npm run build
```

项目源码依据 [Apache License 2.0](LICENSE) 开源。第三方依赖、地图数据和纹理资源仍遵循各自的许可证或使用条件，详见 [NOTICE](NOTICE)。
