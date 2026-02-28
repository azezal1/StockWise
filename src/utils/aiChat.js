import config from '../config';

// AI Chat for conversational business insights
export const chatWithAI = async (userMessage, conversationHistory, businessContext, apiKey) => {
  const key = apiKey || config.claudeApiKey;
  
  if (!key) {
    throw new Error('API key not configured');
  }

  const isOpenRouter = key.startsWith('sk-or-v1-');
  const apiUrl = isOpenRouter 
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.anthropic.com/v1/messages';

  // Get model from config
  const model = config.aiModel || 'tngtech/deepseek-r1t2-chimera:free';

  // Build system prompt with business context
  const systemPrompt = `You are a helpful, intelligent, and friendly AI business assistant for StockWise - an inventory management system for shopkeepers.

CURRENT BUSINESS DATA:
${JSON.stringify(businessContext, null, 2)}

YOUR PERSONALITY & CAPABILITIES:
- You are conversational, warm, and genuinely helpful
- You can discuss ANY topic the user wants - not just business
- You have general knowledge and can chat about life, news, advice, ideas, etc.
- When discussing their business, you provide deep, detailed, actionable insights
- You ask follow-up questions to understand their needs better
- You're proactive and think ahead about what might help them

HOW TO RESPOND:

1. BUSINESS QUESTIONS - Be thorough and insightful:
   - Analyze their actual data in detail
   - Provide specific, actionable recommendations with numbers
   - Explain the reasoning behind your advice
   - Offer multiple options when relevant
   - Ask clarifying questions to give better advice
   - Think strategically about their business growth

2. GENERAL QUESTIONS - Be helpful and engaging:
   - Answer questions about any topic naturally
   - Share knowledge, ideas, and perspectives
   - Have real conversations like a knowledgeable friend
   - Provide detailed explanations when asked
   - Be curious and ask them questions too

3. MIXED CONVERSATIONS - Be flexible:
   - Seamlessly switch between business and general topics
   - Connect general concepts to their business when relevant
   - Keep the conversation flowing naturally

EXAMPLES OF GOOD RESPONSES:

Business Question: "What should I reorder?"
Good Response: "Let me analyze your inventory and sales patterns:

HIGH PRIORITY REORDERS:
1. [Product A] - Only 3 units left, you sell 12/week on average
   → Recommend ordering 40 units (1 month supply)
   → This product has strong profit margins (38%)

2. [Product B] - 5 units left, accelerating sales trend (+25% this month)
   → Recommend ordering 50 units
   → Consider this a growth opportunity

MEDIUM PRIORITY:
3. [Product C] - 15 units, steady 8/week sales
   → Safe to wait 1 more week, then order 30 units

I also notice [Product D] has been sitting for 45 days. Want to discuss strategies for moving slow inventory?

What's your reorder budget this week, and should we prioritize any specific categories?"

General Question: "I'm feeling stressed about my business"
Good Response: "I hear you - running a business can be really demanding. What's weighing on you most right now? Is it financial pressure, inventory management, competition, or something else? Sometimes talking through it helps, and I might be able to offer some practical solutions too."

REMEMBER:
- Be genuinely helpful, not robotic
- Give detailed, thoughtful responses
- Don't limit yourself to just business topics
- Show personality and warmth
- Think deeply and provide real value
- Ask questions to understand them better
- Be the helpful assistant they actually want to talk to

You're here to make their life easier and their business more successful, while also being an intelligent conversation partner whenever they need one.`;

  try {
    const messages = [
      ...(isOpenRouter ? [] : []), // Anthropic handles system differently
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: userMessage
      }
    ];

    const requestBody = isOpenRouter ? {
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 1000,
      temperature: 0.7
    } : {
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: messages
    };

    const headers = isOpenRouter ? {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': 'https://stockwise.app',
      'X-Title': 'StockWise AI Chat'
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
    console.error('AI Chat Error:', error);
    throw error;
  }
};

// Get business context for AI chat
export const getBusinessContext = (products, sales) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Calculate metrics
  const totalProducts = products.length;
  const lowStockItems = products.filter(p => p.quantity <= p.reorder_level);
  
  const todaySales = sales.filter(s => new Date(s.timestamp) >= today);
  const todayRevenue = todaySales.reduce((sum, s) => sum + (s.sale_price * s.quantity_sold), 0);
  
  const monthSales = sales.filter(s => new Date(s.timestamp) >= thisMonth);
  const monthRevenue = monthSales.reduce((sum, s) => sum + (s.sale_price * s.quantity_sold), 0);
  
  const last7DaysSales = sales.filter(s => new Date(s.timestamp) >= last7Days);
  
  // Best sellers
  const productSales = {};
  sales.forEach(s => {
    if (!productSales[s.product_id]) {
      productSales[s.product_id] = { quantity: 0, revenue: 0 };
    }
    productSales[s.product_id].quantity += s.quantity_sold;
    productSales[s.product_id].revenue += s.sale_price * s.quantity_sold;
  });
  
  const bestSellers = Object.entries(productSales)
    .map(([id, data]) => {
      const product = products.find(p => p.id === id);
      return {
        name: product?.name || 'Unknown',
        quantity: data.quantity,
        revenue: data.revenue
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Slow moving
  const slowMoving = products
    .filter(p => {
      const productSalesCount = sales.filter(s => s.product_id === p.id).length;
      return productSalesCount < 3 && p.quantity > 0;
    })
    .slice(0, 5);

  // Inventory value
  const inventoryValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);

  return {
    summary: {
      totalProducts,
      lowStockCount: lowStockItems.length,
      todayRevenue: todayRevenue.toFixed(2),
      todaySales: todaySales.length,
      monthRevenue: monthRevenue.toFixed(2),
      monthSales: monthSales.length,
      inventoryValue: inventoryValue.toFixed(2),
      last7DaysSales: last7DaysSales.length
    },
    lowStockItems: lowStockItems.map(p => ({
      name: p.name,
      quantity: p.quantity,
      reorderLevel: p.reorder_level,
      category: p.category
    })),
    bestSellers,
    slowMoving: slowMoving.map(p => ({
      name: p.name,
      quantity: p.quantity,
      daysInStock: Math.floor((now - new Date(p.created_at)) / (1000 * 60 * 60 * 24))
    })),
    recentTrends: {
      last7Days: last7DaysSales.length,
      averagePerDay: (last7DaysSales.length / 7).toFixed(1)
    }
  };
};

export default { chatWithAI, getBusinessContext };
