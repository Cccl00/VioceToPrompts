const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;

// MIME 类型映射
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
    console.log(`${req.method} ${req.url}`);

    // 处理 API 请求
    if (req.url === '/api/optimize' && req.method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const data = JSON.parse(body);
                const result = await optimizePrompt(data.text, data.config);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, result }));
            } catch (error) {
                console.error('优化失败:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    error: error.message 
                }));
            }
        });
        return;
    }

    // 处理静态文件
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(__dirname, filePath);

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404);
                res.end('文件不存在');
            } else {
                res.writeHead(500);
                res.end('服务器错误');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

// 使用 SDK 调用大模型
async function optimizePrompt(text, config) {
    const { baseUrl, apiKey, model, endpoint, systemPrompt, temperature, maxTokens } = config;
    
    // 阿里云百炼 API 端点处理
    let fullEndpoint = endpoint || '/chat/completions';
    // 移除 baseUrl 末尾的斜杠，避免重复
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');
    // 确保 endpoint 以斜杠开头
    if (!fullEndpoint.startsWith('/')) {
        fullEndpoint = '/' + fullEndpoint;
    }
    const url = `${cleanBaseUrl}${fullEndpoint}`;
    
    const requestBody = {
        model: model,
        messages: [
            {
                role: 'system',
                content: systemPrompt
            },
            {
                role: 'user',
                content: `请优化以下编程需求，使其更加专业和结构化：\n\n${text}`
            }
        ],
        temperature: temperature || 0.7,
        max_tokens: maxTokens || 1000
    };

    console.log('调用大模型 API:', url);
    console.log('请求内容:', JSON.stringify(requestBody, null, 2));

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API 请求失败：${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('API 响应:', JSON.stringify(data, null, 2));

    const optimizedText = data.choices[0]?.message?.content || text;
    return optimizedText.trim();
}

server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}/`);
    console.log('按 Ctrl+C 停止服务器');
});
