// Configuration file for API keys and settings
export const config = {
  // OpenRouter API Key for AI-powered analytics
  claudeApiKey: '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',
  
  // AI Model Configuration
  aiModel: 'tngtech/deepseek-r1t2-chimera:free',
  
  // Backend API URL
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  
  // App settings
  appName: 'StockWise',
  version: '1.0.0',
};

export default config;
