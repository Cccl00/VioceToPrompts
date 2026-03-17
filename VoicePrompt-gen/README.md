# VoiceToPrompt - AI语音转Prompt工具

一个智能的Web应用，能够将您的语音实时转换为专业的AI编程指令（Prompt），支持基于规则的优化和LLM API智能优化两种模式。

## 功能特点

- 🎤 **实时语音识别**：基于浏览器原生Web Speech API，低延迟转录语音内容
- 🤖 **智能Prompt重构**：支持规则优化和LLM API优化两种模式
  - **规则模式**：基于预定义规则快速优化文本
  - **LLM模式**：调用大语言模型API进行智能优化
- 🎨 **极简主义设计**：明亮色调、扁平化设计，提供舒适的用户体验
- 📱 **响应式布局**：支持桌面端和移动端，自适应不同屏幕尺寸
- 🔧 **灵活配置**：支持自定义API配置，适配各种LLM服务
- 🔒 **隐私保护**：所有语音处理均在本地浏览器完成，不会上传到任何服务器
- 📋 **一键复制**：快速复制优化后的Prompt，方便粘贴到AI编程工具中

## 技术架构

### 前端技术栈
- **HTML5**：语义化标签，构建清晰的页面结构
- **CSS3**：Flexbox和Grid布局，实现响应式设计
- **原生JavaScript**：无需依赖框架，轻量高效

### 核心模块

#### 1. 语音监听模块
- 使用`webkitSpeechRecognition`或`SpeechRecognition` API
- 支持连续语音识别和实时结果返回
- 自动处理语音识别错误和异常情况

#### 2. Prompt优化模块
- **规则优化**：基于预定义规则进行文本转换
- **LLM优化**：调用大语言模型API进行智能优化
- 自动降级：API调用失败时自动切换到规则模式

#### 3. API配置模块
- 支持多种LLM API（OpenAI、Claude、自定义API等）
- 配置信息存储在localStorage中
- 支持API连接测试

## 使用方法

### 快速开始

1. 克隆或下载项目到本地
2. 使用现代浏览器（推荐Chrome或Edge）打开`index.html`
3. 配置LLM API（可选）：
   - 点击"配置"按钮
   - 输入API Base URL、API Key、模型名称等信息
   - 点击"测试连接"验证配置
   - 点击"保存配置"
4. 开启"使用LLM优化"开关（可选）
5. 点击"开始录音"按钮
6. 说出您的需求，例如："帮我把这个按钮改成圆角的，颜色改成红色"
7. 系统会自动生成优化后的Prompt
8. 点击"复制"按钮将Prompt复制到剪贴板

### API配置说明

#### 配置项说明

- **API Base URL**：API的基础URL地址
  - OpenAI: `https://api.openai.com/v1`
  - Claude: `https://api.anthropic.com/v1`
  - 自定义API: 根据提供商填写

- **API Key**：您的API访问密钥
  - 从相应的API提供商获取

- **模型名称**：要使用的模型名称
  - OpenAI: `gpt-4`, `gpt-3.5-turbo`
  - Claude: `claude-3-opus`, `claude-3-sonnet`
  - 自定义: 根据提供商填写

- **端点路径**：API端点路径
  - 通常为 `/chat/completions`

- **系统提示词**：用于指导AI如何优化提示词的指令
  - 可以自定义以获得更好的优化效果

#### 配置文件

项目包含一个`config.json`配置文件，可以作为默认配置参考：

```json
{
  "api": {
    "baseUrl": "https://api.openai.com/v1",
    "apiKey": "your-api-key-here",
    "model": "gpt-3.5-turbo",
    "endpoint": "/chat/completions",
    "timeout": 30000,
    "maxRetries": 3
  },
  "prompt": {
    "systemPrompt": "你是一个专业的AI编程助手，擅长将用户的口语化需求转化为清晰、结构化、专业的编程指令。",
    "temperature": 0.7,
    "maxTokens": 1000
  }
}
```

### 浏览器兼容性

| 浏览器 | 支持情况 |
|--------|----------|
| Google Chrome | ✅ 完全支持 |
| Microsoft Edge | ✅ 完全支持 |
| Safari (iOS) | ✅ 部分支持 |
| Firefox | ❌ 不支持 |

### 语音示例

**输入语音**：
"帮我把这个按钮改成圆角的，颜色改成红色，还要加个悬停效果"

**规则模式输出**：
```
请修改这个按钮，将按钮设置为圆角样式，将背景颜色改为红色，还要加个悬停效果

相关技术栈: #UI, #Frontend, #Button, #CSS, #Color, #Hover
```

**LLM模式输出**（更智能和结构化）：
```
请修改现有按钮组件，实现以下功能：

1. 设置圆角样式：使用border-radius属性使按钮呈现圆角效果
2. 更改背景颜色：将按钮背景色设置为红色
3. 添加悬停效果：实现鼠标悬停时的交互反馈

技术要求：
- 确保样式与现有的扁平化设计系统保持一致
- 使用CSS变量或主题系统管理颜色
- 添加适当的过渡动画以提升用户体验
```

## 文件结构

```
VoicePrompt-gen/
├── index.html          # 主应用页面
├── styles.css          # 样式文件
├── app.js             # 核心逻辑
├── config.json         # API配置文件
├── test.html          # 功能测试页面
├── simple-test.html    # 简单测试页面
└── README.md          # 项目说明
```

## 核心代码说明

### APIConfig类
负责加载和管理API配置：
- 从localStorage或config.json加载配置
- 保存配置到localStorage
- 提供配置验证功能

### PromptOptimizer类
核心优化引擎：
- `optimize(text)`: 主优化方法，根据配置选择优化模式
- `optimizeWithLLM(text)`: 使用LLM API进行优化
- `optimizeWithRules(text)`: 使用规则进行优化
- 支持自动降级机制

### VoiceToPrompt类
主应用类：
- 管理语音识别
- 处理用户交互
- 集成PromptOptimizer
- 管理API配置界面

## 性能优化

- 使用防抖技术（debounce）避免频繁触发Prompt生成
- 实时显示临时结果，提升用户体验
- 优化DOM操作，减少重绘和回流
- API调用支持重试机制，提高可靠性

## 隐私说明

本应用完全在浏览器本地运行：
- 语音数据不会上传到任何服务器
- 所有处理都在客户端完成
- 不收集任何用户数据
- API配置信息存储在本地localStorage中

## 优化模式对比

### 规则模式
- ✅ 速度快，无需网络
- ✅ 完全离线工作
- ❌ 优化效果有限
- ❌ 无法理解复杂语义

### LLM模式
- ✅ 智能理解复杂语义
- ✅ 生成更专业的Prompt
- ✅ 可自定义系统提示词
- ❌ 需要网络连接
- ❌ 需要API Key
- ❌ 有一定延迟

## 故障排除

### API连接失败
1. 检查API Key是否正确
2. 检查网络连接
3. 验证API Base URL和端点路径
4. 确认模型名称是否正确
5. 查看浏览器控制台错误信息

### 语音识别不工作
1. 确认浏览器支持Web Speech API
2. 检查麦克风权限
3. 确认麦克风设备正常
4. 尝试刷新页面

### 配置无法保存
1. 检查浏览器是否允许localStorage
2. 清除浏览器缓存后重试
3. 检查浏览器控制台错误信息

## 未来扩展

- [ ] 支持更多LLM API提供商
- [ ] 添加Prompt模板库
- [ ] 支持语音指令保存和历史记录
- [ ] 添加快捷键支持
- [ ] 支持批量文本优化
- [ ] 添加导出功能

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！