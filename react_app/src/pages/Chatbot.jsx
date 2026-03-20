import React, { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { API_BASE_URL } from "../config";

const Chatbot = () => {
  const token = Cookies.get("token");
  const authHeader = useMemo(() => {
    if (!token) return {};
    return { Authorization: `Token ${token}` };
  }, [token]);

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadChat = async () => {
    setError("");
    try {
      const res = await axios.get(`${API_BASE_URL}/chatbot/`, {
        headers: authHeader,
      });
      setMessages(res.data || []);
    } catch (e) {
      setError("Failed to load chat history.");
    }
  };

  useEffect(() => {
    loadChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = async () => {
    const q = question.trim();
    if (!q) return;

    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/chatbot/`,
        { question: q },
        { headers: { ...authHeader, "Content-Type": "application/json" } }
      );
      // res.data includes {query, answer, created_at, ...}
      setMessages((prev) => [...prev, res.data]);
      setQuestion("");
    } catch (e) {
      if (e.response?.data) setError(typeof e.response.data === "string" ? e.response.data : JSON.stringify(e.response.data));
      else setError("Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 12 }}>Chatbot</h2>
      {error && (
        <div style={{ background: "#ffefef", color: "#b00000", padding: 10, borderRadius: 8, marginBottom: 12 }}>
          {error}
        </div>
      )}

      <div
        style={{
          border: "1px solid rgba(0,0,0,0.1)",
          borderRadius: 12,
          padding: 12,
          height: 420,
          overflowY: "auto",
          background: "#fafafa",
        }}
      >
        {messages.length === 0 ? (
          <div style={{ color: "#666" }}>Ask a question for Farmer/Customer help.</div>
        ) : (
          messages.map((m) => (
            <div key={m.id} style={{ marginBottom: 14 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>You: {m.query}</div>
              <div style={{ color: "#222" }}>
                Bot: {m.answer}
              </div>
              {m.created_at && (
                <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>{m.created_at}</div>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type your query..."
          style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.15)" }}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid rgba(0,0,0,0.15)",
            background: "#1a73e8",
            color: "white",
            cursor: "pointer",
          }}
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default Chatbot;

