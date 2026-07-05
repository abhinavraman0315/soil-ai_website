import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api/v1";

// ── API service ───────────────────────────────────────────────────────────────
async function predictCrop(formData) {
  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      N: parseFloat(formData.N),
      P: parseFloat(formData.P),
      K: parseFloat(formData.K),
      temperature: parseFloat(formData.temperature),
      humidity: parseFloat(formData.humidity),
      ph: parseFloat(formData.ph),
      rainfall: parseFloat(formData.rainfall),
    }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || "Prediction failed");
  return data.data;
}

// ── Field config ──────────────────────────────────────────────────────────────
const FIELDS = [
  { key: "N",           label: "Nitrogen (N)",    unit: "kg/ha", min: 0,    max: 140,  step: 1,    placeholder: "0 – 140",   icon: "🌿" },
  { key: "P",           label: "Phosphorus (P)",  unit: "kg/ha", min: 5,    max: 145,  step: 1,    placeholder: "5 – 145",   icon: "🪨" },
  { key: "K",           label: "Potassium (K)",   unit: "kg/ha", min: 5,    max: 205,  step: 1,    placeholder: "5 – 205",   icon: "⚗️" },
  { key: "temperature", label: "Temperature",     unit: "°C",    min: 8,    max: 44,   step: 0.1,  placeholder: "8 – 44",    icon: "🌡️" },
  { key: "humidity",    label: "Humidity",        unit: "%",     min: 14,   max: 100,  step: 0.1,  placeholder: "14 – 100",  icon: "💧" },
  { key: "ph",          label: "Soil pH",         unit: "pH",    min: 3.5,  max: 10,   step: 0.1,  placeholder: "3.5 – 10",  icon: "🧪" },
  { key: "rainfall",    label: "Rainfall",        unit: "mm",    min: 20,   max: 300,  step: 0.1,  placeholder: "20 – 300",  icon: "🌧️" },
];

const INITIAL_FORM = { N: "", P: "", K: "", temperature: "", humidity: "", ph: "", rainfall: "" };

// ── Crop emoji map ────────────────────────────────────────────────────────────
const CROP_EMOJI = {
  rice: "🌾", maize: "🌽", chickpea: "🫘", kidneybeans: "🫘", pigeonpeas: "🫘",
  mothbeans: "🫘", mungbean: "🫘", blackgram: "🫘", lentil: "🫘", pomegranate: "🍎",
  banana: "🍌", mango: "🥭", grapes: "🍇", watermelon: "🍉", muskmelon: "🍈",
  apple: "🍎", orange: "🍊", papaya: "🍈", coconut: "🥥", cotton: "🌸",
  jute: "🌿", coffee: "☕",
};

// ── pH bar component ──────────────────────────────────────────────────────────
function PHBar({ ph }) {
  const pct = ((ph - 3.5) / (10 - 3.5)) * 100;
  const color = ph < 5.5 ? "#f87171" : ph <= 7.5 ? "#4ade80" : "#fb923c";
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.6s ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>
        <span>Acidic 3.5</span><span>Neutral 7</span><span>Alkaline 10</span>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  function validate() {
    const errs = {};
    FIELDS.forEach(({ key, min, max, label }) => {
      const val = parseFloat(form[key]);
      if (form[key] === "") errs[key] = `${label} is required`;
      else if (isNaN(val)) errs[key] = "Must be a number";
      else if (val < min || val > max) errs[key] = `Must be ${min} – ${max}`;
    });
    return errs;
  }

  function handleChange(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: null }));
  }

  async function handleSubmit() {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await predictCrop(form);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setResult(null);
    setError(null);
    setErrors({});
  }

  const crop = result?.crop_recommendation?.crop;
  const soil = result?.soil_analysis;
  const irrigation = result?.irrigation;

  return (
    <div style={styles.root}>
      {/* Background texture */}
      <div style={styles.bgGrid} />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🌱</span>
            <div>
              <div style={styles.logoTitle}>AgroSense AI</div>
              <div style={styles.logoSub}>Smart Agriculture System</div>
            </div>
          </div>
          <div style={styles.badge}>
            <span style={styles.badgeDot} />
            Model Accuracy: 99.31%
          </div>
        </div>
      </header>

      <main style={styles.main}>

        {/* Hero */}
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>
            What should you<br />
            <span style={styles.heroAccent}>grow this season?</span>
          </h1>
          <p style={styles.heroSub}>
            Enter your soil and climate data. Our Random Forest model analyses
            22 crop types and tells you exactly what to plant.
          </p>
        </div>

        <div style={styles.layout}>

          {/* ── Input Form ── */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.cardIcon}>📊</span>
              <div>
                <div style={styles.cardTitle}>Soil & Climate Data</div>
                <div style={styles.cardSub}>7 parameters required</div>
              </div>
            </div>

            <div style={styles.fieldGrid}>
              {FIELDS.map(({ key, label, unit, min, max, step, placeholder, icon }) => (
                <div key={key} style={styles.fieldWrap}>
                  <label style={styles.label}>
                    <span>{icon}</span>
                    <span>{label}</span>
                    <span style={styles.unitBadge}>{unit}</span>
                  </label>
                  <input
                    type="number"
                    min={min}
                    max={max}
                    step={step}
                    value={form[key]}
                    placeholder={placeholder}
                    onChange={(e) => handleChange(key, e.target.value)}
                    style={{
                      ...styles.input,
                      ...(errors[key] ? styles.inputError : {}),
                    }}
                  />
                  {key === "ph" && form.ph && !isNaN(parseFloat(form.ph)) && (
                    <PHBar ph={parseFloat(form.ph)} />
                  )}
                  {errors[key] && <div style={styles.errorMsg}>{errors[key]}</div>}
                </div>
              ))}
            </div>

            {error && (
              <div style={styles.apiError}>
                ⚠️ {error}
              </div>
            )}

            <div style={styles.btnRow}>
              <button onClick={handleReset} style={styles.btnSecondary}>
                Reset
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{ ...styles.btnPrimary, ...(loading ? styles.btnDisabled : {}) }}
              >
                {loading ? (
                  <span style={styles.spinner}>⟳ Analysing...</span>
                ) : (
                  "Analyse & Predict →"
                )}
              </button>
            </div>
          </div>

          {/* ── Results Panel ── */}
          <div style={styles.resultsCol}>

            {!result && !loading && (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🔬</div>
                <div style={styles.emptyTitle}>Awaiting soil data</div>
                <div style={styles.emptySub}>
                  Fill in the 7 parameters on the left and hit Analyse to get
                  your crop recommendation, soil health report, and irrigation advice.
                </div>
              </div>
            )}

            {loading && (
              <div style={styles.emptyState}>
                <div style={{ fontSize: 48, animation: "spin 1s linear infinite" }}>⟳</div>
                <div style={styles.emptyTitle}>Running inference...</div>
                <div style={styles.emptySub}>Random Forest is evaluating your inputs</div>
              </div>
            )}

            {result && (
              <>
                {/* Crop card */}
                <div style={styles.cropCard}>
                  <div style={styles.cropEmoji}>
                    {CROP_EMOJI[crop?.toLowerCase()] || "🌱"}
                  </div>
                  <div style={styles.cropLabel}>Recommended Crop</div>
                  <div style={styles.cropName}>
                    {crop?.charAt(0).toUpperCase() + crop?.slice(1)}
                  </div>
                  <div style={styles.cropConfidence}>
                    ✓ 99.31% model accuracy
                  </div>
                </div>

                {/* Soil card */}
                <div style={styles.resultCard}>
                  <div style={styles.resultCardHeader}>
                    <span style={styles.resultIcon}>🧪</span>
                    <div>
                      <div style={styles.resultCardTitle}>Soil Health</div>
                      <div style={{
                        ...styles.statusPill,
                        background: soil?.status === "Healthy Soil"
                          ? "rgba(74,222,128,0.15)"
                          : soil?.status === "Acidic Soil"
                          ? "rgba(248,113,113,0.15)"
                          : "rgba(251,146,60,0.15)",
                        color: soil?.status === "Healthy Soil"
                          ? "#4ade80"
                          : soil?.status === "Acidic Soil"
                          ? "#f87171"
                          : "#fb923c",
                      }}>
                        {soil?.status}
                      </div>
                    </div>
                  </div>
                  <PHBar ph={soil?.ph} />
                  <p style={styles.resultText}>{soil?.recommendation}</p>
                </div>

                {/* Irrigation card */}
                <div style={styles.resultCard}>
                  <div style={styles.resultCardHeader}>
                    <span style={styles.resultIcon}>💧</span>
                    <div>
                      <div style={styles.resultCardTitle}>Irrigation</div>
                      <div style={{
                        ...styles.statusPill,
                        background: irrigation?.required
                          ? "rgba(248,113,113,0.15)"
                          : "rgba(74,222,128,0.15)",
                        color: irrigation?.required ? "#f87171" : "#4ade80",
                      }}>
                        {irrigation?.status}
                      </div>
                    </div>
                  </div>
                  <p style={styles.resultText}>{irrigation?.recommendation}</p>
                </div>

                {/* Input echo */}
                <div style={styles.inputEcho}>
                  <div style={styles.echoTitle}>Input Summary</div>
                  <div style={styles.echoGrid}>
                    {FIELDS.map(({ key, label, unit, icon }) => (
                      <div key={key} style={styles.echoItem}>
                        <span style={styles.echoIcon}>{icon}</span>
                        <div>
                          <div style={styles.echoLabel}>{label}</div>
                          <div style={styles.echoVal}>{result.input?.[key]} {unit}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f0a; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { opacity: 0.3; }
        input::placeholder { color: rgba(255,255,255,0.25); }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  root: {
    minHeight: "100vh",
    background: "#0a0f0a",
    color: "#e8f0e8",
    fontFamily: "'Inter', system-ui, sans-serif",
    position: "relative",
  },
  bgGrid: {
    position: "fixed", inset: 0, zIndex: 0,
    backgroundImage: `
      linear-gradient(rgba(74,222,128,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(74,222,128,0.03) 1px, transparent 1px)
    `,
    backgroundSize: "40px 40px",
    pointerEvents: "none",
  },
  header: {
    position: "sticky", top: 0, zIndex: 100,
    background: "rgba(10,15,10,0.85)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(74,222,128,0.1)",
  },
  headerInner: {
    maxWidth: 1200, margin: "0 auto", padding: "16px 24px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
  },
  logo: { display: "flex", alignItems: "center", gap: 12 },
  logoIcon: { fontSize: 28 },
  logoTitle: { fontSize: 18, fontWeight: 700, color: "#e8f0e8", letterSpacing: "-0.02em" },
  logoSub: { fontSize: 11, color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.08em" },
  badge: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "6px 14px", borderRadius: 20,
    background: "rgba(74,222,128,0.08)",
    border: "1px solid rgba(74,222,128,0.2)",
    fontSize: 12, color: "#4ade80", fontWeight: 500,
  },
  badgeDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#4ade80",
    boxShadow: "0 0 6px #4ade80",
  },
  main: { position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto", padding: "48px 24px 80px" },
  hero: { textAlign: "center", marginBottom: 56 },
  heroTitle: {
    fontSize: "clamp(32px, 5vw, 56px)",
    fontWeight: 800, lineHeight: 1.1,
    letterSpacing: "-0.03em",
    color: "#e8f0e8",
    marginBottom: 16,
  },
  heroAccent: {
    background: "linear-gradient(135deg, #4ade80, #22c55e)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  heroSub: { fontSize: 17, color: "rgba(255,255,255,0.45)", maxWidth: 480, margin: "0 auto", lineHeight: 1.6 },
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
    alignItems: "start",
  },
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 20,
    padding: 28,
  },
  cardHeader: { display: "flex", alignItems: "center", gap: 14, marginBottom: 28 },
  cardIcon: { fontSize: 28 },
  cardTitle: { fontSize: 18, fontWeight: 700, color: "#e8f0e8" },
  cardSub: { fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2 },
  fieldGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 6 },
  label: {
    display: "flex", alignItems: "center", gap: 6,
    fontSize: 12, fontWeight: 600,
    color: "rgba(255,255,255,0.55)",
    textTransform: "uppercase", letterSpacing: "0.06em",
  },
  unitBadge: {
    marginLeft: "auto",
    padding: "1px 7px", borderRadius: 6,
    background: "rgba(74,222,128,0.08)",
    color: "#4ade80",
    fontSize: 10, fontWeight: 600,
    textTransform: "none", letterSpacing: 0,
  },
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#e8f0e8",
    fontSize: 15,
    fontWeight: 500,
    outline: "none",
    width: "100%",
    transition: "border-color 0.2s",
  },
  inputError: { borderColor: "rgba(248,113,113,0.5)" },
  errorMsg: { fontSize: 11, color: "#f87171", marginTop: 2 },
  apiError: {
    background: "rgba(248,113,113,0.08)",
    border: "1px solid rgba(248,113,113,0.2)",
    borderRadius: 10, padding: "12px 16px",
    color: "#f87171", fontSize: 13, marginBottom: 16,
  },
  btnRow: { display: "flex", gap: 10 },
  btnPrimary: {
    flex: 1, padding: "13px 24px", borderRadius: 12,
    background: "linear-gradient(135deg, #22c55e, #16a34a)",
    border: "none", color: "#fff",
    fontWeight: 700, fontSize: 14,
    cursor: "pointer", letterSpacing: "-0.01em",
  },
  btnSecondary: {
    padding: "13px 20px", borderRadius: 12,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.5)",
    fontWeight: 600, fontSize: 14, cursor: "pointer",
  },
  btnDisabled: { opacity: 0.6, cursor: "not-allowed" },
  spinner: { display: "inline-block" },
  resultsCol: { display: "flex", flexDirection: "column", gap: 16 },
  emptyState: {
    background: "rgba(255,255,255,0.02)",
    border: "1px dashed rgba(255,255,255,0.08)",
    borderRadius: 20, padding: "60px 32px",
    textAlign: "center",
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: "rgba(255,255,255,0.4)", marginBottom: 8 },
  emptySub: { fontSize: 14, color: "rgba(255,255,255,0.25)", lineHeight: 1.6, maxWidth: 320, margin: "0 auto" },
  cropCard: {
    background: "linear-gradient(135deg, rgba(34,197,94,0.12), rgba(74,222,128,0.05))",
    border: "1px solid rgba(74,222,128,0.25)",
    borderRadius: 20, padding: 28, textAlign: "center",
  },
  cropEmoji: { fontSize: 64, marginBottom: 12 },
  cropLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,255,255,0.35)", marginBottom: 6 },
  cropName: { fontSize: 36, fontWeight: 800, color: "#4ade80", letterSpacing: "-0.03em", marginBottom: 8 },
  cropConfidence: { fontSize: 12, color: "rgba(74,222,128,0.6)", fontWeight: 500 },
  resultCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 16, padding: 20,
  },
  resultCardHeader: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
  resultIcon: { fontSize: 24 },
  resultCardTitle: { fontSize: 14, fontWeight: 700, color: "#e8f0e8", marginBottom: 4 },
  statusPill: { display: "inline-block", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
  resultText: { fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6, marginTop: 10 },
  inputEcho: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 16, padding: 20,
  },
  echoTitle: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.25)", marginBottom: 14 },
  echoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  echoItem: { display: "flex", alignItems: "center", gap: 8 },
  echoIcon: { fontSize: 16 },
  echoLabel: { fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.06em" },
  echoVal: { fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.6)" },
};