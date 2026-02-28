import config from '../config';

// AI Analytics using Claude API (via OpenRouter or direct)
export const analyzeWithAI = async (apiKey, prompt, data) => {
  // Use provided API key or fall back to config
  const key = apiKey || config.claudeApiKey;
  
  if (!key) {
    throw new Error('API key not configured');
  }

  // Detect if using OpenRouter (key starts with sk-or-v1-)
  const isOpenRouter = key.startsWith('sk-or-v1-');
  const apiUrl = isOpenRouter 
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.anthropic.com/v1/messages';

  // Get model from config
  const model = config.aiModel || 'tngtech/deepseek-r1t2-chimera:free';

  try {
    const requestBody = isOpenRouter ? {
      model: model,
      messages: [{
        role: 'user',
        content: `${prompt}\n\nData: ${JSON.stringify(data, null, 2)}`
      }],
      max_tokens: 2048
    } : {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `${prompt}\n\nData: ${JSON.stringify(data, null, 2)}`
      }]
    };

    const headers = isOpenRouter ? {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': 'https://stockwise.app',
      'X-Title': 'StockWise Inventory Management'
    } : {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01'
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const result = await response.json();
    
    // Handle different response formats
    if (isOpenRouter) {
      return result.choices[0].message.content;
    } else {
      return result.content[0].text;
    }
  } catch (error) {
    console.error('AI Analysis Error:', error);
    throw error;
  }
};

export const getAIInsights = async (apiKey, products, sales) => {
  const prompt = `You are an expert inventory management analyst. Analyze the following business data and provide actionable insights:

1. Identify low stock items that need reordering
2. Recommend optimal reorder quantities based on sales velocity
3. Identify best-selling products
4. Detect slow-moving inventory
5. Analyze sales trends and patterns
6. Provide demand forecasting
7. Suggest profitability improvements
8. Give specific, actionable recommendations

Format your response as JSON with these keys:
{
  "lowStockAlerts": [{"productName": "", "currentStock": 0, "recommendedOrder": 0, "reasoning": ""}],
  "bestSellers": [{"productName": "", "totalSold": 0, "revenue": 0}],
  "slowMoving": [{"productName": "", "daysInStock": 0, "recommendation": ""}],
  "trends": {"summary": "", "patterns": []},
  "forecast": {"nextWeek": "", "nextMonth": ""},
  "recommendations": [""],
  "summary": ""
}`;

  const analysisData = {
    products: products.map(p => ({
      name: p.name,
      category: p.category,
      quantity: p.quantity,
      price: p.price,
      cost: p.cost,
      reorderLevel: p.reorder_level,
      createdAt: p.created_at
    })),
    sales: sales.map(s => ({
      productId: s.product_id,
      quantity: s.quantity_sold,
      revenue: s.sale_price * s.quantity_sold,
      timestamp: s.timestamp
    })),
    totalProducts: products.length,
    totalSales: sales.length
  };

  const result = await analyzeWithAI(apiKey, prompt, analysisData);
  
  try {
    // Extract JSON from response
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON response');
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return {
      lowStockAlerts: [],
      bestSellers: [],
      slowMoving: [],
      trends: { summary: 'Unable to analyze trends', patterns: [] },
      forecast: { nextWeek: 'N/A', nextMonth: 'N/A' },
      recommendations: ['Unable to generate recommendations'],
      summary: result
    };
  }
};
