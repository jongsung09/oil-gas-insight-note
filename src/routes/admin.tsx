import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getMyProfile, listPendingUsers, setUserStatus } from "@/lib/app.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "관리자 · Plant Memo" }],
  }),
  component: Admin,
});

type Row = {
  id: string;
  email: string;
  organization: string;
  full_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

function Admin() {
  const navigate = useNavigate();
  const _profile = useServerFn(getMyProfile);
  const _list = useServerFn(listPendingUsers);
  const _set = useServerFn(setUserStatus);

  const [ok, setOk] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) { navigate({ to: "/auth" }); return; }
      try {
        const p = await _profile() as { isAdmin: boolean };
        if (!p.isAdmin) { navigate({ to: "/" }); return; }
        setOk(true);
        const list = await _list() as Row[];
        setRows(list);
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate, _profile, _list]);

  async function update(id: string, status: Row["status"]) {
    await _set({ data: { userId: id, status } });
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">불러오는 중…</div>;
  if (!ok) return null;

  const grouped = {
    pending: rows.filter((r) => r.status === "pending"),
    approved: rows.filter((r) => r.status === "approved"),
    rejected: rows.filter((r) => r.status === "rejected"),
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-14 border-b border-border bg-surface/80 backdrop-blur-xl sticky top-0 flex items-center px-6 gap-4">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← 메모장으로</Link>
        <span className="font-semibold tracking-tight">관리자</span>
        <div className="flex-1" />
        <button onClick={() => supabase.auth.signOut()} className="text-xs text-muted-foreground hover:text-foreground">로그아웃</button>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-10 space-y-10">
        {err && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{err}</div>}

        <Section title="승인 대기" count={grouped.pending.length} rows={grouped.pending} onAction={update} showActions />
        <Section title="승인됨" count={grouped.approved.length} rows={grouped.approved} onAction={update} />
        <Section title="거절됨" count={grouped.rejected.length} rows={grouped.rejected} onAction={update} />
      </main>
    </div>
  );
}

function Section({
  title, count, rows, onAction, showActions,
}: {
  title: string; count: number; rows: Row[];
  onAction: (id: string, status: Row["status"]) => void;
  showActions?: boolean;
}) {
  return (
    <section>
      <div className="flex items-baseline gap-3 mb-4">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <span className="text-sm text-muted-foreground">{count}명</span>
      </div>
      <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-[var(--shadow-card)]">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">해당 항목이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((r) => (
              <li key={r.id} className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{r.full_name || "(이름 없음)"} · <span className="text-muted-foreground font-normal">{r.organization || "소속 없음"}</span></div>
                  <div className="text-xs text-muted-foreground truncate">{r.email} · {new Date(r.created_at).toLocaleDateString("ko-KR")}</div>
                </div>
                {showActions ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onAction(r.id, "approved")}
                      className="px-3 py-1.5 text-xs rounded-full bg-primary text-primary-foreground"
                    >승인</button>
                    <button
                      onClick={() => onAction(r.id, "rejected")}
                      className="px-3 py-1.5 text-xs rounded-full bg-muted text-foreground hover:bg-destructive hover:text-destructive-foreground"
                    >거절</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    {r.status === "approved" && (
                      <button onClick={() => onAction(r.id, "rejected")} className="px-3 py-1.5 text-xs rounded-full bg-muted hover:bg-destructive hover:text-destructive-foreground">거절로 변경</button>
                    )}
                    {r.status === "rejected" && (
                      <button onClick={() => onAction(r.id, "approved")} className="px-3 py-1.5 text-xs rounded-full bg-primary text-primary-foreground">승인</button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
