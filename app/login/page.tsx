"use client";
import { useState } from "react";
import Logo from "../../components/Logo";
import { createBrowserSupabaseClient } from "../../lib/supabase/client";
export default function LoginPage() {
  const [email, setEmail] = useState(""); const [message, setMessage] = useState("");
  async function signIn() {
    try { const supabase = createBrowserSupabaseClient(); const { error } = await supabase.auth.signInWithOtp({ email }); setMessage(error ? error.message : "Check your email for the sign-in link."); }
    catch { setMessage("Hosted Supabase environment variables are not configured yet."); }
  }
  return <main className="hero"><section className="hero-card" style={{maxWidth:560}}><div className="brand"><Logo /><div><strong>LeadSpark</strong><small>Secure workspace</small></div></div><h1>Welcome back.</h1><p className="lead">Use Supabase email sign-in. Your clinic data stays protected by row-level security.</p><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" /><div className="actions"><button onClick={signIn}>Send sign-in link</button><a className="cta secondary" href="../dashboard/">View sample dashboard</a></div>{message && <p className="notice warning">{message}</p>}</section></main>;
}
