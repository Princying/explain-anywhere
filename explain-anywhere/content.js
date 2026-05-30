const STORAGE_KEY = 'explain_anywhere_config';

const DEFAULT_CONFIG = {
  apiKey: 'demo_key',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o',
  style: 'detailed',
  maxContextLength: 2000
};

let currentConfig = { ...DEFAULT_CONFIG };
let floatButton = null;
let bubble = null;
let hideTimer = null;
let selectedText = '';
let selectedContext = '';
let conversationHistory = [];

// 加载配置
chrome.storage.sync.get(STORAGE_KEY, (result) => {
  if (result[STORAGE_KEY]) {
    currentConfig = { ...DEFAULT_CONFIG, ...result[STORAGE_KEY] };
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes[STORAGE_KEY]) {
    currentConfig = { ...DEFAULT_CONFIG, ...changes[STORAGE_KEY].newValue };
  }
});

function isInInputElement(node) {
  if (!node) return false;
  const tagName = node.tagName?.toLowerCase();
  if (['input', 'textarea'].includes(tagName)) return true;
  if (node.isContentEditable) return true;
  return false;
}

function getSelectionContext(range) {
  let current = range.commonAncestorContainer;
  while (current && current.nodeType === Node.TEXT_NODE) {
    current = current.parentNode;
  }
  
  let paragraph = current;
  while (paragraph && ['p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].indexOf(paragraph.tagName?.toLowerCase()) === -1) {
    paragraph = paragraph.parentNode;
    if (!paragraph || paragraph === document.body) break;
  }
  
  if (paragraph) {
    let text = paragraph.textContent || '';
    if (text.length > currentConfig.maxContextLength) {
      text = text.slice(0, currentConfig.maxContextLength) + '...';
    }
    return text;
  }
  return '';
}

function showFloatButton() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    hideFloatButton();
    return;
  }
  
  const range = selection.getRangeAt(0);
  selectedText = selection.toString().trim();
  
  if (selectedText.length < 2) {
    hideFloatButton();
    return;
  }
  
  if (isInInputElement(range.commonAncestorContainer) || 
      isInInputElement(range.startContainer) || 
      isInInputElement(range.endContainer)) {
    hideFloatButton();
    return;
  }
  
  selectedContext = getSelectionContext(range);
  
  if (!floatButton) {
    createFloatButton();
  }
  
  const rect = range.getBoundingClientRect();
  floatButton.style.left = `${rect.right + window.scrollX + 8}px`;
  floatButton.style.top = `${rect.top + window.scrollY - 8}px`;
  floatButton.style.display = 'block';
}

function hideFloatButton() {
  if (floatButton) {
    floatButton.style.display = 'none';
  }
}

function createFloatButton() {
  floatButton = document.createElement('div');
  floatButton.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  `;
  floatButton.style.cssText = `
    position: absolute;
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 2147483647;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    transition: transform 0.2s, box-shadow 0.2s;
  `;
  
  floatButton.addEventListener('mouseenter', () => {
    floatButton.style.transform = 'scale(1.1)';
    floatButton.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
    clearTimeout(hideTimer);
  });
  
  floatButton.addEventListener('mouseleave', () => {
    floatButton.style.transform = 'scale(1)';
    floatButton.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
    startHideTimer();
  });
  
  floatButton.addEventListener('click', () => {
    hideFloatButton();
    showBubble();
  });
  
  document.body.appendChild(floatButton);
}

function startHideTimer() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    hideFloatButton();
  }, 200);
}

function showBubble() {
  if (bubble) {
    bubble.remove();
  }
  conversationHistory = [];
  createBubble();
  requestExplain(selectedText, selectedContext);
}

function createBubble() {
  const shadowHost = document.createElement('div');
  shadowHost.style.cssText = 'all: initial;';
  const shadow = shadowHost.attachShadow({ mode: 'open' });
  
  bubble = shadowHost;
  
  const style = document.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; }
    .bubble-container {
      position: fixed;
      width: 360px;
      max-height: 480px;
      background: rgba(30, 30, 40, 0.95);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .bubble-header {
      padding: 12px 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: move;
      user-select: none;
    }
    .bubble-title {
      color: white;
      font-size: 14px;
      font-weight: 600;
    }
    .bubble-actions {
      display: flex;
      gap: 8px;
    }
    .bubble-btn {
      width: 28px;
      height: 28px;
      border: none;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      transition: background 0.2s;
    }
    .bubble-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }
    .bubble-content {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      color: #e5e5e5;
      font-size: 14px;
      line-height: 1.6;
      min-height: 120px;
      max-height: 300px;
    }
    .bubble-content::-webkit-scrollbar { width: 6px; }
    .bubble-content::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
    .bubble-content::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 3px; }
    .bubble-content p { margin: 8px 0; }
    .bubble-content code {
      background: rgba(255, 255, 255, 0.1);
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Fira Code', monospace;
      font-size: 13px;
    }
    .bubble-content pre {
      background: rgba(0, 0, 0, 0.3);
      padding: 12px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 12px 0;
    }
    .bubble-content pre code { background: none; padding: 0; }
    .bubble-footer {
      padding: 12px 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      gap: 8px;
    }
    .bubble-input {
      flex: 1;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 10px;
      padding: 10px 14px;
      color: #e5e5e5;
      font-size: 14px;
      outline: none;
      transition: border 0.2s;
    }
    .bubble-input:focus { border-color: #667eea; }
    .bubble-input::placeholder { color: rgba(255, 255, 255, 0.4); }
    .bubble-send {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      transition: transform 0.2s;
    }
    .bubble-send:hover { transform: scale(1.05); }
    .loading { display: flex; gap: 4px; align-items: center; }
    .loading-dot {
      width: 8px;
      height: 8px;
      background: #667eea;
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out both;
    }
    .loading-dot:nth-child(1) { animation-delay: -0.32s; }
    .loading-dot:nth-child(2) { animation-delay: -0.16s; }
    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }
  `;
  shadow.appendChild(style);
  
  const container = document.createElement('div');
  container.className = 'bubble-container';
  container.innerHTML = `
    <div class="bubble-header">
      <span class="bubble-title">AI 解释</span>
      <div class="bubble-actions">
        <button class="bubble-btn" id="copyBtn" title="复制">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
        <button class="bubble-btn" id="closeBtn" title="关闭">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
    <div class="bubble-content" id="content"></div>
    <div class="bubble-footer">
      <input type="text" class="bubble-input" id="input" placeholder="继续追问..." />
      <button class="bubble-send" id="sendBtn">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </div>
  `;
  
  shadow.appendChild(container);
  
  const contentDiv = container.querySelector('#content');
  const input = container.querySelector('#input');
  const sendBtn = container.querySelector('#sendBtn');
  const closeBtn = container.querySelector('#closeBtn');
  const copyBtn = container.querySelector('#copyBtn');
  const header = container.querySelector('.bubble-header');
  
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  
  header.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragOffsetX = e.clientX - container.offsetLeft;
    dragOffsetY = e.clientY - container.offsetTop;
    container.style.transition = 'none';
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    container.style.left = `${e.clientX - dragOffsetX}px`;
    container.style.top = `${e.clientY - dragOffsetY}px`;
  });
  
  document.addEventListener('mouseup', () => {
    isDragging = false;
    container.style.transition = 'box-shadow 0.2s';
  });
  
  closeBtn.addEventListener('click', () => {
    shadowHost.remove();
    bubble = null;
  });
  
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(contentDiv.textContent || '');
  });
  
  const sendMessage = () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    requestFollowUp(text);
  };
  
  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
  
  const selection = window.getSelection();
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  container.style.left = `${Math.min(rect.right + 8, window.innerWidth - 380)}px`;
  container.style.top = `${Math.max(rect.top - 8, 20)}px`;
  
  document.body.appendChild(shadowHost);
}

function renderMarkdown(text) {
  return text
    .replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`)
    .replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, (_, text) => `<strong>${text}</strong>`)
    .replace(/\*([^*]+)\*/g, (_, text) => `<em>${text}</em>`)
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (match) => {
      if (match.startsWith('<') || match.endsWith('>')) return match;
      return `<p>${match}</p>`;
    });
}

async function requestExplain(text, context) {
  const contentDiv = bubble.shadowRoot.querySelector('#content');
  contentDiv.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <div style="font-size: 14px; color: #888; margin-bottom: 12px;">正在思考中...</div>
      <div class="loading" style="justify-content: center;">
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
      </div>
    </div>
  `;
  
  let prompt = '';
  switch (currentConfig.style) {
    case 'simple': prompt = '请用简洁的语言解释：'; break;
    case 'detailed': prompt = '请详细解释：'; break;
    case 'beginner': prompt = '请用通俗易懂的小白话解释：'; break;
  }
  
  let userContent = text;
  if (text.length > 500) {
    userContent = text.slice(0, 500) + '\n...（内容过长已截断）';
  }
  
  if (context) {
    userContent = `上下文：${context}\n\n需要解释的内容：${userContent}`;
  }
  
  conversationHistory = [
    { role: 'system', content: prompt },
    { role: 'user', content: userContent }
  ];
  
  await sendRequest(contentDiv);
}

async function requestFollowUp(text) {
  const contentDiv = bubble.shadowRoot.querySelector('#content');
  conversationHistory.push({ role: 'user', content: text });
  contentDiv.innerHTML += `<p><strong>你：</strong>${text}</p>`;
  contentDiv.innerHTML += '<div class="loading"><div class="loading-dot"></div><div class="loading-dot"></div><div class="loading-dot"></div></div>';
  await sendRequest(contentDiv);
}

async function sendRequest(contentDiv) {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'explain',
      config: currentConfig,
      messages: conversationHistory
    });
    
    if (response.error) {
      contentDiv.innerHTML = `<p>错误：${response.error}</p>`;
      return;
    }
    
    if (response.demo) {
      contentDiv.innerHTML = renderMarkdown(response.content);
      conversationHistory.push({ role: 'assistant', content: response.content });
      return;
    }
    
    if (response.success) {
      contentDiv.innerHTML = renderMarkdown(response.content);
      conversationHistory.push({ role: 'assistant', content: response.content });
    }
  } catch (e) {
    contentDiv.innerHTML = `<p>错误：${e.message || '请刷新页面后重试'}</p>`;
  }
}

document.addEventListener('selectionchange', () => {
  clearTimeout(hideTimer);
  setTimeout(showFloatButton, 100);
});

document.addEventListener('mousedown', (e) => {
  if (!floatButton?.contains(e.target) && !bubble?.shadowRoot?.host?.contains(e.target)) {
    startHideTimer();
  }
});
