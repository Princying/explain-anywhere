# 🪄 Explain Anywhere · 划词解释

> 在任意网页选中文字,AI 即时解释——告别复制粘贴回输入框的麻烦

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Chrome-orange)

## ✨ 功能特性

- 🎯 **划词即解释**:在任意网页选中文字,旁边浮现"解释"图标,点击即可
- 💬 **气泡式对话**:解释结果以毛玻璃气泡形式悬浮显示,不打断阅读
- 🔄 **多轮追问**:气泡内置输入框,可针对解释继续追问
- 🎨 **现代 UI**:深色毛玻璃 + 紫色渐变,沉浸式体验
- 🔌 **多模型支持**:DeepSeek / OpenAI / Claude / 火山方舟,自由切换
- 🛡️ **隐私安全**:API Key 仅存本地,请求直连服务商,不经过第三方

## 📸 截图

> 这里可以放几张截图(浮标、气泡、配置面板)

## 🚀 快速开始

### 1. 下载代码
点击右上角绿色 `Code` 按钮 → `Download ZIP` → 解压

### 2. 加载扩展
1. Chrome 地址栏输入 `chrome://extensions/`
2. 右上角打开 **开发者模式**
3. 点 **加载已解压的扩展程序** → 选刚解压的文件夹

### 3. 配置 AI
1. 点 Chrome 工具栏的扩展图标
2. 填入 API 配置:
   - **Base URL**:`https://api.deepseek.com/v1`
   - **API Key**:在 [DeepSeek 平台](https://platform.deepseek.com) 申请
   - **Model**:`deepseek-chat`

### 4. 开始使用
在任意网页选中文字 → 点击右上角浮现的图标 → 查看解释 ✨

## 🛠️ 技术栈

- Chrome Extension Manifest V3
- 原生 JavaScript + Shadow DOM(样式隔离)
- 毛玻璃气泡 UI + CSS 动效

## 📝 配置选项

| 配置项 | 说明 | 默认值 |
|---|---|---|
| Base URL | AI 服务接口地址 | OpenAI 兼容协议 |
| API Key | 你的密钥 | 无 |
| Model | 模型名称 | `deepseek-chat` |
| 解释风格 | 简洁 / 详细 / 小白向 | 详细 |

## 🤝 贡献

欢迎 PR 和 Issue!如果觉得好用,请点个 ⭐ 支持一下。

## 📄 协议

[MIT License](./LICENSE)

---

Made with ❤️ by [Prycat]
