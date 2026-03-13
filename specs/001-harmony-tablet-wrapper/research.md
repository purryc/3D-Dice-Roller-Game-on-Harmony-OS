# Research: Harmony Tablet Wrapper

## Decision 1: 使用 Stage 模型鸿蒙壳工程承载现有 Web 应用

**Decision**: 在仓库中新增标准 Stage 模型的鸿蒙应用工程，并以单 `entry` 模块承载现有 Web 应用。

**Rationale**:

- Stage 模型是当前 HarmonyOS 应用主流工程形态，适合作为平板应用外壳。
- 单模块结构足以承载当前单页游戏，不会引入不必要的工程复杂度。
- 这样可以把平台清单、资源、图标和构建脚本与现有 Web 代码解耦。

**Alternatives considered**:

- 继续只发布 Web 站点：不能满足可安装、离线和系统应用入口需求。
- 完整重写为原生 ArkUI 3D 应用：改造成本高，且会重做已稳定的 Three.js/Cannon 逻辑。

## Decision 2: 采用内嵌本地静态资源而非远程加载

**Decision**: Vite 构建后的 `dist/` 内容作为应用资源打入鸿蒙工程，并通过应用内 Web 容器加载本地入口页。

**Rationale**:

- 满足 PRD 中“离线可用”的基本要求。
- 避免网络、域名和证书问题，让交付更像本地应用。
- 可以复用现有前端构建链，只需增加一层同步脚本。

**Alternatives considered**:

- Web 容器加载线上地址：部署简单，但不满足离线和内嵌交付要求。
- 运行时动态解压资源：对当前规模来说收益有限，增加复杂度。

## Decision 3: 原生摇一摇通过 JavaScript 事件桥接给 Web 层

**Decision**: 鸿蒙外壳监听设备运动事件或加速度变化，在满足阈值与冷却条件后，通过 Web 容器执行 JavaScript，向页面派发自定义事件，由现有 React 应用复用既有 `handleRoll()` 逻辑。

**Rationale**:

- 最小化 Web 端改动，不需要重写投掷判定或结果汇总。
- 保持“按钮触发”和“摇一摇触发”进入同一业务路径，减少结果不一致风险。
- 页面逻辑能继续保留浏览器环境下的 DeviceMotion 支持，同时兼容鸿蒙容器模式。

**Alternatives considered**:

- 仅依赖页面内 DeviceMotion：在不同 Web 容器上的可用性不稳定，难以保证封装后的平板体验。
- 把摇骰子逻辑整体迁移到原生层：会复制随机投掷和状态控制逻辑，维护成本更高。

## Decision 4: 构建交付以“脚本同步 + DevEco 打包”形式落地

**Decision**: 仓库内提供脚本负责 Web 资源构建与同步，鸿蒙安装包的最终生成由 DevEco Studio 或鸿蒙本地构建链完成。

**Rationale**:

- 当前仓库原本不是鸿蒙工程，补齐本地打包输入比强行在 Node 侧伪造完整流水线更稳。
- 用户可直接在 DevEco 中导入 `harmony/` 工程，适配已有鸿蒙开发环境。
- 同步脚本可重复执行，确保 Web 资源和壳工程保持一致。

**Alternatives considered**:

- 纯命令行一键生成安装包：前提是本机完整安装鸿蒙工具链，当前环境无法保证。
- 手动拷贝 `dist/`：容易出错，无法形成稳定交付流程。

## References

- Huawei Developer, “应用模型设计指导（Stage模型）”  
  <https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/stage-model-design-overview>
- Huawei Developer, “Web组件开发指导 / 使用Web组件加载页面”  
  <https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/web-page-loading-with-web-components>
- Huawei Developer, “ArkWeb API 参考（WebviewController 等）”  
  <https://developer.huawei.com/consumer/cn/doc/harmonyos-references/js-apis-webview>
