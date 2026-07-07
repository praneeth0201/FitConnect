import { useEffect, useRef, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import useAuthStore from '../store/authStore';
import { BASE_URL } from '../utils/constants';

export const useSocket = (matchId, onMessageReceived, onTypingReceived) => {
  const clientRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // 'connecting' | 'connected' | 'disconnected' | 'error'
  const lastTypingTimeRef = useRef(0);
  const currentUser = useAuthStore((state) => state.user);

  // Keep latest callbacks in refs so the effect doesn't re-run when the
  // parent re-renders with new inline function references.
  const onMessageReceivedRef = useRef(onMessageReceived);
  const onTypingReceivedRef = useRef(onTypingReceived);
  useEffect(() => { onMessageReceivedRef.current = onMessageReceived; }, [onMessageReceived]);
  useEffect(() => { onTypingReceivedRef.current = onTypingReceived; }, [onTypingReceived]);

  useEffect(() => {
    if (!matchId) return;

    setConnectionStatus('connecting');
    const token = useAuthStore.getState().token;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        setConnectionStatus('connected');

        // Subscribe to messages
        client.subscribe(`/topic/match/${matchId}`, (message) => {
          if (message.body) {
            onMessageReceivedRef.current(JSON.parse(message.body));
          }
        });

        // Subscribe to typing events
        client.subscribe(`/topic/match/${matchId}/typing`, (message) => {
          if (message.body) {
            onTypingReceivedRef.current(JSON.parse(message.body));
          }
        });
      },
      onStompError: (error) => {
        console.error('STOMP Error:', error);
        setConnectionStatus('error');
      },
      onWebSocketClose: () => {
        setConnectionStatus('disconnected');
      },
      debug: (str) => {
        // console.log(str); // Uncomment for debugging
      }
    });

    clientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
      setConnectionStatus('disconnected');
    };
  }, [matchId]); // Only reconnect when the matchId changes

  const sendMessage = useCallback((content) => {
    if (clientRef.current && connectionStatus === 'connected') {
      clientRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({ matchId, content })
      });
    } else {
      console.warn('Cannot send message, socket not connected.');
    }
  }, [matchId, connectionStatus]);

  const sendTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingTimeRef.current > 3000) {
      lastTypingTimeRef.current = now;
      if (clientRef.current && connectionStatus === 'connected' && currentUser) {
        clientRef.current.publish({
          destination: '/app/chat.typing',
          body: JSON.stringify({ 
            matchId, 
            userId: currentUser.id, 
            userName: currentUser.name 
          })
        });
      }
    }
  }, [matchId, connectionStatus, currentUser]);

  return { connectionStatus, sendMessage, sendTyping };
};
