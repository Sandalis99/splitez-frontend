import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords don't match");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    }
    //  catch (err) {
    // //   setError(err.response?.data?.message || "Registration failed");
    // // } 


    catch (err) {
  console.log("ERROR:", err);
  console.log("RESPONSE:", err.response);
  console.log("DATA:", err.response?.data);

  setError(
    err.response?.data?.message ||
    err.message ||
    "Registration failed"
  );
}


    finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>⚡ splitez</div>
        <p style={S.sub}>Create your account</p>
        {error && <div style={S.error}>{error}</div>}
        <form onSubmit={handle} style={S.form}>
          {[
            { key:"name", label:"Full Name", type:"text", placeholder:"Alex Johnson" },
            { key:"email", label:"Email", type:"email", placeholder:"you@example.com" },
            { key:"password", label:"Password", type:"password", placeholder:"Min 6 characters" },
            { key:"confirm", label:"Confirm Password", type:"password", placeholder:"Repeat password" },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key} style={S.field}>
              <label style={S.label}>{label}</label>
              <input style={S.input} type={type} placeholder={placeholder}
                value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required />
            </div>
          ))}
          <button style={{ ...S.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <p style={S.switch}>Already have an account? <Link to="/login" style={S.link}>Sign in</Link></p>
      </div>
    </div>
  );
}

const S = {
  page: { minHeight:"100vh", background:"#080d1a", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif", padding:16 },
  card: { background:"#0f1829", border:"1px solid #1a2540", borderRadius:20, padding:"40px 36px", width:"100%", maxWidth:420 },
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