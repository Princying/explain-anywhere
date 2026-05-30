chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'explain') {
    handleExplainRequest(request, sendResponse);
    return true;
  }
});

async function handleExplainRequest(request, sendResponse) {
  const { config, messages } = request;
  
  if (config.apiKey === 'demo_key') {
    sendResponse({
      demo: true,
      content: `这是一个演示模式的响应！

**功能说明：**
- 你看到的这段文字是因为你还没有配置真实的 API Key
- 点击扩展图标打开配置面板
- 填入你的 OpenAI / DeepSeek / Claude 等 API Key
- 配置正确后即可看到真实的 AI 解释

**支持的功能：**
1. 划词显示浮标
2. 气泡式解释
3. Markdown 渲染
4. 多轮对话
5. 复制结果
6. 拖动气泡位置

快去配置吧！🎉`
    });
    return;
  }
  
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: false
      })
    });
    
    if (!response.ok) {
      let errorMsg = '';
      try {
        const errorData = await response.json();
        if (errorData.error?.message) {
          errorMsg = errorData.error.message;
          if (errorMsg.includes('Insufficient Balance')) {
            errorMsg = '账户余额不足，请充值后再试';
          } else if (errorMsg.includes('Invalid Authentication')) {
            errorMsg = 'API Key 无效，请检查';
          } else if (errorMsg.includes('model_not_found')) {
            errorMsg = '模型名称无效，请检查';
          }
        }
      } catch (e) {
        errorMsg = await response.text();
      }
      sendResponse({ error: `API 错误 [${response.status}]: ${errorMsg}` });
      return;
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '无响应内容';
    sendResponse({ success: true, content });
    
  } catch (e) {
    sendResponse({ error: `请求出错: ${e.message}` });
  }
}
