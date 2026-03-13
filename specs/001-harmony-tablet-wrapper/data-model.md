# Data Model: Harmony Tablet Wrapper

## EmbeddedWebBundle

- **Purpose**: 被打入鸿蒙应用资源中的 Web 静态文件集合。
- **Fields**:
  - `entryHtml`: 本地入口页路径。
  - `assets`: JS、CSS、图片等构建文件。
  - `versionStamp`: 与当前仓库构建对应的版本标记。
- **Validation**:
  - 必须包含可直接加载的入口页。
  - 所有静态资源引用必须为相对路径，确保本地加载有效。

## HarmonyShellApp

- **Purpose**: 鸿蒙平板应用壳，负责应用入口、窗口容器和本地资源加载。
- **Fields**:
  - `bundleName`: 应用包名。
  - `displayName`: 应用名称。
  - `icon`: 应用图标资源。
  - `entryModule`: 启动模块。
  - `webSource`: 加载的本地 Web 入口。
- **Validation**:
  - 必须可在 DevEco Studio 中识别并打开。
  - 必须指向内嵌的本地资源，而非远程 URL。

## RuntimeBridgeState

- **Purpose**: 描述鸿蒙壳与 Web 页面之间的运行时桥接状态。
- **Fields**:
  - `containerMode`: `browser` 或 `harmony-shell`。
  - `nativeShakeEnabled`: 是否由原生层负责摇一摇触发。
  - `pageReady`: 页面是否已完成加载，可接受原生注入事件。
  - `lastShakeTimestamp`: 最近一次原生摇一摇触发时间。
- **Validation**:
  - `nativeShakeEnabled` 为真时，页面必须能够响应约定的自定义事件。
  - `lastShakeTimestamp` 必须参与冷却判断，避免连续重复触发。

## RollSession

- **Purpose**: 一次完整的摇骰子流程。
- **Fields**:
  - `triggerSource`: `button`、`web-motion` 或 `native-motion`。
  - `diceCount`: 当前骰子数量。
  - `rolling`: 是否处于投掷中。
  - `results`: 停稳后各骰子的面值。
  - `totalScore`: 汇总点数。
- **Validation**:
  - 只有在所有骰子停稳时才允许写入最终 `totalScore`。
  - `results` 数量必须与 `diceCount` 匹配时才视为本次会话完成。
