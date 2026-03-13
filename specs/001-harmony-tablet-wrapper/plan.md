# Implementation Plan: Harmony Tablet Wrapper

**Branch**: `001-harmony-tablet-wrapper` | **Date**: 2026-03-13 | **Spec**: `specs/001-harmony-tablet-wrapper/spec.md`
**Input**: Feature specification from `/specs/001-harmony-tablet-wrapper/spec.md`

## Summary

将现有 Vite + React 的 3D 摇骰子应用封装为鸿蒙平板应用，采用“鸿蒙 Stage 模型壳工程 + 内嵌本地 Web 静态资源”的方式交付。Web 端继续承担 3D 渲染、物理模拟、结果计算与音效；鸿蒙壳负责应用入口、平板容器、离线资源承载，以及可选的原生摇一摇触发桥接。

## Technical Context

**Language/Version**: TypeScript 5.8（Web）、ArkTS/ETS（HarmonyOS entry module）  
**Primary Dependencies**: React、Vite、Three.js / React Three Fiber、@react-three/cannon、HarmonyOS ArkUI `Web` container  
**Storage**: 本地静态资源文件，N/A for persistent storage  
**Testing**: `npm run lint`、`npm run build`、资源同步脚本校验、DevEco Studio 手工安装验收  
**Target Platform**: HarmonyOS 平板（Stage model app）  
**Project Type**: 单仓库前端应用 + 平台封装壳工程  
**Performance Goals**: 启动后 5 秒内进入可交互主界面；摇骰子动画保持当前 Web 版流畅体验  
**Constraints**: 离线可运行；不得破坏现有 Web 功能；构建产物需能以本地资源形式嵌入鸿蒙工程  
**Scale/Scope**: 单应用、单页面、本地单机体验，无服务端

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

当前仓库的 constitution 仍为模板占位内容，未定义额外治理门禁。默认通过，遵循本仓库与 AGENTS.md 中的 Spec-Kit 流程、最小变更和可验证交付原则。

## Project Structure

### Documentation (this feature)

```text
specs/001-harmony-tablet-wrapper/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── runtime-bridge.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── App.tsx
├── components/
├── utils/
└── main.tsx

scripts/
└── sync-harmony-web.mjs

harmony/
├── AppScope/
├── entry/
│   └── src/main/
│       ├── ets/
│       ├── module.json5
│       └── resources/
├── build-profile.json5
├── hvigorfile.ts
├── hvigor/
└── oh-package.json5
```

**Structure Decision**: 保留现有 Web 项目作为产品核心，在仓库根目录新增 `harmony/` 壳工程，并通过 `scripts/` 中的同步脚本将 `dist/` 内容复制到 `entry/src/main/resources/rawfile/web/`。这样能最大程度复用现有 3D 应用，并把平台相关改动限制在单独目录内。

## Phase 0 Research Summary

- 采用 Stage 模型单 `entry` 模块工程，便于直接在 DevEco Studio 中打开并生成安装包。
- 采用本地资源加载而非远程 URL，满足离线运行与应用内启动要求。
- 通过 Web 容器注入 JavaScript 事件作为桥接方式，把原生摇一摇触发传给现有 React 页面，避免重写投掷逻辑。

## Phase 1 Design Outputs

- `research.md`: 记录封装方式、资源加载方式和摇一摇桥接决策。
- `data-model.md`: 描述 Web 资源包、壳工程、运行时桥接状态和投掷会话等关键实体。
- `contracts/runtime-bridge.md`: 明确鸿蒙原生层与 Web 层之间的事件与状态约定。
- `quickstart.md`: 说明如何构建 Web 资源、同步到鸿蒙工程、在 DevEco 中打开并打包。

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 增加一个 `harmony/` 平台工程目录 | 需要产出可安装的鸿蒙应用而非纯 Web 页面 | 只保留 Web 项目无法满足“鸿蒙平板应用”交付要求 |
