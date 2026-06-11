import { useState } from "react";
import { registerUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    setError("");

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setError("Please fill all required fields");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await registerUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });

      // res = { userId, name, email }
      navigate("/setup-account", {
        state: { userId: res.userId, name: res.name, email: res.email },
      });
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name",  icon: "fa-solid fa-user", placeholder: "Full Name",     type: "text"  },
    { name: "email", icon: "fa-solid fa-envelope", placeholder: "Email address", type: "email" },
    { name: "phone", icon: "fa-solid fa-phone", placeholder: "Phone number",  type: "tel"   },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      <div style={styles.card}>
        {/* LEFT PANEL */}
        <div style={styles.leftPanel}>
          <div style={styles.brandLogo}>
            <i className="fa-solid fa-building-columns"></i>
          </div>
          <h1 style={styles.brandName}>Join BMS Bank</h1>
          <p style={styles.brandTagline}>
            Open your account in minutes and experience next-generation digital banking.
          </p>
          <div style={styles.stepList}>
            {[
              { step: "01", label: "Fill your details" },
              { step: "02", label: "Choose your branch" },
              { step: "03", label: "Start banking instantly" },
            ].map((s) => (
              <div key={s.step} style={styles.stepItem}>
                <div style={styles.stepBadge}>{s.step}</div>
                <span style={styles.stepText}>{s.label}</span>
              </div>
            ))}
          </div>
          <div style={styles.securityBadge}>
            <i className="fa-solid fa-shield-halved"></i>
            <span>256-bit SSL encrypted &amp; fully secure</span>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.rightPanel}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>Create account</h2>
            <p style={styles.formSubtitle}>Step 1 of 2 — Personal details</p>
          </div>

          {error && (
            <div style={styles.errorBox}>
              <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }}></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleRegister(); }} style={{ width: "100%" }}>
            {fields.map((f) => (
              <div key={f.name} style={styles.fieldGroup}>
                <label style={styles.label}>{f.placeholder}</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className={f.icon}></i>
                  </span>
                  <input
                    name={f.name}
                    type={f.type}
                    placeholder={f.placeholder}
                    style={styles.input}
                    onChange={handleChange}
                    onFocus={(e) => { e.target.style.borderColor = "#6366f1"; e.target.style.background = "#1e293b"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.2)"; }}
                    onBlur={(e) =>  { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "#1a2744"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
              </div>
            ))}

            <div style={styles.twoCol}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Password</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className="fa-solid fa-lock"></i>
                  </span>
                  <input name="password" type={showPassword ? "text" : "password"} placeholder="Create password" style={styles.input} onChange={handleChange}
                    onFocus={(e) => { e.target.style.borderColor = "#6366f1"; e.target.style.background = "#1e293b"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.2)"; }}
                    onBlur={(e) =>  { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "#1a2744"; e.target.style.boxShadow = "none"; }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    {showPassword ? (
                      <i className="fa-solid fa-eye-slash"></i>
                    ) : (
                      <i className="fa-solid fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Confirm Password</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className="fa-solid fa-lock"></i>
                  </span>
                  <input name="confirmPassword" type={showConfirm ? "text" : "password"} placeholder="Repeat password" style={styles.input} onChange={handleChange}
                    onFocus={(e) => { e.target.style.borderColor = "#6366f1"; e.target.style.background = "#1e293b"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.2)"; }}
                    onBlur={(e) =>  { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "#1a2744"; e.target.style.boxShadow = "none"; }}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                    {showConfirm ? (
                      <i className="fa-solid fa-eye-slash"></i>
                    ) : (
                      <i className="fa-solid fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1, marginTop: "6px" }}>
              {loading
                ? <span style={styles.spinnerWrap}><span style={styles.spinner} /> Creating account...</span>
                : "Continue to Branch Selection →"}
            </button>
          </form>

          <p style={styles.switchText}>
            Already have an account?{" "}
            <span onClick={() => navigate("/")} style={styles.switchLink}>Sign in</span>
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        @keyframes float1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,-40px) scale(1.08)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-25px,35px) scale(1.05)} }
        @keyframes float3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,20px) scale(1.06)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        input::placeholder { color: #4b5563; }
      `}</style>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"linear-gradient(135deg,#0a0f1e 0%,#0f172a 40%,#1a0a2e 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Inter',sans-serif", position:"relative", overflow:"hidden", padding:"24px" },
  orb1: { position:"absolute", top:"-100px", left:"-100px", width:"500px", height:"500px", borderRadius:"50%", background:"radial-gradient(circle,rgba(99,102,241,0.25) 0%,transparent 70%)", animation:"float1 8s ease-in-out infinite", pointerEvents:"none" },
  orb2: { position:"absolute", bottom:"-80px", right:"-80px", width:"420px", height:"420px", borderRadius:"50%", background:"radial-gradient(circle,rgba(139,92,246,0.2) 0%,transparent 70%)", animation:"float2 10s ease-in-out infinite", pointerEvents:"none" },
  orb3: { position:"absolute", top:"50%", left:"55%", width:"300px", height:"300px", borderRadius:"50%", transform:"translate(-50%,-50%)", background:"radial-gradient(circle,rgba(59,130,246,0.1) 0%,transparent 70%)", animation:"float3 12s ease-in-out infinite", pointerEvents:"none" },
  card: { display:"flex", width:"100%", maxWidth:"950px", borderRadius:"28px", overflow:"hidden", boxShadow:"0 32px 80px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.07)", position:"relative", zIndex:10 },
  leftPanel: { flex:"0 0 320px", background:"linear-gradient(160deg,#4f46e5 0%,#7c3aed 55%,#2563eb 100%)", padding:"52px 40px", display:"flex", flexDirection:"column", justifyContent:"center", color:"white" },
  brandLogo: { fontSize:"52px", marginBottom:"12px" },
  brandName: { fontSize:"28px", fontWeight:800, margin:"0 0 12px 0", letterSpacing:"-0.5px" },
  brandTagline: { fontSize:"14px", lineHeight:1.65, opacity:0.85, margin:"0 0 36px 0" },
  stepList: { display:"flex", flexDirection:"column", gap:"14px", marginBottom:"32px" },
  stepItem: { display:"flex", alignItems:"center", gap:"14px", background:"rgba(255,255,255,0.12)", borderRadius:"12px", padding:"12px 16px", border:"1px solid rgba(255,255,255,0.15)" },
  stepBadge: { fontSize:"11px", fontWeight:800, background:"rgba(255,255,255,0.25)", borderRadius:"8px", padding:"4px 8px", letterSpacing:"0.5px", flexShrink:0 },
  stepText: { fontSize:"14px", fontWeight:500 },
  securityBadge: { display:"flex", alignItems:"center", gap:"8px", fontSize:"12px", opacity:0.75 },
  rightPanel: { flex:1, background:"#0f172a", padding:"44px 48px", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"flex-start" },
  formHeader: { marginBottom:"22px", width:"100%" },
  formTitle: { fontSize:"26px", fontWeight:800, color:"#f1f5f9", margin:"0 0 6px 0", letterSpacing:"-0.5px" },
  formSubtitle: { fontSize:"14px", color:"#64748b", margin:0 },
  errorBox: { background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.3)", color:"#fca5a5", padding:"11px 16px", borderRadius:"12px", marginBottom:"16px", fontSize:"13px", display:"flex", alignItems:"center", gap:"8px", width:"100%", boxSizing:"border-box" },
  twoCol: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", width:"100%" },
  fieldGroup: { marginBottom:"14px", width:"100%" },
  label: { display:"block", marginBottom:"6px", fontSize:"12px", fontWeight:600, color:"#94a3b8", letterSpacing:"0.4px", textTransform:"uppercase" },
  inputWrapper: { position:"relative", display:"flex", alignItems:"center" },
  inputIcon: { position:"absolute", left:"13px", fontSize:"15px", color:"#64748b", pointerEvents:"none" },
  input: { width:"100%", boxSizing:"border-box", background:"#1a2744", border:"1.5px solid rgba(255,255,255,0.08)", borderRadius:"11px", padding:"12px 40px 12px 42px", color:"#e2e8f0", fontSize:"13px", transition:"border-color 0.2s,box-shadow 0.2s,background 0.2s" },
  eyeBtn: { position:"absolute", right:"12px", background:"none", border:"none", cursor:"pointer", fontSize:"15px", padding:"0", lineHeight:1 },
  submitBtn: { width:"100%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:"12px", padding:"14px", color:"white", fontSize:"15px", fontWeight:700, cursor:"pointer", boxShadow:"0 6px 24px rgba(99,102,241,0.4)", transition:"opacity 0.2s", letterSpacing:"0.3px" },
  spinnerWrap: { display:"flex", alignItems:"center", justifyContent:"center", gap:"10px" },
  spinner: { width:"15px", height:"15px", border:"2px solid rgba(255,255,255,0.3)", borderTop:"2px solid white", borderRadius:"50%", display:"inline-block", animation:"spin 0.7s linear infinite" },
  switchText: { marginTop:"20px", fontSize:"14px", color:"#64748b", textAlign:"center", width:"100%" },
  switchLink: { color:"#818cf8", cursor:"pointer", fontWeight:600 },
};

export default Register;