import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendResetOtp, resetPassword } from "../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async () => {
    setError("");
    setMessage("");
    if (!email) {
      setError("Please enter your email");
      return;
    }
    
    try {
      setIsLoading(true);
      const res = await sendResetOtp(email);
      setMessage(res.message || "OTP sent successfully to your email.");
      setStep(2);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data || "Failed to send OTP. Please check the email.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError("");
    setMessage("");
    if (!otp || !newPassword) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const res = await resetPassword(email, otp, newPassword);
      setMessage(res.message || "Password reset successfully!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.response?.data || "Failed to reset password. Invalid OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.page}>

      {/* ── Animated Background Orbs ── */}
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      {/* ── Card ── */}
      <div style={styles.card}>

        {/* LEFT PANEL */}
        <div style={styles.leftPanel}>
          <div style={styles.brandLogo}>
            <i className="fa-solid fa-building-columns"></i>
          </div>
          <h1 style={styles.brandName}>BMS Bank</h1>
          <p style={styles.brandTagline}>Your trusted financial partner for a secure and smarter banking experience.</p>

          <div style={styles.featureList}>
            {[
              { icon: "fa-solid fa-shield-halved", label: "Bank-grade security" },
              { icon: "fa-solid fa-bolt", label: "Instant transfers" },
              { icon: "fa-solid fa-chart-line", label: "Real-time analytics" },
              { icon: "fa-solid fa-headset", label: "24/7 support" },
            ].map((f) => (
              <div key={f.label} style={styles.featureItem}>
                <span style={styles.featureIcon}>
                  <i className={f.icon}></i>
                </span>
                <span style={styles.featureText}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.rightPanel}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>Reset Password</h2>
            <p style={styles.formSubtitle}>
              {step === 1 
                ? "Enter your email to receive a password reset OTP" 
                : "Verify OTP and enter your new password"
              }
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={styles.errorBox}>
              <i className="fa-solid fa-triangle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {message && (
            <div style={styles.messageBox}>
              <i className="fa-solid fa-circle-check"></i>
              <span>{message}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={(e) => { e.preventDefault(); handleSendOtp(); }} style={{ width: "100%" }}>
              {/* Email */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email address</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className="fa-solid fa-envelope"></i>
                  </span>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    style={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.background = '#1a2744'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                style={{ ...styles.submitBtn, opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading ? (
                  <span style={styles.spinnerWrap}>
                    <span style={styles.spinner} /> Sending...
                  </span>
                ) : (
                  "Send OTP →"
                )}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={(e) => { e.preventDefault(); handleResetPassword(); }} style={{ width: "100%" }}>
              <div style={styles.infoText}>
                <i className="fa-solid fa-circle-info" style={{ marginRight: '8px' }}></i>
                <span>OTP sent to <strong>{email}</strong></span>
              </div>

              {/* OTP */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>One-Time Password (OTP)</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className="fa-solid fa-key"></i>
                  </span>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    style={styles.input}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.background = '#1a2744'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              {/* New Password */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>New Password</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>
                    <i className="fa-solid fa-lock"></i>
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    style={styles.input}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.background = '#1a2744'; e.target.style.boxShadow = 'none'; }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={styles.eyeBtn}
                  >
                    {showPassword ? (
                      <i className="fa-solid fa-eye-slash"></i>
                    ) : (
                      <i className="fa-solid fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                style={{ ...styles.submitBtn, opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading ? (
                  <span style={styles.spinnerWrap}>
                    <span style={styles.spinner} /> Resetting...
                  </span>
                ) : (
                  "Reset Password →"
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={isLoading}
                style={styles.backBtn}
                onMouseEnter={(e) => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#94a3b8'; }}
              >
                <i className="fa-solid fa-arrow-left" style={{ marginRight: '8px' }}></i>
                Back to Email
              </button>
            </form>
          )}

          <p style={styles.switchText}>
            Remembered your password?{" "}
            <span onClick={() => navigate("/login")} style={styles.switchLink}>
              Login
            </span>
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -40px) scale(1.08); }
        }
        @keyframes float2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 35px) scale(1.05); }
        }
        @keyframes float3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, 20px) scale(1.06); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        input::placeholder { color: #64748b; }
        input:focus {
          outline: none;
          box-shadow: 0 0 0 2px #6366f1;
          border-color: #6366f1 !important;
          background: #1e293b !important;
        }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0a0f1e 0%, #0f172a 40%, #1a0a2e 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Inter', sans-serif",
    position: "relative",
    overflow: "hidden",
    padding: "24px",
  },
  orb1: {
    position: "absolute", top: "-120px", left: "-120px",
    width: "500px", height: "500px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)",
    animation: "float1 8s ease-in-out infinite",
    pointerEvents: "none",
  },
  orb2: {
    position: "absolute", bottom: "-100px", right: "-80px",
    width: "450px", height: "450px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)",
    animation: "float2 10s ease-in-out infinite",
    pointerEvents: "none",
  },
  orb3: {
    position: "absolute", top: "50%", left: "50%",
    width: "300px", height: "300px", borderRadius: "50%",
    transform: "translate(-50%, -50%)",
    background: "radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)",
    animation: "float3 12s ease-in-out infinite",
    pointerEvents: "none",
  },
  card: {
    display: "flex",
    width: "100%",
    maxWidth: "900px",
    minHeight: "560px",
    borderRadius: "28px",
    overflow: "hidden",
    boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)",
    position: "relative",
    zIndex: 10,
  },
  leftPanel: {
    flex: "1",
    background: "linear-gradient(160deg, #4f46e5 0%, #7c3aed 50%, #2563eb 100%)",
    padding: "52px 44px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    color: "white",
    position: "relative",
    overflow: "hidden",
  },
  brandLogo: {
    fontSize: "52px", marginBottom: "12px",
    filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))",
  },
  brandName: {
    fontSize: "32px", fontWeight: 800, margin: "0 0 12px 0",
    letterSpacing: "-0.5px",
  },
  brandTagline: {
    fontSize: "15px", lineHeight: 1.65, opacity: 0.85,
    margin: "0 0 40px 0", maxWidth: "300px",
  },
  featureList: {
    display: "flex", flexDirection: "column", gap: "14px",
  },
  featureItem: {
    display: "flex", alignItems: "center", gap: "12px",
    background: "rgba(255,255,255,0.12)",
    borderRadius: "12px", padding: "12px 16px",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255,255,255,0.15)",
  },
  featureIcon: { fontSize: "20px", display: "flex", alignItems: "center", justifyContent: "center" },
  featureText: { fontSize: "14px", fontWeight: 500 },
  rightPanel: {
    flex: "1",
    background: "#0f172a",
    padding: "52px 48px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
  },
  formHeader: { marginBottom: "28px", width: "100%" },
  formTitle: {
    fontSize: "28px", fontWeight: 800, color: "#f1f5f9",
    margin: "0 0 6px 0", letterSpacing: "-0.5px",
  },
  formSubtitle: { fontSize: "14px", color: "#64748b", margin: 0 },
  errorBox: {
    background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#fca5a5", padding: "12px 16px", borderRadius: "12px",
    marginBottom: "20px", fontSize: "13px", display: "flex",
    alignItems: "center", gap: "10px", width: "100%", boxSizing: "border-box",
  },
  messageBox: {
    background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)",
    color: "#a7f3d0", padding: "12px 16px", borderRadius: "12px",
    marginBottom: "20px", fontSize: "13px", display: "flex",
    alignItems: "center", gap: "10px", width: "100%", boxSizing: "border-box",
  },
  fieldGroup: { marginBottom: "18px", width: "100%" },
  label: {
    display: "block", marginBottom: "7px",
    fontSize: "13px", fontWeight: 600, color: "#94a3b8",
    letterSpacing: "0.3px",
  },
  inputWrapper: {
    position: "relative", display: "flex", alignItems: "center", width: "100%",
  },
  inputIcon: {
    position: "absolute", left: "14px", fontSize: "16px", color: "#64748b", pointerEvents: "none",
  },
  input: {
    width: "100%", boxSizing: "border-box",
    background: "#1a2744",
    border: "1.5px solid rgba(255,255,255,0.08)",
    borderRadius: "12px",
    padding: "13px 44px 13px 44px",
    color: "#e2e8f0", fontSize: "14px",
    transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
  },
  inputFocus: {
    borderColor: "#6366f1",
    background: "#1e293b",
    boxShadow: "0 0 0 3px rgba(99,102,241,0.2)",
  },
  eyeBtn: {
    position: "absolute", right: "14px",
    background: "none", border: "none", cursor: "pointer",
    fontSize: "16px", padding: "0", color: "#64748b", lineHeight: 1,
  },
  submitBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    border: "none", borderRadius: "12px",
    padding: "14px", color: "white",
    fontSize: "15px", fontWeight: 700, cursor: "pointer",
    boxShadow: "0 6px 24px rgba(99,102,241,0.4)",
    transition: "opacity 0.2s, transform 0.15s, box-shadow 0.2s",
    letterSpacing: "0.3px",
  },
  backBtn: {
    width: "100%",
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px",
    padding: "13px", color: "#94a3b8",
    fontSize: "14px", fontWeight: 600, cursor: "pointer",
    marginTop: "12px",
    transition: "background 0.2s, color 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  spinnerWrap: {
    display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
  },
  spinner: {
    width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid white", borderRadius: "50%",
    display: "inline-block",
    animation: "spin 0.7s linear infinite",
  },
  switchText: {
    marginTop: "24px", fontSize: "14px", color: "#64748b", textAlign: "center",
    width: "100%",
  },
  switchLink: {
    color: "#818cf8", cursor: "pointer", fontWeight: 600,
  },
  infoText: {
    fontSize: "14px", color: "#94a3b8", marginBottom: "16px", display: "flex", alignItems: "center",
  }
};

export default ForgotPassword;
