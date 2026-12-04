"use client";
import { useState } from "react";
import Logo from "../../components/Logo";
import { neonClient } from "../../lib/neon/browser";

export default function LoginPage() {
  const [name, setName] = useState("Moeez Ul Islam");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [message, setMessage] = useState("");
  async function submit() {
    setMessage("Working...");
    const result = mode === "sign-up"
      ? await neonClient.auth.signUp.email({ name, email, password })
      : await neonClient.auth.signIn.email({ email, password });
    if (result.error) { setMessage(result.error.message || "Authentication failed."); return; }
    window.location.href = "../dashboard/";
  }
  return <main className="hero"><section className="hero-card" style={{maxWidth:560}}><div className="brand"><Logo /><div><strong>LeadSpark</strong><small>Secure Neon workspace</small></div></div><h1>{mode === "sign-in" ? "Welcome back." : "Create your account."}</h1><p className="lead">Neon Auth protects your clinic data with row-level security.</p>{mode === "sign-up" && <><label htmlFor="name">Name</label><input id="name" value={name} onChange={(e)=>setName(e.target.value)} /></>}<label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" /><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete={mode === "sign-in" ? "current-password" : "new-password"} /><div className="actions"><button onClick={submit}>{mode === "sign-in" ? "Sign in" : "Create account"}</button><button className="secondary" onClick={()=>setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>{mode === "sign-in" ? "Create account" : "Use sign in"}</button></div>{message && <p className="notice warning">{message}</p>}</section></main>;
}
