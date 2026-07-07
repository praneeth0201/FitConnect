import React, { useState } from 'react';
import { Send } from 'lucide-react';

const ChatInput = ({ onSend, onTyping, disabled }) => {
  const [inputValue, setInputValue] = useState('');

  const handleChange = (e) => {
    setInputValue(e.target.value);
    if (!disabled) {
      onTyping();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !disabled) {
      onSend(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-white border-t border-gray-100 p-4">
      <form 
        onSubmit={handleSubmit}
        className="flex items-center"
      >
        <textarea
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? "Connecting..." : "Type a message..."}
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 resize-none overflow-hidden max-h-32"
          rows="1"
        />
        <button
          type="submit"
          disabled={disabled || !inputValue.trim()}
          className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl w-12 h-12 flex items-center justify-center ml-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
