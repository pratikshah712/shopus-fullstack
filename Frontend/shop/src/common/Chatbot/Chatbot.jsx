import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../utils/axiosConfig";
import GetToken from "../../utils/getToken";
import getRole from "../../utils/getRole";
import Logout from "../../utils/Logout";
import "./Chatbot.css";

const ChatMessageContent = lazy(() => import("./ChatMessageContent"));

const WELCOME_MESSAGES = {
  user: "Hello! 👋 Welcome to Shopus Assistant.\n\nAsk me anything—from product and order help to explanations, ideas, or writing help. For live Shopus information, I'll check the available store data.\n\nHow can I help you today?",
  seller: "Hello! 👋 Welcome to Shopus Assistant.\n\nAsk me anything, including questions about your products, inventory, seller tools, or general topics. For live Shopus information, I'll check the available store data.\n\nWhat would you like help with?",
  admin: "Hello! 👋 Welcome to Shopus Assistant.\n\nAsk me anything, including general questions or questions about verified Shopus features and authorized marketplace summaries.\n\nWhat would you like to know?",
};
const SUGGESTED_QUESTIONS = {
  user: [
  "How does Shopus work?",
  "What payment methods are available?",
  "Where can I track my order?",
  ],
  seller: [
    "Show my products and inventory",
    "Do I have any support tickets?",
    "How can I manage my products?",
  ],
  admin: [
    "Show the current marketplace overview",
    "How do I manage support tickets?",
    "Which payment options are enabled?",
  ],
};

const getWelcomeMessage = (role) => WELCOME_MESSAGES[role] || WELCOME_MESSAGES.user;
const getSuggestedQuestions = (role) => SUGGESTED_QUESTIONS[role] || SUGGESTED_QUESTIONS.user;

const makeRequestId = () => {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    return (character === "x" ? random : ((random & 0x3) | 0x8)).toString(16);
  });
};

const getErrorMessage = (error) => {
  if (error.response?.status === 401) return "Your session expired. Please sign in again.";
  if (error.response?.status === 429) return "You’ve reached the assistant request limit. Please wait a moment and try again.";
  if (error.response?.status === 503) return error.response.data?.message || "The assistant is temporarily unavailable. Please try again or contact support.";
  return "I couldn't send that message. Please try again, or contact support if the issue continues.";
};

const readSseStream = async (response, onEvent) => {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Streaming is not supported by this browser.");
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  const consumeEvent = (block) => {
    let eventName = "message";
    const data = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trim());
    }
    if (!data.length) return;
    const payload = JSON.parse(data.join("\n"));
    if (eventName === "error") throw new Error(payload.message || "The assistant could not finish this response.");
    if (eventName === "done") completed = true;
    onEvent(eventName, payload);
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      buffer += decoder.decode();
      if (buffer.trim()) consumeEvent(buffer);
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    while (true) {
      const boundary = buffer.match(/\r?\n\r?\n/);
      if (!boundary) break;
      consumeEvent(buffer.slice(0, boundary.index));
      buffer = buffer.slice(boundary.index + boundary[0].length);
    }
  }

  return completed;
};

const getStreamErrorMessage = async (response) => {
  if (response.status === 429) return "You’ve reached the assistant request limit. Please wait a moment and try again.";
  try {
    const body = await response.json();
    if (body.message) return body.message;
  } catch {
    return getErrorMessage({ response: { status: response.status } });
  }
  return getErrorMessage({ response: { status: response.status } });
};

function Chatbot() {
  useLocation();
  const token = GetToken();
  const role = String(getRole() || "").toLowerCase();
  const authKey = `${role}:${token || ""}`;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedPrompt, setFailedPrompt] = useState("");
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const requestAbortRef = useRef(null);
  const failedRequestRef = useRef(null);
  const sendingRef = useRef(false);
  const initializedRef = useRef(false);
  const authKeyRef = useRef(authKey);
  authKeyRef.current = authKey;

  useEffect(() => {
    requestAbortRef.current?.abort();
    initializedRef.current = false;
    sendingRef.current = false;
    setIsOpen(false);
    setMessages([]);
    setConversationId(null);
    setConversations([]);
    setMessage("");
    setIsLoading(false);
    setIsHistoryLoading(false);
    setError("");
    setFailedPrompt("");
    failedRequestRef.current = null;
  }, [authKey]);

  useEffect(() => () => requestAbortRef.current?.abort(), []);

  useEffect(() => {
    if (message === "" && textareaRef.current) textareaRef.current.style.height = "auto";
  }, [message]);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (!isOpen || initializedRef.current) return;
    let active = true;
    initializedRef.current = true;
    setIsHistoryLoading(true);
    api.get("/chat/history")
      .then(async (response) => {
        const history = response.data.data || [];
        if (!active) return;
        setConversations(history);
        if (history[0]?.id) {
          const conversationResponse = await api.get(`/chat/history/${encodeURIComponent(history[0].id)}`);
          if (!active) return;
          setConversationId(conversationResponse.data.data.id);
          setMessages(conversationResponse.data.data.messages || []);
        } else {
          setMessages([{ role: "assistant", content: getWelcomeMessage(role), createdAt: new Date().toISOString() }]);
        }
      })
      .catch(() => {
        if (!active) return;
        setError("Conversation history is temporarily unavailable.");
        setMessages([{ role: "assistant", content: getWelcomeMessage(role), createdAt: new Date().toISOString() }]);
      })
      .finally(() => {
        if (active) setIsHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, authKey, role]);

  if (!token || !["user", "seller", "admin"].includes(role)) return null;

  const refreshHistory = async () => {
    const response = await api.get("/chat/history");
    setConversations(response.data.data || []);
  };

  const selectConversation = async (id) => {
    requestAbortRef.current?.abort();
    setError("");
    setFailedPrompt("");
    failedRequestRef.current = null;
    setIsHistoryLoading(true);
    const requestAuthKey = authKey;
    try {
      const response = await api.get(`/chat/history/${encodeURIComponent(id)}`);
      if (authKeyRef.current !== requestAuthKey) return;
      setConversationId(response.data.data.id);
      setMessages(response.data.data.messages || []);
    } catch {
      setError("That conversation could not be opened.");
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const startNewConversation = () => {
    requestAbortRef.current?.abort();
    setConversationId(null);
    setFailedPrompt("");
    failedRequestRef.current = null;
    setMessages([{ role: "assistant", content: getWelcomeMessage(role), createdAt: new Date().toISOString() }]);
    setError("");
  };

  const clearConversation = async () => {
    if (!window.confirm("Clear this conversation? This permanently deletes its chat history.")) return;
    requestAbortRef.current?.abort();
    setError("");
    if (conversationId) {
      try {
        await api.delete(`/chat/history/${encodeURIComponent(conversationId)}`);
      } catch {
        setError("This conversation could not be cleared. Please try again.");
        return;
      }
    }
    startNewConversation();
    try {
      await refreshHistory();
    } catch {
      setError("Conversation cleared, but the history list could not refresh.");
    }
  };

  const sendMessage = async (value, { retry = false } = {}) => {
    const text = value.trim();
    if (!text || sendingRef.current || isLoading) return;

    const retryRequest = retry && failedRequestRef.current?.text === text
      ? failedRequestRef.current
      : null;
    const requestId = retryRequest?.requestId || makeRequestId();
    let requestConversationId = retryRequest?.conversationId || conversationId;
    failedRequestRef.current = { text, requestId, conversationId: requestConversationId };
    const requestAuthKey = authKey;
    const abortController = new AbortController();
    requestAbortRef.current = abortController;
    sendingRef.current = true;
    setIsLoading(true);
    setError("");
    setFailedPrompt("");
    setMessage("");
    setMessages((current) => {
      const next = retry ? current : [...current, {
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      }];
      return [...next, {
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        streaming: true,
      }];
    });

    try {
      const response = await fetch(`${api.defaults.baseURL.replace(/\/$/, "")}/chat/message/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: abortController.signal,
        body: JSON.stringify({
        message: text,
        ...(requestConversationId ? { conversationId: requestConversationId } : {}),
        requestId,
        }),
      });
      if (authKeyRef.current !== requestAuthKey) return;
      if (!response.ok) {
        const message = await getStreamErrorMessage(response);
        if (response.status === 401) Logout();
        throw new Error(message);
      }
      const completed = await readSseStream(response, (eventName, data) => {
        if (authKeyRef.current !== requestAuthKey) return;
        if (eventName === "meta") {
          requestConversationId = data.conversationId;
          failedRequestRef.current = { text, requestId, conversationId: requestConversationId };
          setConversationId(data.conversationId);
        }
        if (eventName === "delta") {
          setMessages((current) => {
            const lastIndex = current.length - 1;
            const lastMessage = current[lastIndex];
            if (lastMessage?.role !== "assistant" || !lastMessage.streaming) return current;
            return [
              ...current.slice(0, lastIndex),
              { ...lastMessage, content: lastMessage.content + data.text },
            ];
          });
        }
        if (eventName === "reset") {
          setMessages((current) => {
            const lastIndex = current.length - 1;
            const lastMessage = current[lastIndex];
            if (lastMessage?.role !== "assistant" || !lastMessage.streaming) return current;
            return [
              ...current.slice(0, lastIndex),
              { ...lastMessage, content: "" },
            ];
          });
        }
        if (eventName === "done") {
          setMessages((current) => {
            const lastIndex = current.length - 1;
            const lastMessage = current[lastIndex];
            if (lastMessage?.role !== "assistant" || !lastMessage.streaming) return current;
            return [
              ...current.slice(0, lastIndex),
              {
                ...lastMessage,
                content: data.response ?? lastMessage.content,
                streaming: false,
                createdAt: data.createdAt || new Date().toISOString(),
              },
            ];
          });
        }
      });
      if (!completed) throw new Error("The connection ended before the assistant finished. Please retry.");
      failedRequestRef.current = null;
      setFailedPrompt("");
      try {
        await refreshHistory();
      } catch {
        setError("Your message was sent, but conversation history could not refresh.");
      }
    } catch (requestError) {
      if (authKeyRef.current !== requestAuthKey) return;
      if (requestError.name !== "AbortError") {
        failedRequestRef.current = { text, requestId, conversationId: requestConversationId };
        setError(requestError.message || getErrorMessage(requestError));
        setFailedPrompt(text);
      } else if (failedRequestRef.current?.requestId === requestId) {
        failedRequestRef.current = null;
      }
      setMessages((current) => {
        const lastIndex = current.length - 1;
        return current[lastIndex]?.role === "assistant" && current[lastIndex].streaming
          ? current.slice(0, lastIndex)
          : current;
      });
    } finally {
      if (authKeyRef.current === requestAuthKey) {
        requestAbortRef.current = null;
        sendingRef.current = false;
        setIsLoading(false);
      }
    }
  };

  const submitMessage = (event) => {
    event.preventDefault();
    sendMessage(message);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(message);
    }
  };

  return (
    <div className="shopus-chatbot">
      {isOpen && (
        <section className="shopus-chat-window" aria-label="Shopus Assistant" aria-modal="false">
          <header className="shopus-chat-header">
            <div className="shopus-chat-brand">
              <span className="shopus-chat-avatar" aria-hidden="true">S</span>
              <div>
                <h2>Shopus Assistant</h2>
                <p><span className="shopus-chat-online-dot" /> Online</p>
              </div>
            </div>
            <div className="shopus-chat-header-actions">
              <button type="button" onClick={startNewConversation} aria-label="Start a new conversation" title="New conversation" disabled={isLoading}>＋</button>
              <button type="button" onClick={clearConversation} aria-label="Clear conversation" title="Clear conversation" disabled={isLoading}>⌫</button>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Minimize assistant" title="Minimize">−</button>
            </div>
          </header>

          {conversations.length > 0 && (
            <div className="shopus-chat-history">
              <label htmlFor="shopus-chat-history">Recent conversations</label>
              <select
                id="shopus-chat-history"
                value={conversationId || ""}
                disabled={isLoading || isHistoryLoading}
                onChange={(event) => event.target.value && selectConversation(event.target.value)}
              >
                <option value="" disabled>Select a conversation</option>
                {conversations.map((conversation) => (
                  <option value={conversation.id} key={conversation.id}>{conversation.title || "Conversation"}</option>
                ))}
              </select>
            </div>
          )}

          <div className="shopus-chat-messages" aria-live="polite" aria-busy={isLoading || isHistoryLoading}>
            {isHistoryLoading && <p className="shopus-chat-status">Loading conversation…</p>}
            {!isHistoryLoading && messages.map((entry, index) => (
              <div className={`shopus-chat-message shopus-chat-message-${entry.role}`} key={`${entry.createdAt || "message"}-${index}`}>
                <div className="shopus-chat-bubble">
                  {entry.role === "user"
                    ? <div className="shopus-chat-user-text">{entry.content}</div>
                    : entry.streaming && !entry.content
                      ? (
                        <div className="shopus-chat-typing" role="status">
                          <span /><span /><span />
                          <span className="shopus-chat-sr-only">Assistant is responding</span>
                        </div>
                      )
                    : (
                      <Suspense fallback={(
                        <div className={`shopus-chat-markdown${entry.streaming ? " shopus-chat-markdown-streaming" : ""}`}>
                          {entry.content}
                        </div>
                      )}>
                        <ChatMessageContent
                          content={entry.content}
                          isStreaming={entry.streaming}
                        />
                      </Suspense>
                    )}
                </div>
                <time dateTime={entry.createdAt || undefined}>
                  {entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                </time>
              </div>
            ))}
            {!conversationId && messages.length === 1 && !isHistoryLoading && (
              <div className="shopus-chat-suggestions">
                <p>Try asking</p>
                {getSuggestedQuestions(role).map((question) => (
                  <button type="button" key={question} onClick={() => sendMessage(question)}>{question}</button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="shopus-chat-error" role="alert">
              <span>{error}</span>
              {failedPrompt && (
                <button type="button" onClick={() => sendMessage(failedPrompt, { retry: true })}>Retry</button>
              )}
            </div>
          )}

          <form className="shopus-chat-composer" onSubmit={submitMessage}>
            <textarea
              aria-label="Your message"
              placeholder="Ask me anything…"
              value={message}
              maxLength={2000}
              rows={1}
              ref={textareaRef}
              onChange={(event) => {
                setMessage(event.target.value);
                event.target.style.height = "auto";
                event.target.style.height = `${Math.min(event.target.scrollHeight, 140)}px`;
              }}
              onKeyDown={handleKeyDown}
              disabled={isLoading || isHistoryLoading}
            />
            <button type="submit" disabled={!message.trim() || isLoading || isHistoryLoading} aria-label="Send message">
              <span aria-hidden="true">↑</span>
            </button>
            <p>Enter to send · Shift + Enter for a new line</p>
          </form>
        </section>
      )}

      <button
        className="shopus-chat-toggle"
        type="button"
        aria-label={isOpen ? "Close Shopus Assistant" : "Open Shopus Assistant"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <span aria-hidden="true">×</span> : <span aria-hidden="true">✦</span>}
      </button>
    </div>
  );
}

export default Chatbot;
