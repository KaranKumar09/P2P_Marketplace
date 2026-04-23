// useMessageCleanup.js - Utility hook for message expiration cleanup

import { useEffect } from 'react';

export const useMessageCleanup = () => {
  useEffect(() => {
    // Run cleanup every 30 seconds
    const cleanupInterval = setInterval(() => {
      triggerServerCleanup();
    }, 30000);

    // Also run cleanup on page visibility change (when user returns to tab)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerServerCleanup();
      }
    });

    return () => {
      clearInterval(cleanupInterval);
      document.removeEventListener('visibilitychange', triggerServerCleanup);
    };
  }, []);
};

const triggerServerCleanup = async () => {
  try {
    await fetch('/api/chats/deleteExpired', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });
  } catch (error) {
    console.error('Cleanup request failed:', error);
  }
};
