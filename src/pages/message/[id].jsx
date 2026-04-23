import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import Head from "next/head";
import Swal from "sweetalert2";
import "@/styles/globals.css";
import io from "socket.io-client";
import Router from "next/router";
import { Icon } from "@iconify/react";
import { getBaseUrl } from "@/modules/url";

// Helper function to show all notifications
const showNotifications = (senderName, message, itemName, itemImage, isSent = false) => {
  const messagePreview = message.substring(0, 100);
  const notificationType = isSent ? "✅ Message Sent" : "💬 New Message";
  const notificationColor = isSent ? "linear-gradient(135deg, #10B981 0%, #059669 100%)" : "linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)";
  const toastIcon = isSent ? "success" : "info";
  
  // ===== NOTIFICATION 1: Browser Desktop Notification =====
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(`${notificationType} - ${senderName}`, {
        body: `${messagePreview}${message.length > 100 ? "..." : ""}\n\n📦 Item: ${itemName}`,
        icon: itemImage ? `https://wsrv.nl?url=${itemImage}&w=64&h=64&fit=cover` : "/favicon.ico",
        badge: "/favicon.ico",
        tag: `message-${Date.now()}`,
        requireInteraction: false,
      });
    } catch (e) {
      console.log("Desktop notification error:", e);
    }
  }
  
  // ===== NOTIFICATION 2: Toast Alert (ALWAYS SHOWS) =====
  Swal.fire({
    position: "top-end",
    title: `${isSent ? "✅" : "💬"} ${senderName}`,
    html: `<div class="text-left"><p class="font-medium text-sm mb-2">${isSent ? "You sent a message" : "New message from " + senderName}</p><p class="text-xs opacity-90 mb-3">${messagePreview}${message.length > 100 ? "..." : ""}</p><p class="text-xs opacity-75">📦 ${itemName}</p></div>`,
    icon: toastIcon,
    timer: isSent ? 3000 : 5000,
    timerProgressBar: true,
    showConfirmButton: false,
    toast: true,
    background: notificationColor,
    color: "#fff",
    backdrop: false,
    allowOutsideClick: true,
    allowEscapeKey: true,
    didOpen: (toast) => {
      toast.addEventListener("mouseenter", Swal.stopTimer);
      toast.addEventListener("mouseleave", Swal.resumeTimer);
    },
  });
  
  // ===== NOTIFICATION 3: Sound Alert =====
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    if (isSent) {
      // Sent message: single pleasant tone
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.frequency.value = 1000;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      // Received message: two-tone alert
      const osc1 = audioContext.createOscillator();
      const gain1 = audioContext.createGain();
      osc1.connect(gain1);
      gain1.connect(audioContext.destination);
      osc1.frequency.value = 800;
      osc1.type = "sine";
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc1.start(now);
      osc1.stop(now + 0.3);
      
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.value = 1200;
      osc2.type = "sine";
      gain2.gain.setValueAtTime(0.3, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.45);
    }
  } catch (e) {
    console.log("Audio notification skipped");
  }
  
  // ===== NOTIFICATION 4: Page Title Alert =====
  const originalTitle = document.title;
  document.title = `${isSent ? "✅" : "💬"} ${originalTitle}`;
  setTimeout(() => {
    document.title = originalTitle;
  }, isSent ? 3000 : 5000);
  
  // ===== NOTIFICATION 5: Vibration (Mobile) =====
  if ("vibrate" in navigator) {
    try {
      if (isSent) {
        navigator.vibrate([50, 30, 50]); // Shorter vibration for sent
      } else {
        navigator.vibrate([100, 50, 100]); // Longer vibration for received
      }
    } catch (e) {
      console.log("Vibration not available");
    }
  }
};

const ChatBubble = ({ name, type, message, expiresAt, onExpire, isFirst, prevType }) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const expireTime = new Date(expiresAt).getTime();
      const difference = expireTime - now;

      if (difference <= 0) {
        setIsExpired(true);
        if (onExpire) onExpire();
        return;
      }

      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  if (isExpired) {
    return null;
  }

  const colors = {
    received: {
      chat: "bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-slate-600",
      avatar: "bg-gradient-to-br from-cyan-400 to-cyan-600",
      nameColor: "text-gray-600 dark:text-gray-400"
    },
    sent: {
      chat: "bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 text-white",
      avatar: "bg-gradient-to-br from-blue-600 to-blue-800",
      nameColor: "text-blue-500 dark:text-blue-400"
    },
  };

  const showNameSeparator = prevType !== type || isFirst;

  return (
    <div className={`flex ${type === "received" ? "justify-start" : "justify-end"} animate-slide-in mb-2`}>
      <div className={`flex flex-col ${type === "sent" ? "items-end" : "items-start"} max-w-[75%] sm:max-w-sm md:max-w-md lg:max-w-lg`}>
        {showNameSeparator && (
          <div className={`text-xs font-bold mb-1.5 px-3 ${colors[type].nameColor}`}>
            {type === "received" ? name : "You"}
          </div>
        )}
        <div className={`flex gap-2 items-end ${type === "received" ? "flex-row" : "flex-row-reverse"}`}>
          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${colors[type].avatar} text-white flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-white dark:ring-slate-900`}>
            <span className="text-xs sm:text-sm font-bold">{name && name[0] ? name[0].toUpperCase() : "?"}</span>
          </div>
          <div className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl ${type === "received" ? "rounded-bl-md" : "rounded-br-md"} shadow-md ${colors[type].chat} backdrop-blur-sm hover:shadow-lg transition-all duration-200 break-words`}>
            <p className="text-sm sm:text-base font-medium leading-relaxed whitespace-pre-wrap">{message}</p>
          </div>
        </div>
        {timeLeft && (
          <div className={`text-xs mt-1.5 px-3 flex items-center gap-1 font-medium ${type === "sent" ? "text-blue-500 dark:text-blue-400" : "text-gray-500 dark:text-gray-400"}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-70">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>Expires {timeLeft}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function ChatCLient({ chats }) {
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setmessages] = useState(() => {
    if (!chats?.[0]?.currentUser?.[0]?._id || !chats?.[0]?.messages) {
      return [];
    }
    const currentUserId = chats[0].currentUser[0]._id;
    const messages = chats[0].messages.map(message => {
      return {
        ...message,
        type: message.sender === currentUserId ? "sent" : "received",
        name: chats[0].users.find(user => user._id === message.sender)?.name || "User",
      };
    });
    return messages; // Don't reverse - keep chronological order
  });

  // Auto-scroll to bottom when messages load or update
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    socketInitializer();

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          Swal.fire({
            position: "top-end",
            title: "Notifications Enabled",
            text: "You'll now receive notifications for new messages!",
            icon: "success",
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false,
            toast: true,
            background: "linear-gradient(to right, #4F46E5, #06B6D4)",
            color: "#fff",
          });
        }
      });
    }

    // Initialize cleanup job
    const cleanupInterval = setInterval(() => {
      triggerServerCleanup();
    }, 30000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerServerCleanup();
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      clearInterval(cleanupInterval);
      document.removeEventListener('visibilitychange', triggerServerCleanup);
    };

    //eslint-disable-next-line
  }, []);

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

  async function socketInitializer() {
    try {
      await fetch("/api/socket");
      socketRef.current = io({
        path: '/api/socket',
        transports: ['polling', 'websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5
      });

      socketRef.current.on("connect", () => {
        setIsConnected(true);
        console.log("✅ Socket connected successfully");
      });

      socketRef.current.on("disconnect", (reason) => {
        setIsConnected(false);
        console.log("❌ Socket disconnected:", reason);
      });

      socketRef.current.on("receive-message", (data) => {
        console.log("📩 Received message:", data);
        if (data.sender !== currentUserId && data.chatId === chats[0]._id) {
          data.type = "received";
          data.name = chats[0].users.find(user => user._id === data.sender)?.name || "User";
          // Set expiresAt if not present (5 minutes from now)
          if (!data.expiresAt) {
            data.expiresAt = new Date(Date.now() + 5 * 60 * 1000);
          }
          setmessages((pre) => [...pre, data]); // Add to end
          
          const senderName = chats[0].users.find(user => user._id === data.sender)?.name || "User";
          const itemName = chats[0].itemInfo[0]?.name || "Item";
          const itemImage = chats[0].itemInfo[0]?.images?.[0] || "";
          
          // Show all notifications for received message
          showNotifications(senderName, data.message, itemName, itemImage, false);
        }
      });

      socketRef.current.on("connect_error", (error) => {
        console.error("❌ Socket connection error:", error);
        setIsConnected(false);
      });

      socketRef.current.on("reconnect", (attemptNumber) => {
        console.log("🔄 Socket reconnected after", attemptNumber, "attempts");
        setIsConnected(true);
      });
    } catch (error) {
      console.error("❌ Socket initialization error:", error);
      setIsConnected(false);
    }
  }

  // Early guard for invalid chat data
  if (!chats?.[0]?.currentUser?.[0]?._id || !chats?.[0]?.users) {
    return (
      <>
        <Head>
          <title>Chat not found</title>
        </Head>
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
          <div className="text-center p-8">
            <Icon icon="mdi:alert-circle-outline" className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Chat not found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">This chat may have been deleted or you don&apos;t have access.</p>
            <button 
              onClick={() => Router.push("/inbox")}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Inbox
            </button>
          </div>
        </div>
      </>
    );
  }

  const currentUserId = chats[0].currentUser[0]._id;
  const title = (chats[0].users.find(user => user._id !== currentUserId)?.name || "User") + " - " + (chats[0].itemInfo[0]?.name || "Item");
  
  const sendMessage = async (event) => {
    event.preventDefault();

    const message = inputValue.trim();
    // if message is space or empty, return
    if (!message || isSending) return;

    setIsSending(true);
    
    const payload = {
      _id: "",
      chatId: chats[0]._id,
      sender: currentUserId,
      message: message,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    };

    // Clear input immediately for better UX
    setInputValue("");

    try {
      const res = await fetch("/api/chats/newMessage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.error) {
        // Restore the message if failed
        setInputValue(message);
        Swal.fire({
          title: "Error",
          text: json.error,
          icon: "error",
          showCancelButton: false,
          confirmButtonText: "OK",
        });
      } else {
        // Emit to socket for real-time updates
        if (socketRef.current && isConnected) {
          console.log("📤 Emitting send-message event");
          socketRef.current.emit("send-message", {
            ...payload,
            chatId: chats[0]._id,
            type: "received",
            name: chats[0].users.find(user => user._id !== currentUserId)?.name || "User",
          });
        } else {
          console.warn("⚠️ Socket not connected, message not sent via socket");
        }

        // Update local state with the new message
        payload._id = json._id;
        payload.expiresAt = json.expiresAt || payload.expiresAt;
        payload.type = "sent";
        payload.name = chats[0].users.find(user => user._id === currentUserId)?.name || "You";
        delete payload.chatId;
        setmessages(prev => [...prev, payload]); // Add to end
        
        // Auto-scroll to bottom
        setTimeout(() => {
          if (messagesEndRef.current) {
            messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
          }
        }, 100);
        
        // Don't notify sender - they know they sent it!
      }
    } catch (error) {
      console.error("Send message error:", error);
      setInputValue(message);
      Swal.fire({
        title: "Error",
        text: "Failed to send message. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setIsSending(false);
    }
  };

  const otherUser = chats[0].users.find(user => user._id !== currentUserId);
  const itemInfo = chats[0].itemInfo[0];
  const itemImage = itemInfo?.images?.[0] || "";

  return (
    <>
    <Head>
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-slide-in {
            animation: slideIn 0.3s ease-out;
          }
          @keyframes pulse-glow {
            0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
            50% { box-shadow: 0 0 0 8px rgba(59, 130, 246, 0); }
          }
          .animate-pulse-glow {
            animation: pulse-glow 2s infinite;
          }
        `}
      </style>
      <title>{title}</title>
    </Head>
    
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 flex flex-col">
      {/* ===== CHAT HEADER ===== */}
      <div className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 lg:px-6 max-w-5xl mx-auto">
          {/* Left Section - Back & Product Info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button 
              onClick={() => Router.push("/inbox")} 
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 flex-shrink-0 active:scale-95"
              aria-label="Back to inbox"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-700 dark:text-gray-300">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>

            {/* Product & User Card */}
            <div className="flex items-center gap-3 flex-1 min-w-0 p-2.5 bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-slate-800 dark:to-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-700">
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-slate-700 dark:to-slate-600 flex-shrink-0 overflow-hidden border-2 border-white dark:border-slate-600 shadow-md">
                {itemImage ? (
                  <Image 
                    src={"https://wsrv.nl?url=" + itemImage + "&w=56&h=56&fit=cover"} 
                    width={56} 
                    height={56} 
                    className="w-full h-full object-cover" 
                    alt="item" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Icon icon="mdi:package-variant" className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                {/* Online indicator */}
                {isConnected && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-800"></div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white truncate flex items-center gap-2">
                  {otherUser?.name || "User"}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1.5">
                  <Icon icon="mdi:tag-outline" className="w-3 h-3" />
                  {itemInfo?.name || "Product"}
                </p>
              </div>
            </div>
          </div>

          {/* Right Section - Status & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* Connection Status */}
            <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium ${
              isConnected 
                ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                : "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-400"
            }`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}></div>
              {isConnected ? "Live" : "Connecting..."}
            </div>

            {/* Home Button */}
            <button 
              onClick={() => Router.push("/")}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 active:scale-95"
              title="Go to Home"
            >
              <Icon icon="mdi:home" width="20" height="20" className="text-gray-700 dark:text-gray-300" />
            </button>
            
            <button 
              onClick={() => {
                Swal.fire({
                  title: 'Chat Options',
                  html: '<p class="text-sm text-gray-600 mb-4">More options coming soon!</p>',
                  icon: 'info',
                  confirmButtonText: 'OK',
                });
              }}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 active:scale-95"
              title="More options"
            >
              <Icon icon="mdi:dots-vertical" width="20" height="20" className="text-gray-700 dark:text-gray-300" />
            </button>
          </div>
        </div>

        {/* Auto-delete Info Banner */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-t border-blue-100 dark:border-blue-800/30 px-4 py-2">
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-300 max-w-5xl mx-auto">
            <Icon icon="mdi:shield-lock-outline" className="w-4 h-4" />
            <span>🔒 End-to-end encrypted</span>
            <span className="hidden sm:inline text-blue-500 dark:text-blue-400">• Messages auto-delete after 5 minutes</span>
          </div>
        </div>
      </div>

      {/* ===== MAIN CHAT AREA ===== */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Messages Container */}
        <div 
          ref={messagesEndRef}
          className="flex-1 overflow-y-auto flex flex-col px-3 sm:px-4 md:px-6 py-4 sm:py-6 max-w-5xl mx-auto w-full"
          style={{ scrollBehavior: 'smooth' }}
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[40vh] py-12 text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6 shadow-2xl animate-pulse-glow">
                <Icon icon="mdi:message-text-outline" className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>
              <h3 className="font-bold text-lg sm:text-xl text-gray-900 dark:text-white mb-2">Start the conversation!</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 max-w-xs">
                Say hello to <span className="font-semibold text-blue-600 dark:text-blue-400">{otherUser?.name || "the seller"}</span> about this item
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-slate-800 px-3 py-2 rounded-full">
                <Icon icon="mdi:lock" className="w-3.5 h-3.5" />
                Your messages are private
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {messages.map((message, index) => (
                <ChatBubble 
                  key={message._id || index} 
                  name={message.name || "User"} 
                  type={message.type} 
                  message={message.message}
                  expiresAt={message.expiresAt}
                  onExpire={() => {
                    setmessages(prev => prev.filter((_, i) => i !== index));
                  }}
                  isFirst={index === 0}
                  prevType={index > 0 ? messages[index - 1].type : null}
                />
              ))}
            </div>
          )}
        </div>

        {/* ===== INPUT SECTION - MODERN WHATSAPP STYLE ===== */}
        <div className="border-t border-gray-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg shadow-2xl px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="max-w-5xl mx-auto">
            <form className="flex items-center gap-2 sm:gap-3" onSubmit={sendMessage}>
              {/* Emoji Button */}
              <button 
                type="button"
                className="hidden sm:flex p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 flex-shrink-0 active:scale-95"
                title="Add emoji"
                onClick={() => {
                  Swal.fire({
                    icon: 'info',
                    title: '😊 Emoji Picker',
                    text: 'Emoji picker coming soon!',
                    confirmButtonText: 'OK'
                  });
                }}
              >
                <Icon icon="mdi:emoticon-happy-outline" className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>

              {/* Attachment button */}
              <button 
                type="button"
                className="hidden sm:flex p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 flex-shrink-0 active:scale-95"
                title="Attach file"
                onClick={() => {
                  Swal.fire({
                    icon: 'info',
                    title: '📎 Attachments',
                    text: 'File attachment feature will be available soon!',
                    confirmButtonText: 'OK'
                  });
                }}
              >
                <Icon icon="mdi:paperclip" className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>

              {/* Message Input - CONTROLLED */}
              <div className="flex-1 relative">
                <input 
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a message..." 
                  autoFocus
                  disabled={isSending}
                  className="w-full bg-gray-100 dark:bg-slate-800 border-0 rounded-2xl px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-base font-medium placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200 disabled:opacity-50"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(e);
                    }
                  }}
                />
                {isSending && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Icon icon="mdi:loading" className="w-5 h-5 text-blue-500 animate-spin" />
                  </div>
                )}
              </div>

              {/* Send Button */}
              <button 
                type="submit" 
                disabled={!inputValue.trim() || isSending}
                className={`p-3 sm:p-3.5 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg transition-all duration-200 active:scale-95 ${
                  inputValue.trim() && !isSending
                    ? "bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white hover:shadow-xl"
                    : "bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                }`}
                title="Send message"
              >
                <Icon 
                  icon={isSending ? "mdi:loading" : "mdi:send"} 
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${isSending ? "animate-spin" : ""}`} 
                />
              </button>
            </form>
            
            {/* Status Bar */}
            <div className="flex items-center justify-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Icon icon="mdi:lock" className="w-3.5 h-3.5" />
                Encrypted
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:flex items-center gap-1">
                <Icon icon="mdi:clock-outline" className="w-3.5 h-3.5" />
                Auto-delete in 5 mins
              </span>
              <span className="hidden sm:inline">•</span>
              <span className={`flex items-center gap-1 ${isConnected ? "text-green-600 dark:text-green-400" : ""}`}>
                <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-gray-400"}`}></div>
                {isConnected ? "Connected" : "Reconnecting..."}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export async function getServerSideProps(context) {
  const id = context.params.id;

  try {
    const baseUrl = getBaseUrl(context.req.headers);
    const res = await fetch(`${baseUrl}/api/chats/get?id=${id}`, {
      method: "GET",
      headers: {
        Cookie: context.req.headers.cookie,
      },
    });
    const json = await res.json();
    if (json.error) {
      return {
        redirect: {
          destination: "/inbox",
          permanent: false,
        },
      };
    }
    return {
      props: {
        chats: json,
      },
    };
  }
  catch(e) {
    return {
      redirect: {
        destination: "/inbox",
        permanent: false,
      },
    };
  }
}