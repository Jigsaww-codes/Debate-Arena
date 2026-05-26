import { useState, useRef, useEffect } from "react";

const TOPICS = [
  "Social media does more harm than good",
  "AI will replace most human jobs",
  "Climate change requires immediate drastic action",
  "Universal Basic Income should be implemented",
  "Space exploration is worth the cost",
  "Democracy is the best form of government",
  "Capitalism is the root of inequality",
  "Genetic engineering of humans should be allowed",
];

const FALLACY_COLORS = {
  "Ad Hominem": "#ff6b6b",
  "Straw Man": "#ffa94d",
  "False Dichotomy": "#ffd43b",
  "Appeal to Authority": "#69db7c",
  "Slippery Slope": "#74c0fc",
  "Circular Reasoning": "#da77f2",
  "Hasty Generalization": "#f783ac",
  "Appeal to Emotion": "#ff922b",
  None: "#51cf66",
};

const SYSTEM_PROMPT = `You are a master debater and logic analyst. The user will argue a position on a topic. Your job is to:
1. Counter their argument with sharp, logical rebuttals
2. Score their argument out of 10 based on logic, evidence quality, and coherence
3. Detect any logical fallacies in their argument

Respond ONLY with a valid JSON object in this exact format (no markdown, no backticks):
{
  "rebuttal": "Your counter-argument here (2-4 sentences, sharp and intellectual)",
  "score": 7,
  "scoreReason": "Brief reason for the score (1 sentence)",
  "fallacy": "Name of fallacy or None",
  "fallacyExplanation": "Brief explanation of the fallacy found, or empty string if none",
  "strengthOfYourPosition": "Rate how strong the AI's counter-position is: Weak / Moderate / Strong / Overwhelming"
}`;

export default function App() {
  const [phase, setPhase] = useState("landing"); // landing | setup | debate | summary
  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [userSide, setUserSide] = useState(""); // FOR | AGAINST
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [round, setRound] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [fallacies, setFallacies] = useState([]);
  const [scores, setScores] = useState([]);
  const [activeTab, setActiveTab] = useState("debate");
  const messagesEndRef = useRef(null);
  const MAX_ROUNDS = 5;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const startDebate = () => {
    const finalTopic = topic === "custom" ? customTopic : topic;
    if (!finalTopic || !userSide) return;
    setPhase("debate");
    setMessages([
      {
        role: "ai",
        content: `The motion is: **"${finalTopic}"**\n\nYou are arguing **${userSide}** this motion. I will take the opposing position.\n\nMake your opening argument. You have ${MAX_ROUNDS} rounds. Choose your words carefully — I will score your logic and expose any fallacies.`,
        type: "intro",
      },
    ]);
  };

  const sendArgument = async () => {
    if (!input.trim() || loading || round >= MAX_ROUNDS) return;
    const userMsg = input.trim();
    setInput("");
    const newRound = round + 1;
    setRound(newRound);

    const finalTopic = topic === "custom" ? customTopic : topic;
    const userPosition = userSide === "FOR" ? "in favor of" : "against";

    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    const conversationHistory = messages
      .filter((m) => m.role !== "ai" || m.type !== "intro")
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content:
          m.role === "ai"
            ? m.rawRebuttal || m.content
            : m.content,
      }));

    conversationHistory.push({
      role: "user",
      content: `Topic: "${finalTopic}". I am arguing ${userPosition} it. Round ${newRound}/${MAX_ROUNDS}. My argument: ${userMsg}`,
    });

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: conversationHistory,
        }),
      });

      const data = await response.json();
      const raw = data.content?.map((c) => c.text || "").join("") || "{}";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);

      const aiMsg = {
        role: "ai",
        content: parsed.rebuttal,
        rawRebuttal: parsed.rebuttal,
        score: parsed.score,
        scoreReason: parsed.scoreReason,
        fallacy: parsed.fallacy,
        fallacyExplanation: parsed.fallacyExplanation,
        strengthOfYourPosition: parsed.strengthOfYourPosition,
        round: newRound,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setTotalScore((s) => s + parsed.score);
      setScores((s) => [...s, parsed.score]);
      if (parsed.fallacy && parsed.fallacy !== "None") {
        setFallacies((f) => [...f, { fallacy: parsed.fallacy, round: newRound, explanation: parsed.fallacyExplanation }]);
      }

      if (newRound >= MAX_ROUNDS) {
        setTimeout(() => setPhase("summary"), 1500);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "I encountered an error analyzing your argument. Please try again.", type: "error" },
      ]);
    }
    setLoading(false);
  };

  const avgScore = scores.length ? (totalScore / scores.length).toFixed(1) : 0;

  const getVerdict = () => {
    if (avgScore >= 8) return { text: "Exceptional Debater", color: "#69db7c", emoji: "🏆" };
    if (avgScore >= 6) return { text: "Competent Arguer", color: "#74c0fc", emoji: "🎯" };
    if (avgScore >= 4) return { text: "Needs Improvement", color: "#ffa94d", emoji: "📚" };
    return { text: "Logic Needs Work", color: "#ff6b6b", emoji: "⚠️" };
  };

  const finalTopic = topic === "custom" ? customTopic : topic;

  return (
    <div style={styles.root}>
      {/* Animated background */}
      <div style={styles.bg}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{ ...styles.orb, ...orbPositions[i] }} />
        ))}
      </div>

      {/* LANDING */}
      {phase === "landing" && (
        <div style={styles.landing}>
          <div style={styles.badge}>POWERED BY CLAUDE AI</div>
          <h1 style={styles.heroTitle}>
            <span style={styles.heroAccent}>ARGUE.</span>{" "}
            <span style={styles.heroAccent2}>SCORE.</span>{" "}
            <span style={{ color: "#fff" }}>WIN.</span>
          </h1>
          <p style={styles.heroSub}>
            Step into the arena. Make your case. AI will counter every argument,
            score your logic, and expose your fallacies.
          </p>
          <div style={styles.pillRow}>
            {["Logic Scoring", "Fallacy Detection", "Real-time Rebuttals", "5-Round Debates"].map((p) => (
              <span key={p} style={styles.pill}>{p}</span>
            ))}
          </div>
          <button style={styles.ctaBtn} onClick={() => setPhase("setup")}>
            Enter the Arena →
          </button>
          <p style={styles.heroNote}>No signup required. Pure intellectual combat.</p>
        </div>
      )}

      {/* SETUP */}
      {phase === "setup" && (
        <div style={styles.setup}>
          <button style={styles.backBtn} onClick={() => setPhase("landing")}>← Back</button>
          <h2 style={styles.setupTitle}>Choose Your Battle</h2>
          <p style={styles.setupSub}>Select a topic and pick your side</p>

          <div style={styles.topicGrid}>
            {TOPICS.map((t) => (
              <button
                key={t}
                style={{ ...styles.topicCard, ...(topic === t ? styles.topicCardActive : {}) }}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
            <button
              style={{ ...styles.topicCard, ...(topic === "custom" ? styles.topicCardActive : {}), gridColumn: "1 / -1" }}
              onClick={() => setTopic("custom")}
            >
              ✏️ Custom Topic
            </button>
          </div>

          {topic === "custom" && (
            <input
              style={styles.customInput}
              placeholder="Type your debate topic..."
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
            />
          )}

          {topic && (
            <div style={styles.sideSection}>
              <p style={styles.sideLabel}>Your position on: <em>"{finalTopic}"</em></p>
              <div style={styles.sideRow}>
                <button
                  style={{ ...styles.sideBtn, ...styles.forBtn, ...(userSide === "FOR" ? styles.sideBtnActive : {}) }}
                  onClick={() => setUserSide("FOR")}
                >
                  👍 FOR
                </button>
                <button
                  style={{ ...styles.sideBtn, ...styles.againstBtn, ...(userSide === "AGAINST" ? styles.sideBtnActiveAgainst : {}) }}
                  onClick={() => setUserSide("AGAINST")}
                >
                  👎 AGAINST
                </button>
              </div>
            </div>
          )}

          {topic && userSide && (
            <button style={styles.ctaBtn} onClick={startDebate}>
              Begin Debate →
            </button>
          )}
        </div>
      )}

      {/* DEBATE */}
      {phase === "debate" && (
        <div style={styles.debateLayout}>
          {/* Header */}
          <div style={styles.debateHeader}>
            <div style={styles.topicBadge}>📜 {finalTopic}</div>
            <div style={styles.headerRight}>
              <div style={styles.roundPill}>
                Round {Math.min(round + 1, MAX_ROUNDS)} / {MAX_ROUNDS}
              </div>
              <div style={styles.scorePill}>Avg Score: {scores.length ? avgScore : "—"}</div>
            </div>
          </div>

          {/* Tab nav */}
          <div style={styles.tabNav}>
            <button style={{ ...styles.tab, ...(activeTab === "debate" ? styles.tabActive : {}) }} onClick={() => setActiveTab("debate")}>💬 Debate</button>
            <button style={{ ...styles.tab, ...(activeTab === "scores" ? styles.tabActive : {}) }} onClick={() => setActiveTab("scores")}>📊 Scores</button>
            <button style={{ ...styles.tab, ...(activeTab === "fallacies" ? styles.tabActive : {}) }} onClick={() => setActiveTab("fallacies")}>
              ⚠️ Fallacies {fallacies.length > 0 && <span style={styles.badge2}>{fallacies.length}</span>}
            </button>
          </div>

          {activeTab === "debate" && (
            <>
              <div style={styles.messages}>
                {messages.map((msg, i) => (
                  <div key={i} style={msg.role === "user" ? styles.userBubbleWrap : styles.aiBubbleWrap}>
                    {msg.role === "ai" && (
                      <div style={styles.aiAvatar}>⚔️</div>
                    )}
                    <div style={msg.role === "user" ? styles.userBubble : msg.type === "intro" ? styles.introBubble : styles.aiBubble}>
                      <div style={styles.msgText}>
                        {msg.content.split("**").map((part, j) =>
                          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                        )}
                      </div>
                      {msg.score !== undefined && (
                        <div style={styles.scoreRow}>
                          <div style={styles.scoreChip}>
                            <span style={{ ...styles.scoreNum, color: scoreColor(msg.score) }}>{msg.score}</span>
                            <span style={styles.scoreDen}>/10</span>
                          </div>
                          <span style={styles.scoreReason}>{msg.scoreReason}</span>
                          {msg.fallacy && msg.fallacy !== "None" && (
                            <span style={{ ...styles.fallacyChip, background: FALLACY_COLORS[msg.fallacy] || "#ff6b6b" }}>
                              ⚠️ {msg.fallacy}
                            </span>
                          )}
                        </div>
                      )}
                      {msg.strengthOfYourPosition && (
                        <div style={styles.strengthRow}>
                          AI Confidence: <strong>{msg.strengthOfYourPosition}</strong>
                        </div>
                      )}
                    </div>
                    {msg.role === "user" && <div style={styles.userAvatar}>🧠</div>}
                  </div>
                ))}
                {loading && (
                  <div style={styles.aiBubbleWrap}>
                    <div style={styles.aiAvatar}>⚔️</div>
                    <div style={styles.aiBubble}>
                      <div style={styles.typing}>
                        <span /><span /><span />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {round < MAX_ROUNDS ? (
                <div style={styles.inputArea}>
                  <textarea
                    style={styles.textarea}
                    placeholder="Make your argument... Be logical, be bold."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendArgument(); } }}
                    rows={3}
                  />
                  <button style={{ ...styles.sendBtn, ...(loading || !input.trim() ? styles.sendBtnDisabled : {}) }} onClick={sendArgument} disabled={loading || !input.trim()}>
                    {loading ? "⏳" : "⚔️ Argue"}
                  </button>
                </div>
              ) : (
                <div style={styles.endBanner}>
                  All {MAX_ROUNDS} rounds complete!{" "}
                  <button style={styles.summaryBtn} onClick={() => setPhase("summary")}>View Summary →</button>
                </div>
              )}
            </>
          )}

          {activeTab === "scores" && (
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Round-by-Round Logic Scores</h3>
              {scores.length === 0 ? (
                <p style={styles.emptyState}>No rounds scored yet. Start debating!</p>
              ) : (
                scores.map((s, i) => (
                  <div key={i} style={styles.scoreBar}>
                    <span style={styles.scoreBarLabel}>Round {i + 1}</span>
                    <div style={styles.scoreBarTrack}>
                      <div style={{ ...styles.scoreBarFill, width: `${s * 10}%`, background: scoreColor(s) }} />
                    </div>
                    <span style={{ ...styles.scoreBarNum, color: scoreColor(s) }}>{s}/10</span>
                  </div>
                ))
              )}
              {scores.length > 0 && (
                <div style={styles.avgRow}>
                  Average: <strong style={{ color: scoreColor(+avgScore) }}>{avgScore}/10</strong>
                </div>
              )}
            </div>
          )}

          {activeTab === "fallacies" && (
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Logical Fallacies Detected</h3>
              {fallacies.length === 0 ? (
                <p style={styles.emptyState}>✅ No fallacies detected so far. Clean arguing!</p>
              ) : (
                fallacies.map((f, i) => (
                  <div key={i} style={styles.fallacyCard}>
                    <div style={{ ...styles.fallacyTag, background: FALLACY_COLORS[f.fallacy] || "#ff6b6b" }}>
                      {f.fallacy}
                    </div>
                    <div style={styles.fallacyMeta}>Round {f.round}</div>
                    <p style={styles.fallacyDesc}>{f.explanation}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* SUMMARY */}
      {phase === "summary" && (
        <div style={styles.summary}>
          <div style={styles.summaryCard}>
            <div style={styles.trophyZone}>
              <div style={styles.trophyEmoji}>{getVerdict().emoji}</div>
              <h2 style={{ ...styles.verdictText, color: getVerdict().color }}>{getVerdict().text}</h2>
            </div>
            <div style={styles.topicDisplay}>"{finalTopic}"</div>
            <div style={styles.sideDisplay}>You argued: <strong>{userSide}</strong></div>

            <div style={styles.statsGrid}>
              <div style={styles.statBox}>
                <div style={{ ...styles.statNum, color: scoreColor(+avgScore) }}>{avgScore}</div>
                <div style={styles.statLabel}>Avg Score</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statNum}>{MAX_ROUNDS}</div>
                <div style={styles.statLabel}>Rounds</div>
              </div>
              <div style={styles.statBox}>
                <div style={{ ...styles.statNum, color: fallacies.length > 0 ? "#ff6b6b" : "#69db7c" }}>{fallacies.length}</div>
                <div style={styles.statLabel}>Fallacies</div>
              </div>
              <div style={styles.statBox}>
                <div style={{ ...styles.statNum, color: "#74c0fc" }}>{scores.filter((s) => s >= 7).length}</div>
                <div style={styles.statLabel}>Strong Rounds</div>
              </div>
            </div>

            {fallacies.length > 0 && (
              <div style={styles.fallacySummary}>
                <p style={styles.fallacySummaryTitle}>⚠️ Fallacies to work on:</p>
                {fallacies.map((f, i) => (
                  <span key={i} style={{ ...styles.fallacyChip, background: FALLACY_COLORS[f.fallacy] || "#ff6b6b", margin: "4px" }}>
                    {f.fallacy}
                  </span>
                ))}
              </div>
            )}

            <div style={styles.summaryActions}>
              <button style={styles.ctaBtn} onClick={() => {
                setPhase("setup"); setMessages([]); setRound(0); setTotalScore(0);
                setFallacies([]); setScores([]); setTopic(""); setUserSide(""); setActiveTab("debate");
              }}>
                🔄 New Debate
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1a1a2e; }
        ::-webkit-scrollbar-thumb { background: #444; border-radius: 3px; }
        @keyframes float { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-30px) scale(1.05); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes typing { 0%,60%,100% { transform:translateY(0); opacity:.4; } 30% { transform:translateY(-6px); opacity:1; } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.6; } }
        .orb { animation: float var(--dur,12s) ease-in-out infinite; }
      `}</style>
    </div>
  );
}

const orbPositions = [
  { top: "10%", left: "5%", "--dur": "14s", background: "radial-gradient(circle, rgba(99,102,241,0.3), transparent 70%)", width: 400, height: 400 },
  { top: "50%", right: "5%", "--dur": "18s", background: "radial-gradient(circle, rgba(236,72,153,0.25), transparent 70%)", width: 350, height: 350 },
  { bottom: "10%", left: "20%", "--dur": "16s", background: "radial-gradient(circle, rgba(16,185,129,0.2), transparent 70%)", width: 300, height: 300 },
  { top: "30%", left: "40%", "--dur": "20s", background: "radial-gradient(circle, rgba(245,158,11,0.15), transparent 70%)", width: 250, height: 250 },
  { top: "70%", right: "20%", "--dur": "13s", background: "radial-gradient(circle, rgba(59,130,246,0.2), transparent 70%)", width: 200, height: 200 },
  { top: "5%", right: "30%", "--dur": "17s", background: "radial-gradient(circle, rgba(168,85,247,0.2), transparent 70%)", width: 180, height: 180 },
];

function scoreColor(s) {
  if (s >= 8) return "#69db7c";
  if (s >= 6) return "#74c0fc";
  if (s >= 4) return "#ffa94d";
  return "#ff6b6b";
}

const styles = {
  root: { minHeight: "100vh", background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif", color: "#fff", position: "relative", overflow: "hidden" },
  bg: { position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" },
  orb: { position: "absolute", borderRadius: "50%", filter: "blur(60px)" },

  // Landing
  landing: { position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center", animation: "fadeUp .8s ease both" },
  badge: { background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.5)", color: "#a5b4fc", padding: "6px 18px", borderRadius: 999, fontSize: 11, letterSpacing: 2, marginBottom: 32, fontWeight: 600 },
  heroTitle: { fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(64px, 12vw, 120px)", lineHeight: 0.95, marginBottom: 24, letterSpacing: 2 },
  heroAccent: { color: "#6366f1" },
  heroAccent2: { color: "#ec4899" },
  heroSub: { maxWidth: 520, color: "#94a3b8", fontSize: 18, lineHeight: 1.6, marginBottom: 32 },
  pillRow: { display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 40 },
  pill: { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", padding: "6px 16px", borderRadius: 999, fontSize: 13, color: "#cbd5e1" },
  ctaBtn: { background: "linear-gradient(135deg, #6366f1, #ec4899)", color: "#fff", border: "none", padding: "16px 42px", borderRadius: 12, fontSize: 17, fontWeight: 700, cursor: "pointer", letterSpacing: 0.5, transition: "all .2s", boxShadow: "0 8px 32px rgba(99,102,241,0.4)" },
  heroNote: { marginTop: 16, color: "#475569", fontSize: 13 },

  // Setup
  setup: { position: "relative", zIndex: 1, maxWidth: 720, margin: "0 auto", padding: "40px 20px", animation: "fadeUp .5s ease both" },
  backBtn: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", padding: "8px 18px", borderRadius: 8, cursor: "pointer", marginBottom: 32, fontSize: 14 },
  setupTitle: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 52, letterSpacing: 2, marginBottom: 8 },
  setupSub: { color: "#64748b", marginBottom: 32, fontSize: 16 },
  topicGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12, marginBottom: 24 },
  topicCard: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1", padding: "14px 16px", borderRadius: 10, cursor: "pointer", fontSize: 14, textAlign: "left", transition: "all .2s", lineHeight: 1.4 },
  topicCardActive: { background: "rgba(99,102,241,0.2)", border: "1px solid #6366f1", color: "#fff" },
  customInput: { width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", padding: "14px 18px", borderRadius: 10, fontSize: 15, marginBottom: 24, outline: "none" },
  sideSection: { marginBottom: 32 },
  sideLabel: { color: "#94a3b8", marginBottom: 16, fontSize: 15 },
  sideRow: { display: "flex", gap: 16 },
  sideBtn: { flex: 1, padding: "16px", borderRadius: 12, border: "2px solid transparent", fontSize: 18, fontWeight: 700, cursor: "pointer", transition: "all .2s" },
  forBtn: { background: "rgba(105,219,124,0.1)", color: "#69db7c", border: "2px solid rgba(105,219,124,0.3)" },
  againstBtn: { background: "rgba(255,107,107,0.1)", color: "#ff6b6b", border: "2px solid rgba(255,107,107,0.3)" },
  sideBtnActive: { background: "rgba(105,219,124,0.25)", border: "2px solid #69db7c" },
  sideBtnActiveAgainst: { background: "rgba(255,107,107,0.25)", border: "2px solid #ff6b6b" },

  // Debate layout
  debateLayout: { position: "relative", zIndex: 1, maxWidth: 860, margin: "0 auto", padding: "20px", height: "100vh", display: "flex", flexDirection: "column" },
  debateHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.08)", marginBottom: 12, flexWrap: "wrap", gap: 8 },
  topicBadge: { background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", padding: "6px 14px", borderRadius: 8, fontSize: 13, color: "#a5b4fc", maxWidth: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  headerRight: { display: "flex", gap: 10 },
  roundPill: { background: "rgba(255,255,255,0.06)", padding: "6px 14px", borderRadius: 8, fontSize: 13, color: "#94a3b8" },
  scorePill: { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", padding: "6px 14px", borderRadius: 8, fontSize: 13, color: "#6ee7b7" },

  // Tabs
  tabNav: { display: "flex", gap: 4, marginBottom: 12 },
  tab: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500, transition: "all .2s", position: "relative" },
  tabActive: { background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)", color: "#a5b4fc" },
  badge2: { background: "#ef4444", color: "#fff", borderRadius: 999, fontSize: 10, padding: "1px 6px", marginLeft: 6, fontWeight: 700 },

  // Messages
  messages: { flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16, paddingRight: 4 },
  userBubbleWrap: { display: "flex", justifyContent: "flex-end", alignItems: "flex-start", gap: 10 },
  aiBubbleWrap: { display: "flex", justifyContent: "flex-start", alignItems: "flex-start", gap: 10 },
  userAvatar: { width: 36, height: 36, borderRadius: 10, background: "rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 },
  aiAvatar: { width: 36, height: 36, borderRadius: 10, background: "rgba(236,72,153,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 },
  userBubble: { background: "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(99,102,241,0.1))", border: "1px solid rgba(99,102,241,0.3)", padding: "14px 18px", borderRadius: "16px 4px 16px 16px", maxWidth: "75%", color: "#e2e8f0", fontSize: 15, lineHeight: 1.6 },
  aiBubble: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "14px 18px", borderRadius: "4px 16px 16px 16px", maxWidth: "80%", color: "#e2e8f0", fontSize: 15, lineHeight: 1.6 },
  introBubble: { background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.2)", padding: "16px 20px", borderRadius: "4px 16px 16px 16px", maxWidth: "85%", color: "#a7f3d0", fontSize: 15, lineHeight: 1.7 },
  msgText: { marginBottom: 4 },
  scoreRow: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.07)" },
  scoreChip: { display: "flex", alignItems: "baseline", background: "rgba(0,0,0,0.3)", padding: "3px 10px", borderRadius: 6 },
  scoreNum: { fontSize: 18, fontWeight: 800, fontFamily: "'Bebas Neue', sans-serif" },
  scoreDen: { fontSize: 11, color: "#64748b", marginLeft: 2 },
  scoreReason: { color: "#64748b", fontSize: 12, flex: 1 },
  fallacyChip: { fontSize: 11, padding: "3px 10px", borderRadius: 999, color: "#000", fontWeight: 700 },
  strengthRow: { marginTop: 6, fontSize: 12, color: "#64748b" },
  typing: { display: "flex", gap: 5, padding: "4px 0", "& span": { width: 8, height: 8, borderRadius: "50%", background: "#6366f1", display: "inline-block", animation: "typing 1.2s ease infinite" } },

  // Input
  inputArea: { display: "flex", gap: 10, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.07)", marginTop: 8 },
  textarea: { flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", padding: "12px 16px", borderRadius: 12, fontSize: 15, resize: "none", outline: "none", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 },
  sendBtn: { background: "linear-gradient(135deg, #6366f1, #ec4899)", color: "#fff", border: "none", padding: "12px 24px", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", alignSelf: "flex-end" },
  sendBtnDisabled: { opacity: 0.4, cursor: "not-allowed" },
  endBanner: { textAlign: "center", padding: "16px", color: "#94a3b8", borderTop: "1px solid rgba(255,255,255,0.07)", marginTop: 8 },
  summaryBtn: { background: "linear-gradient(135deg,#6366f1,#ec4899)", color: "#fff", border: "none", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 700, marginLeft: 12 },

  // Panel (scores/fallacies)
  panel: { flex: 1, overflowY: "auto", padding: "8px 4px" },
  panelTitle: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#e2e8f0" },
  emptyState: { color: "#475569", textAlign: "center", marginTop: 60, fontSize: 16 },
  scoreBar: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14 },
  scoreBarLabel: { width: 60, color: "#64748b", fontSize: 13 },
  scoreBarTrack: { flex: 1, height: 8, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" },
  scoreBarFill: { height: "100%", borderRadius: 4, transition: "width 1s ease" },
  scoreBarNum: { width: 40, fontSize: 14, fontWeight: 700, textAlign: "right" },
  avgRow: { marginTop: 16, fontSize: 16, color: "#94a3b8", borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 16 },
  fallacyCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "14px 16px", marginBottom: 12 },
  fallacyTag: { display: "inline-block", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700, color: "#000", marginBottom: 6 },
  fallacyMeta: { fontSize: 12, color: "#475569", marginBottom: 8 },
  fallacyDesc: { color: "#94a3b8", fontSize: 14, lineHeight: 1.5 },

  // Summary
  summary: { position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "fadeUp .6s ease both" },
  summaryCard: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: "48px 40px", maxWidth: 560, width: "100%", textAlign: "center" },
  trophyZone: { marginBottom: 24 },
  trophyEmoji: { fontSize: 64, marginBottom: 12 },
  verdictText: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 48, letterSpacing: 2 },
  topicDisplay: { color: "#94a3b8", fontStyle: "italic", marginBottom: 6, fontSize: 16 },
  sideDisplay: { color: "#64748b", fontSize: 14, marginBottom: 32 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 },
  statBox: { background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "20px 10px" },
  statNum: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 40, color: "#fff" },
  statLabel: { fontSize: 12, color: "#64748b", marginTop: 4 },
  fallacySummary: { marginBottom: 32 },
  fallacySummaryTitle: { color: "#94a3b8", fontSize: 14, marginBottom: 12 },
  summaryActions: {},
};
