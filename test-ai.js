// Test Claude API connection via OpenRouter
const API_KEY = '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';

async function testClaudeAPI() {
  console.log('🧪 Testing Claude API connection via OpenRouter...\n');
  
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'HTTP-Referer': 'https://stockwise.app',
        'X-Title': 'StockWise Inventory Management'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [{
          role: 'user',
          content: 'Say "Hello from StockWise!" if you can read this.'
        }],
        max_tokens: 100
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ API Error:', error);
      console.log('\n💡 Status:', response.status);
      return;
    }

    const result = await response.json();
    console.log('✅ API Connection Successful!');
    console.log('📝 Response:', result.choices[0].message.content);
    console.log('\n🎉 Claude API via OpenRouter is working correctly!');
    console.log('✨ AI-powered analytics are ready to use in StockWise!');
    
  } catch (error) {
    console.error('❌ Connection Error:', error.message);
    console.log('\n💡 Possible issues:');
    console.log('1. Check internet connection');
    console.log('2. Verify API key is correct');
    console.log('3. Check if API endpoint is accessible');
  }
}

testClaudeAPI();
