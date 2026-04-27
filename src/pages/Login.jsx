import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>⚡ splitez</div>
        <p style={S.sub}>Sign in to your account</p>
        {error && <div style={S.error}>{error}</div>}
        <form onSubmit={handle} style={S.form}>
          <div style={S.field}>
            <label style={S.label}>Email</label>
            <input style={S.input} type="email" placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={S.field}>
            <label style={S.label}>Password</label>
            <input style={S.input} type="password" placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={{ ...S.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p style={S.switch}>Don't have an account? <Link to="/register" style={S.link}>Register</Link></p>
      </div>
    </div>
  );
}

const S = {
  page: { minHeight:"100vh", background:"#080d1a", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif", padding:16 },
  card: { background:"#0f1829", border:"1px solid #1a2540", borderRadius:20, padding:"40px 36px", width:"100%", maxWidth:400 },
  logo: { fontSize:28, fontWeight:700, color:"#10b981", marginBottom:6 },
  sub: { fontSize:14, color:"#475569", marginBottom:28 },
  error: { background:"#ef444422", border:"1px solid #ef444444", color:"#ef4444", padding:"10px 14px", borderRadius:10, fontSize:13, marginBottom:16 },
  form: { display:"flex", flexDirection:"column", gap:14 },
  field: { display:"flex", flexDirection:"column", gap:6 },
  label: { fontSize:12, color:"#94a3b8" },
  input: { background:"#080d1a", border:"1px solid #1e2d4a", color:"#e2e8f0", padding:"11px 14px", borderRadius:10, fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:"none", width:"100%", boxSizing:"border-box" },
  btn: { background:"linear-gradient(135deg,#10b981,#0891b2)", color:"#fff", border:"none", padding:"12px", borderRadius:10, fontSize:15, fontWeight:600, cursor:"pointer", marginTop:6, fontFamily:"'DM Sans',sans-serif" },
  switch: { textAlign:"center", marginTop:20, fontSize:13, color:"#475569" },
  link: { color:"#10b981", textDecoration:"none", fontWeight:600 },
};