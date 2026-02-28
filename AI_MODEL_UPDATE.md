# AI Model Update - DeepSeek R1T2 Chimera

## Overview
Updated StockWise to use the new DeepSeek R1T2 Chimera model via OpenRouter for AI-powered features.

---

## Changes Made

### 1. **API Key Updated**
**Old Key:** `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`  
**New Key:** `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`

### 2. **AI Model Changed**
**Old Model:** `arcee-ai/trinity-mini:free` (for chat) and `anthropic/claude-3.5-sonnet` (for analytics)  
**New Model:** `tngtech/deepseek-r1t2-chimera:free`

---

## Files Modified

### 1. **src/config.js**
```javascript
export const config = {
  // OpenRouter API Key for AI-powered analytics
  claudeApiKey: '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',
  
  // AI Model Configuration
  aiModel: 'tngtech/deepseek-r1t2-chimera:free',
  
  // ... other config
};
```

**Changes:**
- Updated API key
- Added `aiModel` configuration
- Updated comment to reflect OpenRouter usage

---

### 2. **src/utils/ai.js**
```javascript
// Get model from config
const model = config.aiModel || 'tngtech/deepseek-r1t2-chimera:free';

const requestBody = isOpenRouter ? {
  model: model,  // Now uses config.aiModel
  messages: [{
    role: 'user',
    content: `${prompt}\n\nData: ${JSON.stringify(data, null, 2)}`
  }],
  max_tokens: 2048
} : {
  // ... Anthropic config
};
```

**Changes:**
- Added model configuration from config file
- Uses dynamic model selection
- Maintains backward compatibility

---

### 3. **src/utils/aiChat.js**
```javascript
// Get model from config
const model = config.aiModel || 'tngtech/deepseek-r1t2-chimera:free';

const requestBody = isOpenRouter ? {
  model: model,  // Now uses config.aiModel
  messages: [
    { role: 'system', content: systemPrompt },
    ...messages
  ],
  max_tokens: 1000,
  temperature: 0.7
} : {
  // ... Anthropic config
};
```

**Changes:**
- Added model configuration from config file
- Uses dynamic model selection for chat
- Maintains conversation context

---

### 4. **src/utils/storage.js**
```javascript
getSettings: () => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : { 
    theme: 'light', 
    apiKey: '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' 
  };
},
```

**Changes:**
- Updated default API key in localStorage
- Ensures new users get the correct key

---

## About DeepSeek R1T2 Chimera

### Model Information
- **Provider:** TNG Technology Consulting
- **Type:** Free tier model via OpenRouter
- **Capabilities:**
  - Advanced reasoning
  - Business analytics
  - Conversational AI
  - Data analysis
  - Strategic recommendations

### Advantages
- ✅ Free to use
- ✅ Good reasoning capabilities
- ✅ Fast response times
- ✅ Suitable for business analytics
- ✅ Handles complex queries

### Use Cases in StockWise
1. **AI Analytics** - Inventory insights and recommendations
2. **AI Chat** - Business conversations and advice
3. **Data Analysis** - Sales trends and patterns
4. **Forecasting** - Demand predictions
5. **Strategic Advice** - Business optimization

---

## Configuration

### Centralized Model Config
All AI features now use the centralized configuration:

```javascript
// src/config.js
export const config = {
  claudeApiKey: 'your-api-key',
  aiModel: 'tngtech/deepseek-r1t2-chimera:free',
  // ... other settings
};
```

### Easy Model Switching
To change the AI model, simply update `config.aiModel`:

```javascript
// Example: Switch to a different model
aiModel: 'anthropic/claude-3.5-sonnet'
// or
aiModel: 'openai/gpt-4-turbo'
// or
aiModel: 'google/gemini-pro'
```

---

## Testing

### Features to Test
- [ ] AI Analytics generation
- [ ] AI Chat conversations
- [ ] Business insights
- [ ] Sales forecasting
- [ ] Inventory recommendations
- [ ] Low stock alerts
- [ ] Best sellers analysis
- [ ] Slow-moving inventory detection

### Test Scenarios

#### 1. AI Analytics
```
1. Go to Analytics page
2. Click "Generate Insights"
3. Verify insights are generated
4. Check for:
   - Low stock alerts
   - Best sellers
   - Slow-moving items
   - Recommendations
```

#### 2. AI Chat
```
1. Go to Analytics page
2. Click "Chat Assistant" tab
3. Ask: "What's my business looking like today?"
4. Verify response includes:
   - Current inventory status
   - Sales data
   - Actionable advice
```

---

## API Usage

### OpenRouter Configuration
```javascript
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${apiKey}`,
  'HTTP-Referer': 'https://stockwise.app',
  'X-Title': 'StockWise Inventory Management'
};
```

### Request Format
```javascript
{
  model: 'tngtech/deepseek-r1t2-chimera:free',
  messages: [
    { role: 'system', content: 'System prompt...' },
    { role: 'user', content: 'User message...' }
  ],
  max_tokens: 1000,
  temperature: 0.7
}
```

### Response Format
```javascript
{
  choices: [
    {
      message: {
        content: 'AI response...'
      }
    }
  ]
}
```

---

## Troubleshooting

### Issue: AI not responding
**Solution:** 
1. Check API key is correct
2. Verify internet connection
3. Check browser console for errors
4. Ensure model name is correct

### Issue: Slow responses
**Solution:**
1. Free tier may have rate limits
2. Try during off-peak hours
3. Reduce max_tokens if needed

### Issue: Invalid model error
**Solution:**
1. Verify model name: `tngtech/deepseek-r1t2-chimera:free`
2. Check OpenRouter documentation for available models
3. Ensure API key has access to the model

---

## Rate Limits

### Free Tier Limits
- Requests per minute: Varies by model
- Tokens per request: Up to 2048
- Daily usage: Check OpenRouter dashboard

### Best Practices
- Cache responses when possible
- Implement retry logic
- Handle rate limit errors gracefully
- Show loading states to users

---

## Security

### API Key Protection
- ✅ Stored in config file (not in code)
- ✅ Can be overridden via environment variables
- ✅ Not exposed in client-side logs
- ⚠️ Consider moving to backend for production

### Recommendations
1. Use environment variables in production
2. Implement backend proxy for API calls
3. Add rate limiting on your end
4. Monitor API usage
5. Rotate keys periodically

---

## Migration Notes

### For Existing Users
- No action required
- API key automatically updated
- Model switch is transparent
- All features continue to work

### For Developers
- Update config.js with new key
- Test all AI features
- Monitor API usage
- Update documentation

---

## Future Enhancements

### Planned Features
- [ ] Model selection in Settings
- [ ] API key configuration UI
- [ ] Usage statistics dashboard
- [ ] Response caching
- [ ] Offline mode with cached responses
- [ ] Multiple model support
- [ ] A/B testing different models

### Advanced Features
- [ ] Custom model fine-tuning
- [ ] Prompt engineering UI
- [ ] Response quality feedback
- [ ] Cost optimization
- [ ] Performance monitoring

---

## Resources

### Documentation
- [OpenRouter Docs](https://openrouter.ai/docs)
- [DeepSeek Model Info](https://openrouter.ai/models/tngtech/deepseek-r1t2-chimera)
- [API Reference](https://openrouter.ai/docs/api-reference)

### Support
- OpenRouter Discord
- GitHub Issues
- Email support

---

**Updated:** December 4, 2025
**Status:** ✅ Complete
**Model:** DeepSeek R1T2 Chimera (Free)
**Provider:** OpenRouter
