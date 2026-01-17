/**
 * Astra AI - Main Application Component
 * Customer Support Chat Interface
 */

import { useState, useRef, useEffect } from "react";

// Demo credentials (from seed data - in production, use auth)
const DEMO_CUSTOMER_ID = "cmkhd4sji00007k10rwkejgz0";
const DEMO_THREAD_ID = "cmkhd4sng00037k10jw8axba4";

type Message = {
  sender: "customer" | "agent";
  body: string;
};

const THINKING_PHRASES = [
  "Analyzing your request...",
  "Checking our records...",
  "Looking into this...",
  "Processing...",
];

function getRandomThinkingPhrase() {
  return THINKING_PHRASES[Math.floor(Math.random() * THINKING_PHRASES.length)];
}

function formatAgentResponse(raw: string): string {
  // Clean up internal metadata from response
  const cleaned = raw
    .split("\n")
    .filter(
      (line) =>
        !line.startsWith("Recommendation:") &&
        !line.startsWith("Here are the details:") &&
        !line.includes('"specialist"')
    )
    .join("\n")
    .trim();

  // Format order status responses
  if (cleaned.includes('"orderNumber"') || cleaned.includes('"orderStatus"')) {
    try {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        const data = JSON.parse(match[0]);
        return `📦 **Order Status**

Your order **${data.orderNumber || "N/A"}** is currently **${data.orderStatus || "Unknown"}**.

${data.tracking?.trackingNumber ? `• Tracking: ${data.tracking.trackingNumber}` : ""}
${data.totalAmount ? `• Total: $${data.totalAmount}` : ""}`;
      }
    } catch {
      // Fall through to cleaned response
    }
  }

  // Format billing responses
  if (cleaned.includes('"paymentStatus"') || cleaned.includes('"paidAmount"')) {
    try {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        const data = JSON.parse(match[0]);
        return `💳 **Payment Details**

• Status: ${data.paymentStatus || "Unknown"}
• Amount: $${data.paidAmount || "0.00"}
• Reference: ${data.referenceNumber || "N/A"}
${data.receiptUrl ? `• Receipt: [View Receipt](${data.receiptUrl})` : ""}`;
      }
    } catch {
      // Fall through to cleaned response
    }
  }

  // Support responses
  if (cleaned.includes("general support") || cleaned.includes("Processed")) {
    return `🛠️ **Support**

I'm here to help! Please describe your issue in detail, and I'll assist you.`;
  }

  return cleaned || "I'm here to help. How can I assist you today?";
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [thinkingText, setThinkingText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  // Rotate thinking phrases
  useEffect(() => {
    if (!isProcessing) return;
    
    setThinkingText(getRandomThinkingPhrase());
    const interval = setInterval(() => {
      setThinkingText(getRandomThinkingPhrase());
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isProcessing]);

  async function handleSendMessage() {
    if (!input.trim() || isProcessing) return;

    const customerMessage: Message = { sender: "customer", body: input };
    setMessages((prev) => [...prev, customerMessage]);
    setInput("");
    setIsProcessing(true);

    // Add placeholder for agent response
    let agentMessage: Message = { sender: "agent", body: "" };
    setMessages((prev) => [...prev, agentMessage]);

    try {
      const response = await fetch(
        "http://localhost:3001/api/chat/messages/stream",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerId: DEMO_CUSTOMER_ID || "demo-customer",
            threadId: DEMO_THREAD_ID || "demo-thread",
            message: customerMessage.body,
          }),
        }
      );

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        fullResponse += chunk;

        agentMessage = { ...agentMessage, body: fullResponse };
        setMessages((prev) => [...prev.slice(0, -1), agentMessage]);
      }

      // Format final response
      agentMessage = {
        ...agentMessage,
        body: formatAgentResponse(fullResponse),
      };
      setMessages((prev) => [...prev.slice(0, -1), agentMessage]);
    } catch (error) {
      console.error("Error:", error);
      agentMessage = {
        sender: "agent",
        body: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev.slice(0, -1), agentMessage]);
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.chatWindow}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerContent}>
            <span style={styles.logo}>✨</span>
            <div>
              <h1 style={styles.title}>Astra AI</h1>
              <p style={styles.subtitle}>Customer Support</p>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div style={styles.messagesContainer}>
          {messages.length === 0 && (
            <div style={styles.welcome}>
              <p style={styles.welcomeTitle}>Welcome to Astra AI Support</p>
              <p style={styles.welcomeText}>
                I can help you with orders, payments, and general support.
                How can I assist you today?
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                ...styles.message,
                ...(msg.sender === "customer"
                  ? styles.customerMessage
                  : styles.agentMessage),
              }}
            >
              <pre style={styles.messageText}>{msg.body}</pre>
            </div>
          ))}

          {isProcessing && (
            <div style={{ ...styles.message, ...styles.agentMessage }}>
              <div style={styles.thinking}>
                <span style={styles.thinkingDot}>●</span>
                <span style={styles.thinkingText}>{thinkingText}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={styles.inputContainer}>
          <textarea
            style={styles.input}
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            rows={2}
          />
          <button
            style={styles.sendButton}
            onClick={handleSendMessage}
            disabled={isProcessing || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  chatWindow: {
    width: "100%",
    maxWidth: "700px",
    height: "85vh",
    backgroundColor: "#0f0f1a",
    borderRadius: "16px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    border: "1px solid #2a2a4a",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
  },
  header: {
    padding: "20px 24px",
    background: "linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)",
    borderBottom: "1px solid #2a2a4a",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  logo: {
    fontSize: "28px",
  },
  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
    color: "#ffffff",
  },
  subtitle: {
    margin: 0,
    fontSize: "12px",
    color: "rgba(255, 255, 255, 0.8)",
  },
  messagesContainer: {
    flex: 1,
    overflowY: "auto",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  welcome: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#a0a0c0",
  },
  welcomeTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#e0e0f0",
    marginBottom: "8px",
  },
  welcomeText: {
    fontSize: "14px",
    lineHeight: "1.6",
  },
  message: {
    maxWidth: "80%",
    padding: "14px 18px",
    borderRadius: "16px",
    lineHeight: "1.5",
  },
  customerMessage: {
    alignSelf: "flex-end",
    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    color: "#ffffff",
    borderBottomRightRadius: "4px",
  },
  agentMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#1e1e32",
    color: "#e0e0f0",
    borderBottomLeftRadius: "4px",
    border: "1px solid #2a2a4a",
  },
  messageText: {
    margin: 0,
    whiteSpace: "pre-wrap",
    fontFamily: "inherit",
    fontSize: "14px",
  },
  thinking: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  thinkingDot: {
    animation: "pulse 1s infinite",
    color: "#8b5cf6",
  },
  thinkingText: {
    fontSize: "14px",
    color: "#a0a0c0",
    fontStyle: "italic",
  },
  inputContainer: {
    padding: "16px 20px",
    borderTop: "1px solid #2a2a4a",
    display: "flex",
    gap: "12px",
    backgroundColor: "#0f0f1a",
  },
  input: {
    flex: 1,
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #2a2a4a",
    backgroundColor: "#1e1e32",
    color: "#e0e0f0",
    fontSize: "14px",
    resize: "none",
    outline: "none",
    fontFamily: "inherit",
  },
  sendButton: {
    padding: "14px 24px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
};
