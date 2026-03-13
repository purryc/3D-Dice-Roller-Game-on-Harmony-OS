# Quickstart: Harmony Tablet Wrapper

## 1. 安装依赖

```bash
npm install
```

## 2. 构建 Web 游戏并同步到鸿蒙工程

```bash
npm run build
npm run sync:harmony
```

完成后，Web 构建产物会被复制到：

`harmony/entry/src/main/resources/rawfile/web/`

## 3. 本地预览 Web 版本

```bash
npm run dev
```

浏览器访问本地开发地址即可继续调试 Web 核心逻辑。

## 4. 在 DevEco Studio 中打开鸿蒙工程

1. 打开 DevEco Studio。
2. 选择导入或打开项目。
3. 指向仓库中的 `harmony/` 目录。
4. 等待工程索引完成。

## 5. 生成安装包

1. 确认 `rawfile/web/` 中已有最新同步的前端资源。
2. 在 DevEco Studio 中选择 `entry` 模块构建。
3. 连接鸿蒙平板或使用模拟器运行。
4. 验证按钮摇骰子、结果显示和离线启动。

## 6. 验证原生摇一摇桥接

1. 确认应用已完成首次页面加载。
2. 晃动设备。
3. 页面应触发与按钮点击等价的投掷流程。
4. 1 秒内重复晃动不应触发连续多次投掷。
