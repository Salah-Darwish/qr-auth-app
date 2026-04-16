import { useState, useEffect, useRef } from 'react';
import { WS_URL } from './api';

export const useQRWebSocket = (token: string | null) => {
  const [qrUUID, setQrUUID] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) return;

    // Connect to WebSocket with token encoded in URL or protocols if needed
    // Assuming backend simply gives it anyway for simplicity, but in prod we verify token.
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket Connected');
      setError(null);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'QR_UPDATE' && data.uuid) {
          setQrUUID(data.uuid);
        }
      } catch (e) {
        console.error('Error parsing WS message', e);
      }
    };

    ws.onerror = (e) => {
      console.error('WebSocket error:', e);
      setError('Connection error');
    };

    ws.onclose = () => {
      console.log('WebSocket Disconnected');
    };

    return () => {
      ws.close();
    };
  }, [token]);

  return { qrUUID, error };
};
