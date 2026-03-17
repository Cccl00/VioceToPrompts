class APIConfig {
    constructor() {
        this.config = null;
        this.storageKey = 'voicetoprompt_config';
        this.loadConfig();
    }

    async loadConfig() {
        try {
            const response = await fetch('config.json');
            if (!response.ok) {
                throw new Error('无法加载配置文件');
            }
            this.config = await response.json();
            console.log('从 config.json 加载配置成功:', this.config);
            
            const storedConfig = localStorage.getItem(this.storageKey);
            if (storedConfig) {
                console.log('检测到 localStorage 配置，使用 localStorage 配置');
                this.config = JSON.parse(storedConfig);
            }
        } catch (error) {
            console.error('加载配置失败:', error);
            this.config = null;
            throw new Error('配置加载失败，请确保 config.json 文件存在且格式正确');
        }
    }

    saveConfig(config) {
        this.config = config;
        localStorage.setItem(this.storageKey, JSON.stringify(config));
        console.log('配置保存到 localStorage 成功:', config);
    }

    isValid() {
        return this.config && this.config.api && this.config.api.apiKey && this.config.api.baseUrl;
    }
}

class PromptOptimizer {
    constructor() {
        this.apiConfig = new APIConfig();
        
        this.fillerWords = [
            '那个', '嗯', '啊', '呃', '就是', '然后', '那个什么', 
            '就是说', '对吧', '你知道', '其实', '基本上', '差不多'
        ];

        this.conversions = [
            { pattern: /帮我做一个/gi, replacement: '请帮我实现' },
            { pattern: /给我写一个/gi, replacement: '请编写一个' },
            { pattern: /把这个改成/gi, replacement: '请修改' },
            { pattern: /把.*改成/gi, replacement: '请将' },
            { pattern: /我想.*一个/gi, replacement: '需要创建一个' },
            { pattern: /能不能/gi, replacement: '是否可以' },
            { pattern: /怎么/gi, replacement: '如何' },
            { pattern: /最好/gi, replacement: '建议' },
            { pattern: /要.*的/gi, replacement: '需要具备' },
            { pattern: /应该/gi, replacement: '应当' },
            { pattern: /搞得/gi, replacement: '实现' },
            { pattern: /弄个/gi, replacement: '创建' },
            { pattern: /整一个/gi, replacement: '开发一个' }
        ];

        this.techKeywords = {
            '按钮': ['#UI', '#Frontend', '#Button'],
            '页面': ['#UI', '#Frontend', '#Page'],
            '接口': ['#API', '#Backend'],
            '数据库': ['#Database', '#Backend'],
            '函数': ['#Function', '#JavaScript'],
            '组件': ['#Component', '#React', '#Vue'],
            '样式': ['#CSS', '#Styling'],
            '动画': ['#Animation', '#CSS'],
            '表单': ['#Form', '#Input', '#Validation'],
            '列表': ['#List', '#Array'],
            '弹窗': ['#Modal', '#Dialog'],
            '导航': ['#Navigation', '#Router'],
            '图片': ['#Image', '#Media'],
            '视频': ['#Video', '#Media'],
            '音频': ['#Audio', '#Media'],
            '文件': ['#File', '#Upload'],
            '登录': ['#Auth', '#Authentication'],
            '注册': ['#Auth', '#Registration'],
            '用户': ['#User', '#UserManagement'],
            '搜索': ['#Search', '#Filter'],
            '排序': ['#Sort', '#Order'],
            '分页': ['#Pagination'],
            '图表': ['#Chart', '#Visualization'],
            '表格': ['#Table', '#DataGrid'],
            '响应式': ['#Responsive', '#Mobile'],
            '圆角': ['#CSS', '#BorderRadius'],
            '颜色': ['#CSS', '#Color'],
            '字体': ['#CSS', '#Typography'],
            '布局': ['#CSS', '#Layout', '#Flexbox', '#Grid']
        };

        this.actionPatterns = [
            { pattern: /修改 | 更改 | 调整 | 改成/gi, action: '修改' },
            { pattern: /创建 | 新建 | 添加 | 增加/gi, action: '创建' },
            { pattern: /删除 | 移除 | 去掉/gi, action: '删除' },
            { pattern: /实现 | 开发 | 编写 | 写/gi, action: '实现' },
            { pattern: /优化 | 改进 | 提升/gi, action: '优化' },
            { pattern: /修复 | 解决 | 处理/gi, action: '修复' }
        ];
    }

    async optimizeWithLLM(text) {
        if (!this.apiConfig.config || !this.apiConfig.config.api) {
            throw new Error('API 配置不完整');
        }

        const api = this.apiConfig.config.api;
        const prompt = this.apiConfig.config.prompt;

        const requestBody = {
            text: text,
            config: {
                baseUrl: api.baseUrl,
                apiKey: api.apiKey,
                model: api.model,
                endpoint: api.endpoint,
                systemPrompt: prompt.systemPrompt,
                temperature: prompt.temperature,
                maxTokens: prompt.maxTokens
            }
        };

        console.log('调用后端优化 API');
        console.log('请求内容:', requestBody);

        const response = await fetch('/api/optimize', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`优化失败：${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        console.log('优化结果:', data);
        
        if (!data.success) {
            throw new Error(data.error || '优化失败');
        }
        
        return data.result;
    }

    optimizeWithRules(text) {
        let prompt = text;
        prompt = this.removeFillerWords(prompt);
        prompt = this.convertToFormalLanguage(prompt);
        prompt = this.addTechnicalContext(prompt);
        prompt = this.structurePrompt(prompt);
        return prompt;
    }

    removeFillerWords(text) {
        let cleanedText = text;
        this.fillerWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            cleanedText = cleanedText.replace(regex, '');
        });
        cleanedText = cleanedText.replace(/\s+/g, ' ').trim();
        return cleanedText;
    }

    convertToFormalLanguage(text) {
        let formalText = text;
        this.conversions.forEach(({ pattern, replacement }) => {
            formalText = formalText.replace(pattern, replacement);
        });
        return formalText;
    }

    addTechnicalContext(text) {
        let tags = [];
        let contextText = text;

        for (const [keyword, tagList] of Object.entries(this.techKeywords)) {
            if (text.includes(keyword)) {
                tags = [...tags, ...tagList];
            }
        }

        tags = [...new Set(tags)];

        if (tags.length > 0) {
            contextText += '\n\n相关技术栈：' + tags.join(', ');
        }

        return contextText;
    }

    structurePrompt(text) {
        let action = null;
        for (const { pattern, action: act } of this.actionPatterns) {
            if (pattern.test(text)) {
                action = act;
                break;
            }
        }

        if (action) {
            const sentences = text.split(/[.!?!\n]/).filter(s => s.trim());
            if (sentences.length > 1) {
                let structuredText = `${action}任务:\n`;
                sentences.forEach((sentence, index) => {
                    if (sentence.trim()) {
                        structuredText += `${index + 1}. ${sentence.trim()}\n`;
                    }
                });
                return structuredText;
            }
        }

        return text;
    }
}

class VoiceToPrompt {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.transcriptionText = '';
        this.lastTranscript = '';
        this.silenceTimer = null;
        this.debounceDelay = 1500;
        this.promptOptimizer = new PromptOptimizer();
        this.inputMode = 'voice';
        
        this.initElements();
        this.initSpeechRecognition();
        
        this.promptOptimizer.apiConfig.loadConfig().then(() => {
            this.initEventListeners();
            console.log('配置加载完成，初始化 UI');
        }).catch((error) => {
            console.error('配置加载失败:', error);
            this.initEventListeners();
        });
    }

    initElements() {
        this.recordBtn = document.getElementById('recordBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.optimizeBtn = document.getElementById('optimizeBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.transcriptionText = document.getElementById('transcriptionText');
        this.promptText = document.getElementById('promptText');
        this.statusIndicator = document.getElementById('statusIndicator');
        
        this.voiceModeBtn = document.getElementById('voiceModeBtn');
        this.manualModeBtn = document.getElementById('manualModeBtn');
        this.llmModeToggle = document.getElementById('llmModeToggle');
        
        this.apiStatus = document.getElementById('apiStatus');
        this.configBtn = document.getElementById('configBtn');
        this.configModal = document.getElementById('configModal');
        this.closeModal = document.getElementById('closeModal');
        this.testApiBtn = document.getElementById('testApiBtn');
        this.saveConfigBtn = document.getElementById('saveConfigBtn');
        
        this.apiBaseUrl = document.getElementById('apiBaseUrl');
        this.apiKey = document.getElementById('apiKey');
        this.apiModel = document.getElementById('apiModel');
        this.apiEndpoint = document.getElementById('apiEndpoint');
        this.systemPrompt = document.getElementById('systemPrompt');
    }

    initSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showBrowserNotSupported();
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'zh-CN';

        this.recognition.onstart = () => {
            this.isRecording = true;
            this.updateUIState('recording');
        };

        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                // 清除临时结果标记，只保留最终结果
                const currentValue = this.transcriptionText.value.replace(/\s*\[.*?\]$/, '');
                this.transcriptionText.value = currentValue + finalTranscript;
                this.lastTranscript = finalTranscript;
            }

            if (interimTranscript) {
                this.updateInterimDisplay(interimTranscript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                return;
            }
            this.handleError(event.error);
        };

        this.recognition.onend = () => {
            if (this.isRecording) {
                this.recognition.start();
            }
        };
    }

    initEventListeners() {
        this.recordBtn.addEventListener('click', () => this.toggleRecording());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.optimizeBtn.addEventListener('click', () => this.optimizePrompt());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        
        this.voiceModeBtn.addEventListener('click', () => this.switchToVoiceMode());
        this.manualModeBtn.addEventListener('click', () => this.switchToManualMode());
        
        this.configBtn.addEventListener('click', () => this.openConfigModal());
        this.closeModal.addEventListener('click', () => this.closeConfigModal());
        this.testApiBtn.addEventListener('click', () => this.testApiConnection());
        this.saveConfigBtn.addEventListener('click', () => this.saveConfig());
        
        this.configModal.addEventListener('click', (e) => {
            if (e.target === this.configModal) {
                this.closeConfigModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.configModal.classList.contains('show')) {
                this.closeConfigModal();
            }
        });
        
        this.updateApiStatus();
    }

    toggleRecording() {
        if (this.inputMode === 'manual') {
            alert('当前为手动输入模式，请直接在文本框中输入内容');
            this.transcriptionText.focus();
            return;
        }

        if (!this.recognition) {
            alert('您的浏览器不支持语音识别功能，请使用 Chrome 或 Edge 浏览器。');
            return;
        }

        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }

    switchToVoiceMode() {
        this.inputMode = 'voice';
        this.voiceModeBtn.classList.add('active');
        this.manualModeBtn.classList.remove('active');
        this.transcriptionText.placeholder = '点击下方"开始录音"按钮，通过语音输入内容；或切换到"手动"模式直接输入...';
        this.transcriptionText.removeAttribute('readonly');
        this.transcriptionText.style.cursor = 'text';
        console.log('切换到语音模式');
    }

    switchToManualMode() {
        if (this.isRecording) {
            this.stopRecording();
        }
        this.inputMode = 'manual';
        this.manualModeBtn.classList.add('active');
        this.voiceModeBtn.classList.remove('active');
        this.transcriptionText.placeholder = '请在这里直接输入您想要优化的内容...';
        this.transcriptionText.removeAttribute('readonly');
        this.transcriptionText.focus();
        this.transcriptionText.style.cursor = 'text';
        console.log('切换到手动模式');
    }

    startRecording() {
        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
        }
    }

    stopRecording() {
        this.isRecording = false;
        if (this.recognition) {
            this.recognition.stop();
        }
        this.updateUIState('idle');
    }

    updateUIState(state) {
        switch (state) {
            case 'recording':
                this.recordBtn.classList.add('recording');
                this.recordBtn.querySelector('.text').textContent = '停止录音';
                this.statusIndicator.textContent = '正在录音...';
                this.statusIndicator.classList.add('recording');
                break;
            case 'processing':
                this.statusIndicator.textContent = '优化中...';
                this.statusIndicator.classList.add('processing');
                this.optimizeBtn.disabled = true;
                this.optimizeBtn.querySelector('.text').textContent = '优化中...';
                break;
            case 'idle':
                this.recordBtn.classList.remove('recording');
                this.recordBtn.querySelector('.text').textContent = '开始录音';
                this.statusIndicator.textContent = '就绪';
                this.statusIndicator.classList.remove('recording', 'processing');
                this.optimizeBtn.disabled = false;
                this.optimizeBtn.querySelector('.text').textContent = '一键优化';
                break;
        }
    }

    updateInterimDisplay(interimText) {
        // 保留最终结果，只在末尾显示临时结果
        const finalText = this.transcriptionText.value.replace(/\s*\[.*?\]$/, '');
        const displayValue = finalText + ' [' + interimText + ']';
        this.transcriptionText.value = displayValue;
    }

    async optimizePrompt() {
        const text = this.transcriptionText.value.trim();
        if (!text) {
            alert('请先输入或录制语音内容');
            return;
        }

        this.updateUIState('processing');

        try {
            const useLLM = this.llmModeToggle && this.llmModeToggle.checked;
            
            let optimizedPrompt;
            if (useLLM) {
                optimizedPrompt = await this.promptOptimizer.optimizeWithLLM(text);
            } else {
                optimizedPrompt = this.promptOptimizer.optimizeWithRules(text);
            }
            
            this.promptText.value = optimizedPrompt;
        } catch (error) {
            console.error('优化失败:', error);
            alert('优化失败：' + error.message + '\n\n请检查：\n1. API 配置是否正确\n2. 网络连接是否正常\n3. 服务器是否正在运行');
        } finally {
            this.updateUIState('idle');
            this.showOptimizeSuccess();
        }
    }

    clearAll() {
        this.transcriptionText.value = '';
        this.promptText.value = '';
        this.lastTranscript = '';
    }

    async copyToClipboard() {
        const text = this.promptText.value;
        if (!text) {
            alert('没有可复制的内容');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            this.showCopySuccess();
        } catch (error) {
            console.error('Copy failed:', error);
            this.fallbackCopy(text);
        }
    }

    fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand('copy');
            this.showCopySuccess();
        } catch (error) {
            console.error('Fallback copy failed:', error);
            alert('复制失败，请手动复制');
        }
        
        document.body.removeChild(textarea);
    }

    showCopySuccess() {
        const originalText = this.copyBtn.querySelector('.text').textContent;
        this.copyBtn.querySelector('.text').textContent = '已复制!';
        this.copyBtn.style.background = 'var(--success-color)';
        this.copyBtn.style.borderColor = 'var(--success-color)';
        
        setTimeout(() => {
            this.copyBtn.querySelector('.text').textContent = originalText;
            this.copyBtn.style.background = '';
            this.copyBtn.style.borderColor = '';
        }, 2000);
    }

    showOptimizeSuccess() {
        const originalText = this.optimizeBtn.querySelector('.text').textContent;
        this.optimizeBtn.querySelector('.text').textContent = '优化完成!';
        this.optimizeBtn.style.background = 'var(--success-color)';
        this.optimizeBtn.style.borderColor = 'var(--success-color)';
        
        setTimeout(() => {
            this.optimizeBtn.querySelector('.text').textContent = originalText;
            this.optimizeBtn.style.background = '';
            this.optimizeBtn.style.borderColor = '';
        }, 2000);
    }

    showBrowserNotSupported() {
        this.transcriptionText.value = '您的浏览器不支持语音识别功能。\n\n建议使用以下浏览器：\n- Google Chrome\n- Microsoft Edge\n- Safari (iOS)\n\n请确保浏览器版本为最新版本。';
        this.recordBtn.disabled = true;
        this.recordBtn.style.opacity = '0.5';
        this.recordBtn.style.cursor = 'not-allowed';
    }

    handleError(error) {
        console.error('Recognition error:', error);
        let errorMessage = '语音识别出错';
        
        switch (error) {
            case 'not-allowed':
                errorMessage = '请允许麦克风访问权限';
                this.updateUIState('idle');
                break;
            case 'network':
                errorMessage = '网络连接错误，正在尝试重新连接...';
                // 网络错误时保持录音状态并尝试重新启动
                setTimeout(() => {
                    if (this.isRecording) {
                        try {
                            this.recognition.start();
                        } catch (e) {
                            console.error('Error restarting recognition:', e);
                            this.updateUIState('idle');
                            alert('网络连接错误，请检查网络后重试');
                        }
                    }
                }, 2000);
                return; // 不显示alert，避免打扰用户
            case 'audio-capture':
                errorMessage = '无法捕获音频，请检查麦克风';
                this.updateUIState('idle');
                break;
            default:
                this.updateUIState('idle');
        }

        alert(errorMessage);
    }

    updateApiStatus() {
        setTimeout(() => {
            const config = this.promptOptimizer.apiConfig.config;
            
            if (config && config.api && config.api.apiKey && config.api.baseUrl) {
                this.apiStatus.classList.add('configured');
                this.apiStatus.classList.remove('error');
                this.apiStatus.querySelector('.status-icon').textContent = '✅';
                this.apiStatus.querySelector('.status-text').textContent = 'API 已配置';
                console.log('API 状态：已配置');
            } else {
                this.apiStatus.classList.remove('configured', 'error');
                this.apiStatus.querySelector('.status-icon').textContent = '🔌';
                this.apiStatus.querySelector('.status-text').textContent = 'API 未配置';
                console.log('API 状态：未配置');
            }
        }, 500);
    }

    openConfigModal() {
        this.configModal.classList.add('show');
        this.loadConfigToForm();
    }

    closeConfigModal() {
        this.configModal.classList.remove('show');
    }

    loadConfigToForm() {
        const config = this.promptOptimizer.apiConfig.config;
        console.log('加载配置到表单:', config);
        
        this.apiBaseUrl.value = config?.api?.baseUrl || '';
        this.apiKey.value = config?.api?.apiKey || '';
        this.apiModel.value = config?.api?.model || '';
        this.apiEndpoint.value = config?.api?.endpoint || '';
        this.systemPrompt.value = config?.prompt?.systemPrompt || '';
    }

    async saveConfig() {
        const config = {
            api: {
                baseUrl: this.apiBaseUrl.value.trim(),
                apiKey: this.apiKey.value.trim(),
                model: this.apiModel.value.trim(),
                endpoint: this.apiEndpoint.value.trim(),
                timeout: 30000,
                maxRetries: 3
            },
            prompt: {
                systemPrompt: this.systemPrompt.value.trim(),
                temperature: 0.7,
                maxTokens: 1000
            }
        };

        this.promptOptimizer.apiConfig.saveConfig(config);
        this.updateApiStatus();
        this.closeConfigModal();
        alert('配置保存成功！');
    }

    async testApiConnection() {
        const testText = '测试连接';
        this.testApiBtn.disabled = true;
        this.testApiBtn.textContent = '测试中...';

        try {
            const tempConfig = {
                api: {
                    baseUrl: this.apiBaseUrl.value.trim(),
                    apiKey: this.apiKey.value.trim(),
                    model: this.apiModel.value.trim(),
                    endpoint: this.apiEndpoint.value.trim(),
                    timeout: 10000,
                    maxRetries: 1
                },
                prompt: {
                    systemPrompt: this.systemPrompt.value.trim(),
                    temperature: 0.7,
                    maxTokens: 100
                }
            };

            console.log('测试 API 配置:', tempConfig);

            const requestBody = {
                text: testText,
                config: {
                    baseUrl: tempConfig.api.baseUrl,
                    apiKey: tempConfig.api.apiKey,
                    model: tempConfig.api.model,
                    endpoint: tempConfig.api.endpoint,
                    systemPrompt: tempConfig.prompt.systemPrompt,
                    temperature: tempConfig.prompt.temperature,
                    maxTokens: tempConfig.prompt.maxTokens
                }
            };

            const response = await fetch('/api/optimize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`API 请求失败：${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || '优化失败');
            }
            
            alert('✅ API 连接测试成功！\n\n测试结果：' + data.result.substring(0, 100) + '...');
            console.log('API 测试成功，结果:', data.result);
        } catch (error) {
            console.error('API 测试失败:', error);
            alert('❌ API 连接测试失败：\n\n' + error.message + '\n\n请检查：\n1. API Key 是否正确\n2. Base URL 是否正确\n3. 模型名称是否正确\n4. 网络连接是否正常\n\n详细错误信息请查看浏览器控制台');
        } finally {
            this.testApiBtn.disabled = false;
            this.testApiBtn.textContent = '测试连接';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new VoiceToPrompt();
});
