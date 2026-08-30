# 全球中国地图可视化大屏：本地运行说明

这份文档用于把项目代码交给其他人后，让对方能够在自己的电脑上运行起来。

当前项目使用 Three.js、React、ECharts 和 Mock 数据，不需要安装数据库，也不需要配置 API Key。

## 一、需要发送哪些文件

把整个 `global-china-map-visual-screen` 文件夹发送给对方即可。

实际网页代码位于：

```text
global-china-map-visual-screen\dashboard
```

以下目录不能遗漏：

- `dashboard\app`：页面、Three.js 场景和数据接口代码。
- `dashboard\public\maps`：中国、省、市、区县和世界地图数据。
- `dashboard\public\textures`：地球纹理资源。
- `dashboard\public\og.png`：项目预览图。
- `dashboard\package.json` 和 `dashboard\package-lock.json`：依赖及版本信息。

`node_modules`、`dist` 和 `.vinext` 都是自动生成目录，不需要发送。

## 二、第一步：安装 Node.js

推荐安装 Node.js 22 LTS，项目要求 Node.js 不低于 `22.13.0`。

官方下载地址：<https://nodejs.org/>

安装时保持默认选项即可。安装结束后，请关闭并重新打开 PowerShell 或命令提示符。

## 三、第二步：打开项目目录

假设项目被放在：

```text
D:\Project\global-china-map-visual-screen
```

打开 PowerShell，然后执行：

```powershell
cd "D:\Project\global-china-map-visual-screen\dashboard"
```

如果项目放在其他位置，请把上面的路径替换成实际路径。

执行下面的命令，确认当前目录正确：

```powershell
Get-ChildItem package.json
```

能够看到 `package.json`，就说明目录正确。

## 四、第三步：检查运行环境

在 PowerShell 中执行：

```powershell
node -v
npm.cmd -v
```

正常情况下会分别显示 Node.js 和 npm 的版本号。

Node.js 版本需要是 `v22.13.0` 或更高版本。

## 五、第四步：安装项目依赖

第一次运行时执行：

```powershell
npm.cmd ci
```

等待命令完成。安装成功后，项目目录中会自动出现 `node_modules` 文件夹。

如果 `npm.cmd ci` 提示锁文件不一致，可以改用：

```powershell
npm.cmd install
```

依赖只需要安装一次。除非更换电脑、删除了 `node_modules`，或者项目依赖发生变化，否则以后不必重复安装。

## 六、第五步：启动本地页面

执行：

```powershell
npm.cmd run dev
```

终端出现本地地址后，在 Chrome 或 Edge 中打开：

<http://localhost:3000/>

看到“全球轮渡航运保障系统”页面，就说明启动成功。

运行期间不要关闭 PowerShell 窗口。

## 七、第六步：停止项目

回到正在运行项目的 PowerShell 窗口，按下：

```text
Ctrl + C
```

如果终端询问是否终止任务，输入 `Y` 并回车。

## 八、以后再次运行

以后再次运行只需要执行：

```powershell
cd "项目实际路径\global-china-map-visual-screen\dashboard"
npm.cmd run dev
```

然后打开：

<http://localhost:3000/>

## 九、使用生产模式运行（可选）

开发和演示通常使用 `npm.cmd run dev` 即可。

如果需要使用生产模式，先构建项目：

```powershell
npm.cmd run build
```

构建成功后启动：

```powershell
npm.cmd run start
```

然后打开：

<http://localhost:3000/>

代码发生变化后，需要重新执行一次 `npm.cmd run build`。

## 十、数据在哪里

当前页面全部使用 Mock 数据，不依赖外部服务器。

主要文件如下：

```text
dashboard\app\data\types.ts
dashboard\app\data\mock.ts
dashboard\app\data\api.ts
```

- `types.ts`：数据字段类型。
- `mock.ts`：当前演示数据。
- `api.ts`：统一数据接口层。

以后接入真实 REST API 或 WebSocket 时，优先替换 `api.ts` 中的数据源实现，不需要修改页面组件。

地图和地球资源位于：

```text
dashboard\public\maps
dashboard\public\textures
```

## 十一、常见错误和解决方法

### 1. 提示“node 不是内部或外部命令”

原因：Node.js 没有安装成功，或者安装后没有重新打开终端。

解决方法：

1. 安装 Node.js 22 LTS。
2. 关闭所有 PowerShell 窗口。
3. 重新打开 PowerShell。
4. 再执行 `node -v`。

### 2. PowerShell 提示“无法加载 npm.ps1，因为系统禁止运行脚本”

原因：Windows PowerShell 的执行策略阻止了 `npm.ps1`。

解决方法：不要执行 `npm`，改用：

```powershell
npm.cmd ci
npm.cmd run dev
```

本文档中的 Windows 命令已经统一使用 `npm.cmd`。

### 3. 提示“找不到 package.json”或 `ENOENT package.json`

原因：终端没有进入 `dashboard` 目录。

解决方法：

```powershell
cd "项目实际路径\global-china-map-visual-screen\dashboard"
Get-ChildItem package.json
```

确认能看到 `package.json` 后，再运行安装或启动命令。

### 4. 提示 3000 端口已被占用

原因：电脑上已有其他程序使用 3000 端口，或者项目已经启动了一次。

最简单的解决方法是换一个端口：

```powershell
npm.cmd run dev -- --port 3001
```

然后打开：

<http://localhost:3001/>

### 5. `npm.cmd ci` 下载很慢、超时或网络连接失败

原因：网络无法稳定访问 npm 软件源。

可以临时使用镜像安装：

```powershell
npm.cmd ci --registry=https://registry.npmmirror.com
```

如果公司网络使用代理，请联系网络管理员确认 npm 和 HTTPS 访问权限。

### 6. 提示某个模块不存在，例如 `Cannot find module` 或 `Failed to resolve import`

原因：依赖没有完整安装，或者 `node_modules` 内容损坏。

解决方法：

1. 停止正在运行的项目。
2. 删除项目中的 `dashboard\node_modules` 文件夹。
3. 重新执行：

```powershell
npm.cmd ci
npm.cmd run dev
```

`node_modules` 是自动生成目录，删除后可以重新安装。

### 7. 页面一直显示 Loading 或页面空白

依次检查：

1. PowerShell 中是否仍然运行着 `npm.cmd run dev`。
2. 浏览器地址是否为 `http://localhost:3000/`。
3. 不要直接双击 HTML 文件打开，必须通过本地服务访问。
4. 按 `Ctrl + F5` 强制刷新页面。
5. 如果仍未恢复，停止项目并删除 `dashboard\.vinext`，然后重新执行 `npm.cmd run dev`。

`.vinext` 是自动生成的开发缓存，删除后会自动重建。

### 8. 地球是黑色、地图不显示或 Three.js 画面异常

原因通常是浏览器关闭了硬件加速，显卡驱动过旧，或者 WebGL 不可用。

解决方法：

1. 使用最新版 Chrome 或 Edge。
2. 在浏览器设置中开启“使用图形加速功能”。
3. 重启浏览器。
4. 更新电脑显卡驱动。
5. 不要通过远程桌面的低图形模式运行。

### 9. 地球能显示，但中国边界、城市名称或下钻地图消失

原因：`public` 中的地图文件被遗漏，或者项目文件没有完整复制。

检查下面的目录是否存在：

```text
dashboard\public\maps
dashboard\public\textures
```

如果缺少这些目录，请重新复制完整项目。

### 10. 构建时提示 JavaScript 文件大于 500 KB

类似下面的提示属于警告，不是构建失败：

```text
Some chunks are larger than 500 kB after minification
```

这是因为项目包含 Three.js 和 ECharts。只要最后出现 `Build complete`，就可以继续运行。

### 11. 修改代码后页面没有变化

可以按下面的顺序处理：

1. 浏览器按 `Ctrl + F5`。
2. 停止并重新执行 `npm.cmd run dev`。
3. 删除 `dashboard\.vinext` 后重新启动。
4. 如果使用生产模式，重新执行 `npm.cmd run build`。

### 12. 项目路径过长或包含特殊字符后安装失败

建议把项目放在较短、纯英文的路径，例如：

```text
D:\Projects\global-china-map-screen
```

然后重新进入 `dashboard` 目录安装依赖。

## 十二、运行成功检查清单

启动后检查以下内容：

- 页面标题正常显示。
- 中心 Three.js 地球能够拖动和缩放。
- 城市名称能够随地球移动，并根据经纬度显示在地图位置上。
- 左右统计面板和底部五张卡片正常显示。
- 点击“中国”能够进入三维中国地图。
- 中国地图能够下钻到河南、洛阳和区县。
- 点击“全球”能够返回总览。
- 浏览器刷新后页面仍能重新进入。

以上项目都正常，即表示本地运行成功。

## 十三、给开发人员的说明

- 页面入口：`dashboard\app\page.tsx`
- 地球场景：`dashboard\app\components\GlobeScene.tsx`
- 三维地图：`dashboard\app\components\MapExplorer.tsx`
- 全局样式：`dashboard\app\globals.css`
- Mock 数据：`dashboard\app\data\mock.ts`
- 数据接口：`dashboard\app\data\api.ts`

修改完成后建议执行：

```powershell
npm.cmd run lint
npm.cmd run build
```

两条命令都成功后，再把代码交给其他人。
