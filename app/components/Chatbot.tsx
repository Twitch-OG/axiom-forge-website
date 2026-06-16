"use client";
import { useState, useRef, useEffect } from "react";

type Message = { role: "user" | "assistant"; content: string };

const CYAN = "#00C8E0";
const BG = "#0a0a10";
const SURFACE = "rgba(10,10,20,0.95)";
const BORDER = "rgba(0,200,224,0.25)";
const MUTED = "rgba(176,181,200,0.55)";
const FONT = "'Roboto Mono', monospace";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "> AXIOM RESPONSE CONSOLE INITIALIZED\n> How can we assist you, Architect?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [blink, setBlink] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    const t = setInterval(() => setBlink(b => !b), 600);
    return () => clearInterval(t);
  }, []);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply ?? "> ERROR: No response received." }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "> CONNECTION ERROR\n> Please contact us at hello@axiomforgearchitects.com" }]);
    }
    setLoading(false);
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed", bottom: "2rem", right: "2rem", zIndex: 999,
          width: "52px", height: "52px",
          background: BG, border: `1px solid ${CYAN}`,
          color: CYAN, fontFamily: FONT, fontSize: "1.1rem",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 18px rgba(0,200,224,0.35)`,
          transition: "box-shadow 0.2s",
        }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 0 30px rgba(0,200,224,0.6)`)}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 18px rgba(0,200,224,0.35)`)}
        aria-label="Open A.R.C. terminal"
      >
        {open ? "✕" : ">_"}
      </button>

      {/* Terminal window */}
      {open && (
        <div style={{
          position: "fixed", bottom: "5.5rem", right: "2rem", zIndex: 998,
          width: "380px", maxWidth: "calc(100vw - 2rem)",
          background: SURFACE, border: `1px solid ${BORDER}`,
          display: "flex", flexDirection: "column",
          boxShadow: `0 0 40px rgba(0,200,224,0.15)`,
          fontFamily: FONT,
        }}>
          {/* Title bar */}
          <div style={{
            background: `rgba(0,200,224,0.07)`,
            borderBottom: `1px solid ${BORDER}`,
            padding: "8px 14px",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            {["#ff5f57","#ffbd2e","#28c840"].map((c, i) => (
              <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: c }} />
            ))}
            <span style={{ fontSize: 9, letterSpacing: ".25em", color: MUTED, margin: "0 auto", textTransform: "uppercase" }}>
              A.R.C. :: AXIOM RESPONSE CONSOLE
            </span>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: "auto", padding: "1rem",
            display: "flex", flexDirection: "column", gap: "0.75rem",
            maxHeight: "360px", fontSize: "11.5px", lineHeight: 1.7,
          }}>
            {messages.map((m, i) => (
              <div key={i}>
                {m.role === "user" ? (
                  <div style={{ color: "#f0f2f5" }}>
                    <span style={{ color: CYAN }}>{">"} </span>{m.content}
                  </div>
                ) : (
                  <div style={{ color: MUTED, whiteSpace: "pre-line" }}>{m.content}</div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ color: MUTED }}>
                {">"} PROCESSING<span style={{ opacity: blink ? 1 : 0 }}>█</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input row */}
          <div style={{
            borderTop: `1px solid ${BORDER}`,
            padding: "0.6rem 0.75rem",
            display: "flex", alignItems: "center", gap: "0.5rem",
          }}>
            <span style={{ color: CYAN, fontSize: "12px" }}>{">"}</span>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="type your query..."
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#f0f2f5", fontFamily: FONT, fontSize: "11.5px",
                caretColor: CYAN,
              }}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              style={{
                background: "transparent", border: `1px solid ${CYAN}`,
                color: CYAN, fontFamily: FONT, fontSize: "10px",
                letterSpacing: ".2em", padding: "4px 10px",
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                opacity: loading || !input.trim() ? 0.4 : 1,
                textTransform: "uppercase",
              }}
            >
              SEND
            </button>
          </div>
        </div>
      )}
    </>
  );
}
