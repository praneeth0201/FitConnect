import React from 'react';

const MessageBubble = ({ message, isMine }) => {
  const timestamp = message.sentAt || message.timestamp;
  const timeString = timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';

  return (
    <div className={`flex w-full mb-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`px-4 py-2 max-w-xs sm:max-w-sm flex flex-col ${
          isMine 
            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl rounded-br-sm' 
            : 'bg-gray-100 text-gray-900 rounded-2xl rounded-bl-sm'
        }`}
      >
        <span className="text-sm break-words">{message.content}</span>
        
        <div className="flex items-center justify-end gap-1 mt-1">
          <span className={`text-xs opacity-70 ${isMine ? 'text-indigo-100' : 'text-gray-400'}`}>
            {timeString}
          </span>
          {isMine && (
            <span className="text-xs text-indigo-100 opacity-80">
              {message.isRead ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
