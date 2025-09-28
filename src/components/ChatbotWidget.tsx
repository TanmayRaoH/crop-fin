// src/components/ChatbotWidget.tsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// Define the structure for a chat message
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// Define props interface for flexibility
interface ChatbotWidgetProps {
  apiKey?: string;
  model?: string;
  endpoint?: string;
  title?: string;
  showApiKeyInput?: boolean;
}

const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({ 
  apiKey: propApiKey, 
  model = 'x-ai/grok-4-fast:free',
  endpoint = 'https://openrouter.ai/api/v1/chat/completions',
  title = 'AI Assistant',
  showApiKeyInput = true
}) => {
  // State variables
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  // Effect to load API key from props, local storage, or default
  useEffect(() => {
    if (propApiKey) {
      // Use prop API key if provided
      setApiKey(propApiKey);
      localStorage.setItem('openai_api_key', propApiKey);
    } else {
      // Check localStorage first, then use default
      const storedApiKey = localStorage.getItem('openai_api_key');
      if (storedApiKey) {
        setApiKey(storedApiKey);
      } else {
        // Set the default API key
        const defaultApiKey = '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';
        setApiKey(defaultApiKey);
        localStorage.setItem('openai_api_key', defaultApiKey);
      }
    }
  }, [propApiKey]);

  // Effect to scroll to the bottom of the messages list when a new message is added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
  };

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('openai_api_key', apiKey);
      alert('API Key saved successfully!');
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: userInput }];
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    try {
      // Use configurable endpoint and model from props
      const response = await axios.post(
        endpoint,
        {
          model: model,
          messages: newMessages,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            // Optional but recommended headers for OpenRouter
            'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : '',
            'X-Title': typeof document !== 'undefined' ? document.title : title,
          },
        }
      );
      const botMessage = response.data.choices?.[0]?.message ?? { role: 'assistant', content: 'No response received.' };
      setMessages([...newMessages, botMessage]);
    } catch (error: any) {
      console.error('Error sending message:', error);
      const errorDetail = error?.response?.data?.error?.message || error?.message || 'Unknown error';
      const errorMessage: Message = { role: 'assistant', content: `Sorry, I ran into an error: ${errorDetail}. Please verify your API key and model access.` };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Robot Avatar Component
  const RobotAvatar = () => (
    <div style={styles.robotAvatar}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 6.5V7.5C15 8.3 14.3 9 13.5 9H10.5C9.7 9 9 8.3 9 7.5V6.5L3 7V9L9 8.5V9.5C9 10.3 9.7 11 10.5 11H13.5C14.3 11 15 10.3 15 9.5V8.5L21 9ZM6 15.5C6 16.3 6.7 17 7.5 17H9V22H11V17H13V22H15V17H16.5C17.3 17 18 16.3 18 15.5V12.5C18 11.7 17.3 11 16.5 11H7.5C6.7 11 6 11.7 6 12.5V15.5Z" fill="#0052D4"/>
      </svg>
    </div>
  );

  // Typing Indicator Component
  const TypingIndicator = () => (
    <div style={styles.typingIndicator}>
      <RobotAvatar />
      <div style={styles.typingDots}>
        <div style={styles.typingDot}></div>
        <div style={styles.typingDot}></div>
        <div style={styles.typingDot}></div>
      </div>
    </div>
  );

  // Render the component
  return (
    <>
      <div style={styles.widgetContainer}>
        {isOpen && (
          <div style={styles.chatWindow}>
            {/* Header */}
            <div style={styles.chatHeader}>
              <div style={styles.headerContent}>
                <div style={styles.headerLeft}>
                  <div style={styles.robotAvatarLarge}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 6.5V7.5C15 8.3 14.3 9 13.5 9H10.5C9.7 9 9 8.3 9 7.5V6.5L3 7V9L9 8.5V9.5C9 8.3 9.7 9 10.5 9H13.5C14.3 9 15 8.3 15 7.5V6.5L21 7V9ZM6 15.5C6 16.3 6.7 17 7.5 17H9V22H11V17H13V22H15V17H16.5C17.3 17 18 16.3 18 15.5V12.5C18 11.7 17.3 11 16.5 11H7.5C6.7 11 6 11.7 6 12.5V15.5Z" fill="white"/>
                    </svg>
                  </div>
                  <div>
                    <h3 style={styles.headerTitle}>{title}</h3>
                    <div style={styles.statusIndicator}>
                      <div style={styles.statusDot}></div>
                      <span style={styles.statusText}>Online</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)} 
                  style={styles.closeButton}
                  aria-label="Close chat"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="white"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Chat Content */}
            {!apiKey && showApiKeyInput ? (
              <div style={styles.apiKeySection}>
                <div style={styles.apiKeyIcon}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1ZM10 17L6 13L7.41 11.59L10 14.17L16.59 7.58L18 9L10 17Z" fill="#0052D4"/>
                  </svg>
                </div>
                <h4 style={styles.apiKeyTitle}>API Key Required</h4>
                <p style={styles.apiKeyDescription}>
                  Please enter your AI API key to start chatting
                </p>
                <input
                  type="password"
                  value={apiKey}
                  onChange={handleApiKeyChange}
                  placeholder="Enter your API Key"
                  style={styles.apiKeyInput}
                />
                <button onClick={saveApiKey} style={styles.apiKeyButton}>
                  Save & Continue
                </button>
              </div>
            ) : (
              <>
                {/* Messages Container */}
                <div style={styles.messagesContainer}>
                  {messages.length === 0 && (
                    <div style={styles.welcomeMessage}>
                      <RobotAvatar />
                      <p style={styles.welcomeText}>
                        Hi! I'm your AI assistant. How can I help you today?
                      </p>
                    </div>
                  )}
                  
                  {messages.map((msg, index) => (
                    <div key={index} style={msg.role === 'user' ? styles.userMessageContainer : styles.botMessageContainer}>
                      {msg.role === 'assistant' && <RobotAvatar />}
                      <div style={msg.role === 'user' ? styles.userMessage : styles.botMessage}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  
                  {isLoading && <TypingIndicator />}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={styles.inputArea}>
                  <div style={styles.inputContainer}>
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything..."
                      style={styles.inputField}
                      disabled={isLoading}
                    />
                    <button 
                      onClick={handleSendMessage} 
                      style={styles.sendButton}
                      disabled={isLoading || !userInput.trim()}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="white"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
        
        {/* Floating Action Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          style={styles.fabButton}
          aria-label={isOpen ? "Close chat" : "Open chat"}
        >
          {isOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="white"/>
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 6.5V7.5C15 8.3 14.3 9 13.5 9H10.5C9.7 9 9 8.3 9 7.5V6.5L3 7V9L9 8.5V9.5C9 8.3 9.7 9 10.5 9H13.5C14.3 9 15 8.3 15 7.5V6.5L21 7V9ZM6 15.5C6 16.3 6.7 17 7.5 17H9V22H11V17H13V22H15V17H16.5C17.3 17 18 16.3 18 15.5V12.5C18 11.7 17.3 11 16.5 11H7.5C6.7 11 6 11.7 6 12.5V15.5Z" fill="white"/>
            </svg>
          )}
        </button>
      </div>
    </>
  );
};

// --- Modern Styles ---
const styles: { [key: string]: React.CSSProperties } = {
  widgetContainer: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    zIndex: 1000,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  
  // Chat Window
  chatWindow: {
    width: '380px',
    height: '600px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    marginBottom: '16px',
    animation: 'slideUp 0.3s ease-out',
    border: '1px solid rgba(0, 0, 0, 0.05)',
  },
  
  // Header
  chatHeader: {
    background: 'linear-gradient(135deg, #0052D4 0%, #003BB3 100%)',
    padding: '20px',
    color: 'white',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  robotAvatarLarge: {
    width: '40px',
    height: '40px',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    lineHeight: '1.2',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '2px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#28a745',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  statusText: {
    fontSize: '12px',
    opacity: 0.9,
    fontWeight: '400',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s ease',
  },
  
  // API Key Section
  apiKeySection: {
    padding: '40px 24px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    gap: '16px',
  },
  apiKeyIcon: {
    marginBottom: '8px',
  },
  apiKeyTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  apiKeyDescription: {
    margin: 0,
    fontSize: '14px',
    color: '#666',
    lineHeight: '1.5',
  },
  apiKeyInput: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '12px',
    border: '2px solid #e1e5e9',
    fontSize: '15px',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s ease',
    outline: 'none',
  },
  apiKeyButton: {
    width: '100%',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#28a745',
    color: 'white',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  
  // Messages
  messagesContainer: {
    flexGrow: 1,
    padding: '20px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    scrollbarWidth: 'thin',
    scrollbarColor: '#e1e5e9 transparent',
  },
  welcomeMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '16px',
    border: '1px solid #e9ecef',
  },
  welcomeText: {
    margin: 0,
    fontSize: '15px',
    color: '#495057',
    lineHeight: '1.5',
  },
  userMessageContainer: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  botMessageContainer: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
  },
  userMessage: {
    backgroundColor: '#0052D4',
    color: 'white',
    padding: '12px 16px',
    borderRadius: '18px 18px 4px 18px',
    maxWidth: '80%',
    fontSize: '15px',
    lineHeight: '1.4',
    wordWrap: 'break-word',
  },
  botMessage: {
    backgroundColor: '#F1F1F1',
    color: '#1a1a1a',
    padding: '12px 16px',
    borderRadius: '18px 18px 18px 4px',
    maxWidth: '80%',
    fontSize: '15px',
    lineHeight: '1.4',
    wordWrap: 'break-word',
  },
  robotAvatar: {
    width: '32px',
    height: '32px',
    backgroundColor: '#e9ecef',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  
  // Typing Indicator
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  typingDots: {
    display: 'flex',
    gap: '4px',
    padding: '12px 16px',
    backgroundColor: '#F1F1F1',
    borderRadius: '18px 18px 18px 4px',
  },
  typingDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#666',
    borderRadius: '50%',
    animation: 'typing 1.4s infinite ease-in-out',
  },
  
  // Input Area
  inputArea: {
    padding: '20px',
    borderTop: '1px solid #e9ecef',
    backgroundColor: '#fafbfc',
  },
  inputContainer: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  inputField: {
    flexGrow: 1,
    padding: '12px 16px',
    borderRadius: '24px',
    border: '2px solid #e1e5e9',
    fontSize: '15px',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s ease',
    backgroundColor: 'white',
  },
  sendButton: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#28a745',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(40, 167, 69, 0.3)',
  },
  
  // FAB Button
  fabButton: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#0052D4',
    color: 'white',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(0, 82, 212, 0.4), 0 2px 8px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'all 0.3s ease',
    float: 'right',
  },
};

// Add CSS animations
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
  
  @keyframes typing {
    0%, 60%, 100% {
      transform: translateY(0);
    }
    30% {
      transform: translateY(-10px);
    }
  }
  
  .chatbot-widget input:focus {
    border-color: #0052D4 !important;
  }
  
  .chatbot-widget button:hover {
    transform: translateY(-1px);
  }
  
  .chatbot-widget button:active {
    transform: translateY(0);
  }
  
  .chatbot-widget .send-button:hover {
    background-color: #218838 !important;
    box-shadow: 0 4px 12px rgba(40, 167, 69, 0.4) !important;
  }
  
  .chatbot-widget .fab-button:hover {
    background-color: #003BB3 !important;
    box-shadow: 0 6px 20px rgba(0, 82, 212, 0.5), 0 2px 8px rgba(0, 0, 0, 0.15) !important;
  }
  
  .chatbot-widget .close-button:hover {
    background-color: rgba(255, 255, 255, 0.1) !important;
  }
  
  .chatbot-widget .api-key-button:hover {
    background-color: #218838 !important;
    transform: translateY(-1px);
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  document.head.appendChild(styleSheet);
}

export default ChatbotWidget;