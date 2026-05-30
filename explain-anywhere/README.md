# 划词解释 - Explain Anywhere

一个 Chrome 浏览器扩展，在任意网页划词后调用 AI 解释，无需切换输入框。

## 功能特性

- 🎯 **划词触发**：鼠标选中文本（≥2 字符）显示浮标
- 💬 **气泡解释**：点击图标弹出气泡，流式输出 AI 解释
- 📚 **上下文感知**：自动抓取选中文本所在段落作为上下文
- 🔄 **多轮对话**：气泡底部输入框可继续追问
- ⚙️ **灵活配置**：支持多种 API 和模型
- 🎨 **美观界面**：毛玻璃效果，深色主题

## 安装步骤

### 1. 下载代码
克隆或下载本仓库到本地

### 2. 打开 Chrome 开发者模式
1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角「开发者模式」

### 3. 加载扩展
1. 点击「加载已解压的扩展程序」
2. 选择项目的 `explain-anywhere` 文件夹
3. 扩展加载成功！

## 使用说明

1. **配置 API**：点击扩展图标，填入 API Key 和 Base URL
2. **划词解释**：在任意网页选中文本，点击「解释」浮标
3. **继续追问**：在气泡底部输入框输入问题继续对话

## 技术栈

- Chrome Extension Manifest V3
- 原生 JavaScript
- Shadow DOM（避免样式污染）
- OpenAI 兼容 API 协议

## 支持的 API

- OpenAI (GPT-4o, GPT-4, GPT-3.5)
- Claude (Opus, Sonnet)
- 火山方舟 (Doubao)
- 任何 OpenAI 兼容接口

## 项目结构

```
explain-anywhere/
├── manifest.json          # MV3 清单文件
├── content.js             # 内容脚本（划词监听、气泡渲染）
├── content.css            # 内容脚本样式
├── background.js          # Service Worker（转发请求）
├── popup.html / popup.js  # 配置面板
├── icons/                 # 扩展图标
└── README.md              # 说明文档
```
