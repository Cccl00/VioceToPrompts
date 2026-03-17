# API配置说明

## 重要提示

由于浏览器安全限制，应用无法直接修改`config.json`文件。配置信息会保存在浏览器的localStorage中，但首次使用时需要手动配置`config.json`文件。

## 配置步骤

### 方法1：手动编辑config.json文件

1. 打开项目目录中的`config.json`文件
2. 填写以下信息：

```json
{
  "api": {
    "baseUrl": "https://api.openai.com/v1",
    "apiKey": "sk-your-api-key-here",
    "model": "gpt-3.5-turbo",
    "endpoint": "/chat/completions",
    "timeout": 30000,
    "maxRetries": 3
  },
  "prompt": {
    "systemPrompt": "你是一个专业的AI编程助手...",
    "temperature": 0.7,
    "maxTokens": 1000
  }
}
```

### 方法2：通过应用界面配置

1. 打开`index.html`
2. 点击右上角的"配置"按钮
3. 填写API信息：
   - **API Base URL**: API的基础URL地址
   - **API Key**: 您的API访问密钥
   - **模型名称**: 要使用的模型名称
   - **端点路径**: API端点路径
   - **系统提示词**: 用于指导AI如何优化提示词的指令
4. 点击"测试连接"验证配置
5. 点击"保存配置"

配置会自动保存到浏览器的localStorage中，下次访问时会自动加载。

## 常用API配置示例

### OpenAI API

```json
{
  "api": {
    "baseUrl": "https://api.openai.com/v1",
    "apiKey": "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
    "model": "gpt-3.5-turbo",
    "endpoint": "/chat/completions"
  }
}
```

### Claude API

```json
{
  "api": {
    "baseUrl": "https://api.anthropic.com/v1",
    "apiKey": "sk-ant-xxxxxxxxxxxxxxxx",
    "model": "claude-3-sonnet-20240229",
    "endpoint": "/messages"
  }
}
```

### 国内API（如通义千问）

```json
{
  "api": {
    "baseUrl": "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "apiKey": "sk-xxxxxxxxxxxxxxxx",
    "model": "qwen-turbo",
    "endpoint": "/chat/completions"
  }
}
```

## 配置项说明

### API Base URL
- **OpenAI**: `https://api.openai.com/v1`
- **Claude**: `https://api.anthropic.com/v1`
- **通义千问**: `https://dashscope.aliyuncs.com/compatible-mode/v1`
- **文心一言**: `https://aip.baidubce.com/rpc/2.0/ai_custom/v1`
- **自定义**: 根据API提供商填写

### API Key
- 从相应的API提供商获取
- OpenAI: https://platform.openai.com/api-keys
- Claude: https://console.anthropic.com/settings/keys
- 通义千问: https://dashscope.console.aliyun.com/apiKey

### 模型名称
- **OpenAI**: `gpt-4`, `gpt-3.5-turbo`, `gpt-4-turbo-preview`
- **Claude**: `claude-3-opus`, `claude-3-sonnet`, `claude-3-haiku`
- **通义千问**: `qwen-turbo`, `qwen-plus`, `qwen-max`
- **文心一言**: `ernie-bot-4`, `ernie-bot-turbo`

### 端点路径
- OpenAI: `/chat/completions`
- Claude: `/messages`
- 其他API: 通常为 `/chat/completions`

### 系统提示词
自定义系统提示词以获得更好的优化效果。示例：

```
你是一个专业的AI编程助手，擅长将用户的口语化需求转化为清晰、结构化、专业的编程指令。

请按照以下要求优化用户的输入：
1. 去除口语化冗余词汇（如"那个"、"嗯"、"啊"等）
2. 将口语表达转换为正式的技术语言
3. 识别用户意图并添加相关的技术栈标签
4. 将复杂需求分解为结构化的步骤
5. 确保输出清晰、准确、易于AI编程工具理解

请直接输出优化后的Prompt，不要添加额外的解释或说明。
```

## 测试API连接

配置完成后，点击"测试连接"按钮验证配置是否正确。

测试成功会显示：
```
✅ API连接测试成功！

测试结果：[优化后的文本片段]...
```

测试失败会显示详细错误信息，请根据错误提示检查配置。

## 故障排除

### 配置未保存
- 检查浏览器是否允许localStorage
- 清除浏览器缓存后重试
- 查看浏览器控制台错误信息

### API连接失败
1. 检查API Key是否正确
2. 检查网络连接
3. 验证API Base URL和端点路径
4. 确认模型名称是否正确
5. 查看浏览器控制台错误信息

### 配置文件格式错误
- 确保JSON格式正确
- 使用JSON验证工具检查语法
- 查看浏览器控制台错误信息

## 安全提示

1. **不要将API Key提交到版本控制系统**
2. **不要在公开场合分享API Key**
3. **定期更换API Key**
4. **设置API使用限额和监控**
5. **使用环境变量管理敏感信息**（在服务器端部署时）

## 浏览器兼容性

- Chrome/Edge: 完全支持
- Firefox: 部分支持（localStorage）
- Safari: 完全支持
- 移动浏览器: 完全支持