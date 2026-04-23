"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Icon } from "@iconify/react";
import { useSession } from "next-auth/react";
import Swal from "sweetalert2";

export default function AdminChat() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      const url = isAdmin 
        ? "/api/chats/getList?type=support&admin=true"
        : "/api/chats/getList?type=support";
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        
        if (isAdmin) {
          // For admin, this returns an array of support chats
          if (Array.isArray(data) && data.length > 0) {
            const latestChat = data[0];
            setMessages(latestChat.messages || []);
            // Count unread messages
            const unread = latestChat.messages?.filter(m => 
              m.sender !== session?.user?.email && !m.read
            ).length || 0;
            setUnreadCount(unread);
          }
        } else {
          // For user, this returns a single support chat
          if (data?.messages && Array.isArray(data.messages)) {
            setMessages(data.messages);
          } else if (data?.status === "no-chat") {
            setMessages([]);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  }, [isAdmin, session?.user?.email]);

  useEffect(() => {
    if (session) {
      // Check if user is admin
      setIsAdmin(session.user?.role === "admin");
      fetchMessages();
    }

    // Listen for support button click event from header
    const handleOpenSupport = () => {
      setIsOpen(true);
    };

    window.addEventListener('openSupport', handleOpenSupport);
    return () => window.removeEventListener('openSupport', handleOpenSupport);
  }, [session, fetchMessages]);

  useEffect(() => {
    if (isOpen && session) {
      fetchMessages();
      // Poll for new messages every 2 seconds
      const interval = setInterval(fetchMessages, 2000);
      return () => clearInterval(interval);
    }
  }, [isOpen, session, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const tempMessage = {
      _id: Date.now().toString(),
      sender: session?.user?.email,
      senderName: session?.user?.name,
      message: inputValue.trim(),
      createdAt: new Date(),
      isTemp: true
    };
    
    setMessages([...messages, tempMessage]);
    const sentMessage = inputValue.trim();
    setInputValue("");
    setLoading(true);

    try {
      const response = await fetch("/api/chats/getList", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "support", message: sentMessage }),
      });

      const result = await response.json();

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: isAdmin ? "Message sent to user" : "Message sent to admin",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          position: "top-end"
        });
        // Refresh messages after sending
        setTimeout(() => fetchMessages(), 500);
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: result?.error || "Failed to send message",
          timer: 2000,
          position: "top-end"
        });
        setMessages(messages.filter(m => m._id !== tempMessage._id));
        setInputValue(sentMessage);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Error: " + error.message,
        timer: 2000,
        position: "top-end"
      });
      setMessages(messages.filter(m => m._id !== tempMessage._id));
      setInputValue(sentMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[9999] bg-gradient-to-r from-primary to-secondary text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 relative"
        title={isAdmin ? "Support Chats" : "Chat with Admin"}
        style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem' }}
      >
        <Icon icon={isAdmin ? "mdi:chat-multiple" : "mdi:chat-outline"} width={24} height={24} />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-[9998] w-96 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          style={{ position: 'fixed', bottom: '5rem', right: '1.5rem' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white p-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg">{isAdmin ? "Support Chats" : "Support"}</h3>
              <p className="text-xs opacity-90">
                {isAdmin ? "Chat with users" : "Chat with admin for help"}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-all"
            >
              <Icon icon="mdi:close" width={20} height={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-slate-700 max-h-96">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <div className="text-center">
                  <Icon 
                    icon={isAdmin ? "mdi:chat-help-outline" : "mdi:chat-help-outline"} 
                    width={48} 
                    height={48} 
                    className="mx-auto mb-2 opacity-50" 
                  />
                  <p className="text-sm">
                    {isAdmin ? "No support conversations yet" : "Start a conversation with admin"}
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${
                    msg.sender === session?.user?.email || msg.sender?.includes(session?.user?.email || '') 
                      ? "justify-end" 
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-2xl ${
                      msg.sender === session?.user?.email || msg.sender?.includes(session?.user?.email || '')
                        ? "bg-gradient-to-r from-primary to-secondary text-white"
                        : "bg-white dark:bg-slate-600 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-slate-500"
                    }`}
                  >
                    <p className="text-xs opacity-70 mb-1 font-semibold">{msg.senderName}</p>
                    <p className="text-sm break-words">{msg.message}</p>
                    <span className="text-xs opacity-70 mt-1 block">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type message..."
                className="flex-1 px-4 py-2 rounded-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={loading || !inputValue.trim()}
                className="bg-gradient-to-r from-primary to-secondary text-white rounded-full p-2 hover:shadow-lg transition-all disabled:opacity-50"
              >
                <Icon
                  icon={loading ? "gg:spinner-two-alt" : "mdi:send"}
                  width={20}
                  height={20}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

