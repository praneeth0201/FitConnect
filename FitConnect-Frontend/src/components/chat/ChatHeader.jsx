import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

const ChatHeader = ({ buddyName, buddyAvatarUrl, isOnline, connectionStatus, onBack }) => {
  return (
    <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 shrink-0">
      <button 
        onClick={onBack}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <ArrowLeft size={24} />
      </button>

      <div className="relative">
        {buddyAvatarUrl ? (
          <img 
            src={buddyAvatarUrl} 
            alt={buddyName} 
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
            {getInitials(buddyName)}
          </div>
        )}
      </div>

      <div className="flex-1">
        <h2 className="font-bold text-gray-900 leading-tight">
          {buddyName || 'Loading...'}
        </h2>
        <p className={`text-xs ${isOnline ? 'text-emerald-600' : 'text-gray-400'}`}>
          {isOnline ? '🟢 Online' : 'Offline'}
        </p>
      </div>

      <div>
        {connectionStatus === 'connecting' && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs text-amber-600 font-medium">Connecting...</span>
          </div>
        )}
        {(connectionStatus === 'disconnected' || connectionStatus === 'error') && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-xs text-red-600 font-medium">Reconnecting...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatHeader;
