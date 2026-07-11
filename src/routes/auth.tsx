import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "로그인 · Oil & Gas 협업 메모" },
      { name: "description", content: "Oil & Gas 플랜트 산업 협업 메모장 로그인" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organization, setOrganization] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setMsg(null);
    try {
      if (mode === "signup") {
        if (!organization.trim() || !fullName.trim()) {
          throw new Error("소속과 이름을 입력해주세요.");
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { organization, full_name: fullName },
          },
        });
        if (error) throw error;
        setMsg("가입 요청이 접수되었습니다. 관리자 승인 후 사용 가능합니다.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/" });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-5">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-primary" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Plant Memo</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Oil &amp; Gas 플랜트 산업 협업 메모장
          </p>
        </div>

        <div className="rounded-3xl bg-surface border border-border p-8 shadow-[var(--shadow-card)]">
          <div className="flex gap-1 p-1 bg-muted rounded-full mb-6">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setErr(null); setMsg(null); }}
                className={`flex-1 py-2 text-sm font-medium rounded-full transition-all ${
                  mode === m ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {m === "signin" ? "로그인" : "가입 요청"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <Field label="소속">
                  <input
                    className="input"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="예: 현대엔지니어링 플랜트사업본부"
                    required
                  />
                </Field>
                <Field label="이름">
                  <input
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="홍길동"
                    required
                  />
                </Field>
              </>
            )}
            <Field label="이메일">
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="비밀번호">
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </Field>

            {err && <p className="text-sm text-destructive">{err}</p>}
            {msg && <p className="text-sm text-primary">{msg}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm transition-all hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "처리 중…" : mode === "signin" ? "로그인" : "가입 요청 보내기"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          가입 후 관리자 승인이 완료되어야 메모장을 사용할 수 있습니다.
        </p>
      </div>

      <style>{`
        .input {
          width: 100%;
          padding: 0.7rem 0.9rem;
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          border-radius: 0.75rem;
          font-size: 0.95rem;
          color: var(--color-foreground);
          transition: all 0.15s;
        }
        .input:focus {
          outline: none;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px oklch(from var(--color-primary) l c h / 0.15);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-muted-foreground mb-1.5 ml-1">{label}</span>
      {children}
    </label>
  );
}
