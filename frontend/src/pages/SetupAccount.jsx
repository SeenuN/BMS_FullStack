import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getAllBranches } from "../services/branchService";
import { createAccount } from "../services/accountService";

function SetupAccount() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [loading, setLoading] = useState(false);
  const [fetchingBranches, setFetchingBranches] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // If user navigated here without state (direct URL access), redirect back
  useEffect(() => {
    if (!state?.userId) {
      navigate("/register", { replace: true });
    }
  }, [state, navigate]);

  useEffect(() => {
    getAllBranches()
      .then((data) => setBranches(data.filter((b) => b.status === "ACTIVE" || !b.status)))
      .catch(() => setError("Could not load branches. Please try again."))
      .finally(() => setFetchingBranches(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedBranch) { setError("Please select a branch"); return; }

    setLoading(true);
    try {
      await createAccount(state.userId, accountType, selectedBranch, 0);
      setSuccess(true);
      setTimeout(() => navigate("/", { replace: true }), 2500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const accountTypes = [
    { value: "SAVINGS",  label: "Savings Account",  icon: "💰", desc: "Earn interest on your balance" },
    { value: "CURRENT",  label: "Current Account",  icon: "🔄", desc: "Ideal for frequent transactions" },
    { value: "FIXED",    label: "Fixed Deposit",     icon: "📈", desc: "Higher returns, fixed term" },
  ];

  if (!state?.userId) return null;

  return (
    <div style={styles.page}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />

      <div style={styles.card}>
        {/* LEFT PANEL */}
        <div style={styles.leftPanel}>
          <div style={styles.brandLogo}>🏦</div>
          <h1 style={styles.brandName}>Almost there!</h1>
          <p style={styles.brandTagline}>
            Hi <strong>{state?.name}</strong>, just one more step — choose your branch and account type to activate your account.
          </p>

          <div style={styles.infoBox}>
            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>👤</span>
              <div>
                <div style={styles.infoLabel}>Account Holder</div>
                <div style={styles.infoValue}>{state?.name}</div>
              </div>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoIcon}>✉️</span>
              <div>
                <div style={styles.infoLabel}>Email</div>
                <div style={styles.infoValue}>{state?.email}</div>
              </div>
            </div>
          </div>

          <div style={styles.stepIndicator}>
            <div style={styles.stepDone}>✓ Personal Details</div>
            <div style={styles.stepArrow}>→</div>
            <div style={styles.stepActive}>Branch Setup</div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.rightPanel}>
          {success ? (
            <div style={styles.successScreen}>
              <div style={styles.successIcon}>🎉</div>
              <h2 style={styles.successTitle}>Account Created!</h2>
              <p style={styles.successText}>
                Your <strong>{accountType}</strong> account has been created successfully.
                You'll be redirected to login shortly.
              </p>
              <div style={styles.successLoader}>
                <div style={styles.successProgress} />
              </div>
            </div>
          ) : (
            <>
              <div style={styles.formHeader}>
                <h2 style={styles.formTitle}>Setup Your Account</h2>
                <p style={styles.formSubtitle}>Step 2 of 2 — Branch &amp; account type</p>
              </div>

              {error && (
                <div style={styles.errorBox}>
                  <span>⚠️</span> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ width: "100%" }}>
                {/* Account Type Selector */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Account Type</label>
                  <div style={styles.typeGrid}>
                    {accountTypes.map((t) => (
                      <div
                        key={t.value}
                        onClick={() => setAccountType(t.value)}
                        style={{
                          ...styles.typeCard,
                          ...(accountType === t.value ? styles.typeCardActive : {}),
                        }}
                      >
                        <div style={styles.typeIcon}>{t.icon}</div>
                        <div style={styles.typeLabel}>{t.label}</div>
                        <div style={styles.typeDesc}>{t.desc}</div>
                        {accountType === t.value && <div style={styles.typeCheck}>✓</div>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branch Selector */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Select Branch</label>
                  <div style={styles.inputWrapper}>
                    <span style={styles.inputIcon}>🏢</span>
                    {fetchingBranches ? (
                      <div style={styles.loadingSelect}>Loading branches...</div>
                    ) : (
                      <select
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                        style={styles.select}
                        onFocus={(e) => { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.2)"; }}
                        onBlur={(e) =>  { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
                      >
                        <option value="">-- Choose a branch --</option>
                        {branches.map((b) => (
                          <option key={b.id} value={b.branchName}>
                            {b.branchName} {b.location ? `— ${b.location}` : ""} {b.branchCode ? `(${b.branchCode})` : ""}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Summary */}
                {selectedBranch && (
                  <div style={styles.summaryBox}>
                    <div style={styles.summaryTitle}>📋 Account Summary</div>
                    <div style={styles.summaryRow}><span>Type</span><strong>{accountType}</strong></div>
                    <div style={styles.summaryRow}><span>Branch</span><strong>{selectedBranch}</strong></div>
                    <div style={styles.summaryRow}><span>Opening Balance</span><strong>₹0.00</strong></div>
                    <div style={styles.summaryRow}><span>Status</span><strong style={{ color: "#4ade80" }}>ACTIVE</strong></div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || fetchingBranches}
                  style={{ ...styles.submitBtn, opacity: (loading || fetchingBranches) ? 0.7 : 1 }}
                >
                  {loading
                    ? <span style={styles.spinnerWrap}><span style={styles.spinner} /> Creating account...</span>
                    : "🏦 Create My Account"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        @keyframes float1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,-40px) scale(1.08)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-25px,35px) scale(1.05)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes progress { from{width:0%} to{width:100%} }
        select option { background: #1e293b; color: #e2e8f0; }
      `}</style>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"linear-gradient(135deg,#0a0f1e 0%,#0f172a 40%,#1a0a2e 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Inter',sans-serif", position:"relative", overflow:"hidden", padding:"24px" },
  orb1: { position:"absolute", top:"-100px", left:"-100px", width:"500px", height:"500px", borderRadius:"50%", background:"radial-gradient(circle,rgba(99,102,241,0.25) 0%,transparent 70%)", animation:"float1 8s ease-in-out infinite", pointerEvents:"none" },
  orb2: { position:"absolute", bottom:"-80px", right:"-80px", width:"420px", height:"420px", borderRadius:"50%", background:"radial-gradient(circle,rgba(139,92,246,0.2) 0%,transparent 70%)", animation:"float2 10s ease-in-out infinite", pointerEvents:"none" },
  card: { display:"flex", width:"100%", maxWidth:"960px", borderRadius:"28px", overflow:"hidden", boxShadow:"0 32px 80px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.07)", position:"relative", zIndex:10 },

  // LEFT
  leftPanel: { flex:"0 0 320px", background:"linear-gradient(160deg,#4f46e5 0%,#7c3aed 55%,#2563eb 100%)", padding:"52px 40px", display:"flex", flexDirection:"column", justifyContent:"center", color:"white" },
  brandLogo: { fontSize:"48px", marginBottom:"12px" },
  brandName: { fontSize:"26px", fontWeight:800, margin:"0 0 12px 0", letterSpacing:"-0.5px" },
  brandTagline: { fontSize:"14px", lineHeight:1.65, opacity:0.9, margin:"0 0 28px 0" },
  infoBox: { background:"rgba(255,255,255,0.12)", borderRadius:"16px", padding:"16px 20px", marginBottom:"28px", border:"1px solid rgba(255,255,255,0.15)", display:"flex", flexDirection:"column", gap:"14px" },
  infoRow: { display:"flex", alignItems:"center", gap:"12px" },
  infoIcon: { fontSize:"20px" },
  infoLabel: { fontSize:"11px", opacity:0.7, marginBottom:"2px" },
  infoValue: { fontSize:"13px", fontWeight:600 },
  stepIndicator: { display:"flex", alignItems:"center", gap:"8px", fontSize:"12px" },
  stepDone: { color:"rgba(255,255,255,0.6)", textDecoration:"line-through", fontSize:"12px" },
  stepArrow: { opacity:0.5 },
  stepActive: { background:"rgba(255,255,255,0.2)", borderRadius:"20px", padding:"4px 10px", fontWeight:700, fontSize:"12px" },

  // RIGHT
  rightPanel: { flex:1, background:"#0f172a", padding:"44px 48px", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"flex-start" },
  formHeader: { marginBottom:"22px", width:"100%" },
  formTitle: { fontSize:"26px", fontWeight:800, color:"#f1f5f9", margin:"0 0 6px 0", letterSpacing:"-0.5px" },
  formSubtitle: { fontSize:"14px", color:"#64748b", margin:0 },
  errorBox: { background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.3)", color:"#fca5a5", padding:"11px 16px", borderRadius:"12px", marginBottom:"16px", fontSize:"13px", display:"flex", alignItems:"center", gap:"8px", width:"100%", boxSizing:"border-box" },
  fieldGroup: { marginBottom:"20px", width:"100%" },
  label: { display:"block", marginBottom:"8px", fontSize:"12px", fontWeight:600, color:"#94a3b8", letterSpacing:"0.4px", textTransform:"uppercase" },
  inputWrapper: { position:"relative", display:"flex", alignItems:"center" },
  inputIcon: { position:"absolute", left:"13px", fontSize:"15px", pointerEvents:"none", zIndex:1 },
  loadingSelect: { width:"100%", padding:"12px 16px 12px 42px", background:"#1a2744", borderRadius:"11px", color:"#64748b", fontSize:"13px" },
  select: { width:"100%", background:"#1a2744", border:"1.5px solid rgba(255,255,255,0.08)", borderRadius:"11px", padding:"12px 16px 12px 42px", color:"#e2e8f0", fontSize:"13px", cursor:"pointer", transition:"border-color 0.2s,box-shadow 0.2s", appearance:"none" },

  // Account type cards
  typeGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"10px" },
  typeCard: { background:"#1a2744", border:"1.5px solid rgba(255,255,255,0.08)", borderRadius:"14px", padding:"14px 12px", cursor:"pointer", textAlign:"center", transition:"border-color 0.2s,background 0.2s", position:"relative" },
  typeCardActive: { background:"rgba(99,102,241,0.15)", border:"1.5px solid #6366f1", boxShadow:"0 0 0 3px rgba(99,102,241,0.15)" },
  typeIcon: { fontSize:"22px", marginBottom:"6px" },
  typeLabel: { fontSize:"12px", fontWeight:700, color:"#e2e8f0", marginBottom:"4px" },
  typeDesc: { fontSize:"10px", color:"#64748b", lineHeight:1.4 },
  typeCheck: { position:"absolute", top:"8px", right:"10px", color:"#818cf8", fontWeight:700, fontSize:"13px" },

  // Summary
  summaryBox: { background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:"14px", padding:"16px 20px", marginBottom:"20px", width:"100%", boxSizing:"border-box" },
  summaryTitle: { fontSize:"13px", fontWeight:700, color:"#a5b4fc", marginBottom:"12px" },
  summaryRow: { display:"flex", justifyContent:"space-between", alignItems:"center", fontSize:"13px", color:"#94a3b8", marginBottom:"8px" },

  submitBtn: { width:"100%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:"12px", padding:"14px", color:"white", fontSize:"15px", fontWeight:700, cursor:"pointer", boxShadow:"0 6px 24px rgba(99,102,241,0.4)", transition:"opacity 0.2s", letterSpacing:"0.3px" },
  spinnerWrap: { display:"flex", alignItems:"center", justifyContent:"center", gap:"10px" },
  spinner: { width:"15px", height:"15px", border:"2px solid rgba(255,255,255,0.3)", borderTop:"2px solid white", borderRadius:"50%", display:"inline-block", animation:"spin 0.7s linear infinite" },

  // Success screen
  successScreen: { textAlign:"center", padding:"20px 0", width:"100%" },
  successIcon: { fontSize:"64px", marginBottom:"16px" },
  successTitle: { fontSize:"28px", fontWeight:800, color:"#f1f5f9", margin:"0 0 12px 0" },
  successText: { fontSize:"15px", color:"#94a3b8", lineHeight:1.65, margin:"0 0 28px 0" },
  successLoader: { height:"4px", background:"rgba(255,255,255,0.1)", borderRadius:"4px", overflow:"hidden" },
  successProgress: { height:"100%", background:"linear-gradient(90deg,#6366f1,#8b5cf6)", animation:"progress 2.5s linear forwards" },
};

export default SetupAccount;
