# Tasks: Harmony Tablet Wrapper

**Input**: Design documents from `/specs/001-harmony-tablet-wrapper/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/runtime-bridge.md

## Phase 1: Setup

- [ ] T001 创建 `harmony/` Stage 模型工程骨架与基础清单文件
- [ ] T002 创建 `scripts/sync-harmony-web.mjs` 以同步 Vite 构建产物到鸿蒙资源目录
- [ ] T003 更新根目录 `package.json` 脚本，支持 Harmony 资源同步

## Phase 2: Foundational

- [ ] T004 调整 Vite 资源输出为可被本地文件加载的相对路径
- [ ] T005 定义鸿蒙壳与 Web 页面之间的运行时桥接契约
- [ ] T006 为鸿蒙容器模式补充 Web 端运行时识别与状态管理

## Phase 3: User Story 1 - 鸿蒙平板可安装运行 (Priority: P1)

- [ ] T007 在 `harmony/entry` 中实现 Web 容器页面并加载本地 `rawfile/web/index.html`
- [ ] T008 为资源缺失或加载失败补充基础提示与容器配置
- [ ] T009 验证离线资源目录结构与同步结果

## Phase 4: User Story 2 - 保持现有 Web 体验 (Priority: P2)

- [ ] T010 调整 Web 端兼容本地资源加载模式
- [ ] T011 保留现有结果、按钮、数量切换和音效逻辑
- [ ] T012 补充平板封装相关文档与说明

## Phase 5: User Story 3 - 原生摇一摇触发 (Priority: P3)

- [ ] T013 在鸿蒙壳中实现摇一摇检测与冷却逻辑
- [ ] T014 通过 JavaScript 注入向 Web 页面派发 `boringgame:shake`
- [ ] T015 在 Web 端消费原生事件并复用现有投掷逻辑

## Phase 6: Polish

- [ ] T016 运行 `npm run lint`
- [ ] T017 运行 `npm run build`
- [ ] T018 运行 `npm run sync:harmony` 并检查资源输出
