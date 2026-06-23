import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiPaperclip, FiSmile, FiMoreVertical } from 'react-icons/fi';
import { AiOutlineUser } from 'react-icons/ai';
import { BsCheck2All } from 'react-icons/bs';

const ChatBox = ({ messages = [], onSendMessage, currentUser = 'Me' }) => {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage({
        sender: currentUser,
        text: message,
        timestamp: new Date(),
        status: 'delivered',
      });
      setMessage('');

      // Simulate typing and response
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setTimeout(() => {
          onSendMessage({
            sender: 'Support Agent',
            text: 'Thanks for your message! How can I assist you further?',
            timestamp: new Date(),
            status: 'read',
          });
        }, 500);
      }, 2000);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const demoMessages = messages.length > 0 ? messages : [
    {
      sender: 'Support Agent',
      text: 'Hello! Welcome to our support chat. How can I help you today?',
      timestamp: new Date(Date.now() - 300000),
      status: 'read',
    },
    {
      sender: currentUser,
      text: 'Hi there! I need help with my recent order.',
      timestamp: new Date(Date.now() - 120000),
      status: 'read',
    },
  ];

  return (
    <div className="flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl shadow-xl w-full max-w-xl h-[600px] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
              <AiOutlineUser className="text-xl" />
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Live Support</h2>
            <p className="text-xs font-light opacity-80 flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-1.5" />
              Online • Responds instantly
            </p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-indigo-500 transition-colors">
          <FiMoreVertical />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-white to-gray-50 space-y-4">
        {demoMessages.map((msg, i) => {
          const isOwn = msg.sender === currentUser;
          const previousSender = i > 0 ? demoMessages[i - 1].sender : null;
          const showHeader = i === 0 || msg.sender !== previousSender;

          return (
            <div key={i} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} w-full`}>
              <div className={`flex items-start space-x-2 max-w-xs md:max-w-md ${isOwn ? 'flex-row-reverse' : ''}`}>
                {!isOwn && showHeader && (
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">
                      <AiOutlineUser className="text-lg" />
                    </div>
                  </div>
                )}
                <div className={`${isOwn && showHeader ? 'mr-2' : ''}`}>
                  {!isOwn && showHeader && (
                    <div className="text-xs font-medium text-gray-600 mb-1 ml-1">
                      {msg.sender}
                    </div>
                  )}
                  <div className={`p-4 rounded-2xl text-sm transition-all duration-200 ${isOwn ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-800 shadow-sm rounded-bl-none'}`}>
                    <div>{msg.text}</div>
                    <div className={`flex items-center mt-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`text-xs ${isOwn ? 'text-indigo-100' : 'text-gray-500'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {isOwn && (
                        <div className="ml-2">
                          {msg.status === 'read' ? (
                            <BsCheck2All className="text-blue-300" />
                          ) : (
                            <BsCheck2All className="text-gray-300" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex justify-start w-full">
            <div className="flex items-start space-x-2 max-w-xs">
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">
                  <AiOutlineUser className="text-lg" />
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-600 mb-1 ml-1">
                  Support Agent
                </div>
                <div className="bg-white text-gray-800 shadow-sm rounded-2xl rounded-bl-none p-4">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white px-4 py-3 flex items-center space-x-2">
        <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full transition-colors">
          <FiPaperclip className="text-xl" />
        </button>
        <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full transition-colors">
          <FiSmile className="text-xl" />
        </button>
        <input
          data-testid="chat-input"
          type="text"
          className="flex-1 px-4 py-3 text-base border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />
        <button
          data-testid="send-button"
          onClick={handleSend}
          className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-3 rounded-full hover:from-indigo-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
        >
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
