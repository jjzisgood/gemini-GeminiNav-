# Gemini 对话导航栏浏览器扩展

一个为 Gemini 网页端提供长对话导航栏的浏览器扩展，帮助用户快速定位到对话中的指定问题。
<img width="2560" height="1118" alt="image" src="https://github.com/user-attachments/assets/5bb3c525-49ce-4a4c-b183-259f3a58a71f" />

**支持浏览器**：Chrome、Edge、Brave、Opera 等所有基于 Chromium 内核的浏览器

## 功能特点

- ✅ 自动提取对话中的所有用户问题
- ✅ 悬浮导航栏，固定在页面右侧
- ✅ **可拖拽移动**：点击导航栏头部可自由拖动到任意位置
- ✅ 点击问题快速滚动定位
- ✅ 自动高亮当前可见的问题
- ✅ 动态监听新问题添加，自动更新导航栏
- ✅ 问题文本过长自动截断显示
- ✅ 支持收起/展开导航栏
- ✅ 位置记忆：拖拽后的位置会自动保存，下次打开时恢复
- ✅ 响应式设计，适配不同屏幕尺寸

## 安装方法

### Chrome 浏览器
1. 打开 Chrome，进入扩展管理页面：
   - 地址栏输入 `chrome://extensions/`
   - 或：菜单 → 更多工具 → 扩展程序
2. 开启"开发者模式"（右上角开关）
3. 点击"加载已解压的扩展程序"
4. 选择本项目文件夹（包含 `manifest.json` 的文件夹）

### Microsoft Edge 浏览器
1. 打开 Edge，进入扩展管理页面：
   - 地址栏输入 `edge://extensions/`
   - 或：菜单 → 扩展
2. 开启"开发人员模式"（左下角开关）
3. 点击"加载解压缩的扩展"
4. 选择本项目文件夹

### Brave / Opera / 其他 Chromium 浏览器
1. 进入扩展管理页面（通常是 `浏览器名://extensions/`）
2. 开启"开发者模式"或"开发人员模式"
3. 点击"加载已解压的扩展程序"或类似按钮
4. 选择本项目文件夹

**注意**：Firefox 浏览器不支持 Chrome 扩展格式，如需 Firefox 版本需要单独开发。

## 使用方法

1. 访问 [Gemini 网页端](https://gemini.google.com)
2. 打开任意对话（包含多个问答的对话）
3. 页面右侧会自动出现导航栏
4. **拖拽导航栏**：点击并拖动导航栏头部，可将其移动到页面任意位置
5. 点击导航栏中的问题，页面会自动滚动到对应位置
6. 点击"收起"按钮可以折叠导航栏
7. 导航栏位置会自动保存，下次打开时会恢复到上次的位置

## 项目结构

```
project1/
├── manifest.json      # 扩展配置文件
├── content.js         # 核心逻辑（问题提取、导航栏创建、滚动定位）
├── content.css        # 导航栏样式
├── README.md          # 说明文档
└── icons/             # 扩展图标（可选，需要自行添加）
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 注意事项

- 如果 manifest.json 中引用了图标文件但实际不存在，扩展仍可正常工作，只是没有图标显示
- 如需添加图标，请在项目根目录创建 `icons` 文件夹，放入 16x16、48x48、128x128 的 PNG 图标
- 扩展仅在 `https://gemini.google.com/*` 域名下生效

## 技术实现

- **Manifest V3**：使用最新的 Chromium 扩展规范（兼容 Chrome、Edge 等浏览器）
- **Content Script**：注入到 Gemini 页面，提取问题和创建导航栏
- **MutationObserver**：监听 DOM 变化，自动更新导航栏
- **平滑滚动**：使用 `scrollIntoView` 实现平滑定位
- **拖拽功能**：通过鼠标事件实现导航栏拖拽，位置保存到 localStorage

## 开发说明

如需修改配置，可编辑 `content.js` 中的 `CONFIG` 对象：
- `maxQuestionLength`：问题最大显示长度（默认50字符）


