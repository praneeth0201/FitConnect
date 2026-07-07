import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ChatHeader from '../components/chat/ChatHeader';
import MessageBubble from '../components/chat/MessageBubble';
import ChatInput from '../components/chat/ChatInput';
import TypingIndicator from '../components/chat/TypingIndicator';
import { useSocket } from '../hooks/useSocket';
import { chatApi } from '../api/chatApi';
import { getAcceptedBuddies } from '../api/matchApi';
import useAuthStore from '../store/authStore';

const ChatPage = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [buddyInfo, setBuddyInfo] = useState({ name: '', avatarUrl: '', userId: null });
  const [isTyping, setIsTyping] = useState(false);
  const [errorState, setErrorState] = useState(false);
  
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNewMessage = (message) => {
    setMessages((prev) => [...prev, message]);
    // Clear typing indicator if the person just sent a message
    if (message.senderId !== currentUser?.id) {
      setIsTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleTypingEvent = (event) => {
    if (event.userId !== currentUser?.id) {
      setIsTyping(true);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
      }, 3000);
    }
  };

  const { connectionStatus, sendMessage, sendTyping } = useSocket(
    matchId,
    handleNewMessage,
    handleTypingEvent
  );

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setIsLoadingHistory(true);
        setErrorState(false);

        // Fetch buddy info
        const buddiesResponse = await getAcceptedBuddies();
        const buddies = buddiesResponse.data || [];
        
        // Find the match in the buddies list
        // Note: buddy items typically have matchId (which might be the match's id) 
        // Let's assume the response contains elements with `matchId` or we might have to use id
        // In AcceptedBuddyCard, `match.id` is often the matchId
        const buddy = buddies.find(b => 
          String(b.matchId) === String(matchId) || 
          String(b.id) === String(matchId)
        );
        
        if (buddy) {
          if (isMounted) {
            setBuddyInfo({
              name: buddy.userName || buddy.name || 'Buddy',
              avatarUrl: buddy.userAvatarUrl || buddy.avatarUrl,
              userId: buddy.userId
            });
          }
        } else {
          // If we couldn't find the buddy, it might mean the match doesn't exist or isn't accepted
          console.warn('Buddy not found for this matchId in the accepted buddies list');
        }

        // Fetch chat history
        const historyResponse = await chatApi.getChatHistory(matchId);
        if (isMounted) {
          setMessages(historyResponse || []);
        }
      } catch (error) {
        console.error('Failed to load chat data:', error);
        if (isMounted) {
          setErrorState(true);
        }
      } finally {
        if (isMounted) {
          setIsLoadingHistory(false);
        }
      }
    };

    if (matchId) {
      loadData();
    }

    return () => {
      isMounted = false;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (content) => {
    sendMessage(content);
    // Optimistic UI update could be added here, but waiting for server confirmation is safer
  };

  if (errorState) {
    return (
      <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Chat Unavailable</h2>
          <p className="text-gray-500 mb-6">We couldn't load this chat. You might not have permission or the match may have been removed.</p>
          <button 
            onClick={() => navigate('/buddies')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors"
          >
            Back to Buddies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      <ChatHeader 
        buddyName={buddyInfo.name}
        buddyAvatarUrl={buddyInfo.avatarUrl}
        isOnline={false} // Would need presence system to accurately show this
        connectionStatus={connectionStatus}
        onBack={() => navigate(-1)}
      />

      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50 flex flex-col">
        {isLoadingHistory ? (
          // Skeleton loading
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <div className={`w-48 h-12 rounded-2xl animate-pulse ${i % 2 === 0 ? 'bg-indigo-100 rounded-br-sm' : 'bg-gray-200 rounded-bl-sm'}`} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          // Empty state
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <span className="text-4xl mb-4">👋</span>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Say hello to {buddyInfo.name || 'your buddy'}!</h3>
            <p className="text-gray-500 text-sm">Start the conversation</p>
          </div>
        ) : (
          // Messages list
          <div className="flex flex-col">
            {messages.map((msg, index) => (
              <MessageBubble 
                key={msg.id || index} 
                message={msg} 
                isMine={msg.senderId === currentUser?.id} 
              />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatInput 
        onSend={handleSend} 
        onTyping={sendTyping} 
        disabled={connectionStatus !== 'connected'} 
      />
    </div>
  );
};

export default ChatPage;
