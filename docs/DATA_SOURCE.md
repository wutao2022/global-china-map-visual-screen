# 数据接入说明

## 当前状态

项目默认使用 `app/data/mock.ts` 中的 Mock 数据，不需要数据库、账号或 API Key。

## 接入步骤

1. 在 `app/data/types.ts` 中确认或扩展字段契约。
2. 在 `app/data/api.ts` 中实现新的数据源。
3. 将后端响应转换为 `DashboardSnapshot`，不要让视图组件直接处理供应商字段。
4. 保留加载失败时的可解释状态和本地回退数据。
5. 对实时数据使用可取消的订阅，并在组件卸载时释放连接。

## 推荐边界

```ts
interface DashboardDataSource {
  getDashboard(): Promise<DashboardSnapshot>;
  subscribeDashboard(listener: (value: DashboardSnapshot) => void): () => void;
}
```

## 安全要求

- 浏览器只能持有短期、低权限令牌；
- 长期密钥必须留在服务端；
- 服务端应完成鉴权、速率限制、参数校验和审计；
- 不要把真实用户数据、内部URL或生产抓包提交到仓库。
