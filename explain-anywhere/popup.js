const STORAGE_KEY = 'explain_anywhere_config';

const DEFAULT_CONFIG = {
  apiKey: 'demo_key',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o',
  style: 'detailed',
  maxContextLength: 2000
};

document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('apiKey');
  const baseUrlInput = document.getElementById('baseUrl');
  const modelSelect = document.getElementById('model');
  const styleSelect = document.getElementById('style');
  const saveBtn = document.getElementById('saveBtn');
  const deepseekBtn = document.getElementById('deepseekBtn');
  const openaiBtn = document.getElementById('openaiBtn');
  
  // 加载已保存的配置
  chrome.storage.sync.get(STORAGE_KEY, (result) => {
    const config = { ...DEFAULT_CONFIG, ...result[STORAGE_KEY] };
    apiKeyInput.value = config.apiKey === 'demo_key' ? '' : config.apiKey;
    baseUrlInput.value = config.baseUrl;
    modelSelect.value = config.model;
    styleSelect.value = config.style;
  });
  
  // DeepSeek 预设
  deepseekBtn.addEventListener('click', () => {
    baseUrlInput.value = 'https://api.deepseek.com/v1';
    modelSelect.value = 'deepseek-chat';
  });
  
  // OpenAI 预设
  openaiBtn.addEventListener('click', () => {
    baseUrlInput.value = 'https://api.openai.com/v1';
    modelSelect.value = 'gpt-4o';
  });
  
  // 保存配置
  saveBtn.addEventListener('click', () => {
    const config = {
      apiKey: apiKeyInput.value || 'demo_key',
      baseUrl: baseUrlInput.value || 'https://api.openai.com/v1',
      model: modelSelect.value,
      style: styleSelect.value,
      maxContextLength: 2000
    };
    
    chrome.storage.sync.set({ [STORAGE_KEY]: config }, () => {
      saveBtn.textContent = '已保存 ✔️';
      setTimeout(() => {
        saveBtn.textContent = '保存配置';
      }, 1500);
    });
  });
});
