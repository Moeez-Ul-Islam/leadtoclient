"use client";
import { useState } from "react";
import { createBrowserSupabaseClient } from "../../lib/supabase/client";
export default function LoginPage() {
  const [email, setEmail] = useState(""); const [message, setMessage] = useState("");
  async function signIn() {
    try { const supabase = createBrowserSupabaseClient(); const { error } = await supabase.auth.signInWithOtp({ email }); setMessage(error ? error.message : "Check your email for the sign-in link."); }
    catch { setMessage("Hosted Supabase environment variables are not configured yet."); }
  }
  return <main style={{ fontFamily:"system-ui, sans-serif", padding:32 }}><h1>LeadSpark Login</h1><p>Supabase email sign-in. Dashboard data is protected by row-level security after the migration is applied.</p><input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" /> <button onClick={signIn}>Send sign-in link</button><p>{message}</p></main>;
}
