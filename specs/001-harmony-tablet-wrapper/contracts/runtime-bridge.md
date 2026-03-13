# Runtime Bridge Contract

## Goal

定义鸿蒙原生壳与现有 Web 游戏之间的最小运行时接口，确保摇一摇、容器识别和加载状态行为一致。

## Container Identification

- 鸿蒙壳加载页面时，入口 URL 应携带 `container=harmony` 查询参数。
- Web 页面据此启用 Harmony Shell 模式，并停用仅浏览器环境需要的权限提示逻辑。

## Native-to-Web Events

### `boringgame:shake`

- **Emitter**: 鸿蒙原生壳
- **Transport**: 通过 Web 容器执行 JavaScript，向 `window` 派发 DOM 事件
- **Effect**: Web 页面收到事件后，调用现有投掷逻辑，效果等同于点击“摇骰子”

### `boringgame:native-ready`

- **Emitter**: 鸿蒙原生壳
- **Transport**: 页面加载完成后注入
- **Effect**: 告知 Web 页面当前运行于可用的原生壳内，可展示“支持摇一摇”状态

## Web-side Global State

- Web 页面暴露只读的 `window.__BORINGGAME_RUNTIME__` 状态对象，至少包含：
  - `containerMode`
  - `nativeShakeAvailable`

## Failure Handling

- 如果页面尚未 ready，原生壳不得发送 `boringgame:shake`。
- 如果桥接失败或注入异常，应用必须保留按钮投掷路径，不得影响基本使用。
