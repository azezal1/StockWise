import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Minimize2, Maximize2, Trash2, Loader } from 'lucide-react';
import { chatWithAI, getBusinessContext } from '../utils/aiChat';
import './AIChat.css';

const AIChat = ({ products, sales, apiKey, isMinimized, onToggleMinimize }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your StockWise AI assistant. 👋\n\nI'm here to help you with your business AND chat about anything else on your mind!\n\n💼 **For Business:**\n• Analyze your inventory and sales\n• Suggest what to reorder and when\n• Help increase profits and reduce waste\n• Provide strategic advice\n\n💬 **For Everything Else:**\n• Answer questions about any topic\n• Discuss ideas and strategies\n• Offer advice and perspectives\n• Just have a friendly conversation\n\n**Try asking:**\n• \"What's my business looking like today?\"\n• \"What should I reorder this week?\"\n• \"How can I increase my profit?\"\n• Or anything else you're curious about!\n\nWhat would you like to talk about?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickQuestions = [
    "What's my business looking like today?",
    "What should I reorder this week?",
    "How can I increase my profit?",
    "What's not selling well?",
    "Give me business advice",
    "Help me solve a problem"
  ];

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || loading) return;

    const userMessage = messageText.trim();
    setInput('');
    
    // Add user message
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Get business context
      const context = getBusinessContext(products, sales);
      
      // Get conversation history (last 10 messages)
      const conversationHistory = newMessages.slice(-10);
      
      // Call AI
      const response = await chatWithAI(userMessage, conversationHistory, context, apiKey);
      
      // Add AI response
      setMessages([...newMessages, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Sorry, I encountered an error: ${error.message}. Please try again or check your API key in Settings.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    handleSend(question);
  };

  const handleClearChat = () => {
    if (confirm('Clear all chat messages?')) {
      setMessages([
        {
          role: 'assistant',
          content: "Chat cleared! How can I help you today?"
        }
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`ai-chat-container ${isMinimized ? 'minimized' : ''}`}>
      <div className="chat-header">
        <div className="chat-header-left">
          <MessageCircle size={20} />
          <span>AI Assistant</span>
        </div>
        <div className="chat-header-actions">
          <button className="chat-btn" onClick={handleClearChat} title="Clear chat">
            <Trash2 size={16} />
          </button>
          <button className="chat-btn" onClick={onToggleMinimize} title={isMinimized ? "Maximize" : "Minimize"}>
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role}`}>
                <div className="message-content">
                  {msg.content.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < msg.content.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="chat-message assistant">
                <div className="message-content loading">
                  <Loader size={16} className="spinner" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="quick-questions">
              <div className="quick-questions-label">Quick questions:</div>
              <div className="quick-questions-grid">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    className="quick-question-btn"
                    onClick={() => handleQuickQuestion(q)}
                    disabled={loading}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chat-input-container">
            <textarea
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your business..."
              rows="2"
              disabled={loading}
            />
            <button
              className="chat-send-btn"
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
            >
              <Send size={20} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AIChat;
