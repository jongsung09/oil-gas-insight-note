import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  getMyProfile,
  listMyMemos,
  saveMemo,
  deleteMemo,
  searchIndustryTrends,
} from "@/lib/app.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Plant Memo · Oil & Gas 협업 메모" },
      {
        name: "description",
        content:
          "Oil & Gas 플랜트 산업 종사자를 위한 협업 메모장. 단어만 입력하면 최근 1개월 산업 동향과 실제 진행 중인 프로젝트를 정리해 보여줍니다.",
      },
    ],
  }),
  component: Home,
});

type Memo = { id: string; title: string; content: string; updated_at: string };
type ProfileInfo = {
  profile: { organization: string; full_name: string; status: string; email: string } | null;
  isAdmin: boolean;
  isApproved: boolean;
};

function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState<ProfileInfo | null>(null);

  const _getProfile = useServerFn(getMyProfile);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate({ to: "/auth" });
    });
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      try {
        const p = (await _getProfile()) as ProfileInfo;
        setInfo(p);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
    return () => sub.subscription.unsubscribe();
  }, [navigate, _getProfile]);

  if (loading) return <LoadingScreen />;
  if (!info?.profile) return <LoadingScreen />;

  if (!info.isApproved) return <PendingScreen info={info} />;
  return <MemoWorkspace info={info} />;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-sm text-muted-foreground">불러오는 중…</div>
    </div>
  );
}

function PendingScreen({ info }: { info: ProfileInfo }) {
  const status = info.profile?.status;
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-accent mb-6">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 text-accent-foreground">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {status === "rejected" ? "가입이 거절되었습니다" : "관리자 승인 대기 중"}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          {status === "rejected"
            ? "관리자에 의해 가입이 거절되었습니다. 관리자에게 문의해주세요."
            : "가입 요청이 관리자에게 전달되었습니다. 승인이 완료되면 메모장을 사용할 수 있습니다."}
        </p>
        <div className="mt-6 p-4 rounded-2xl bg-surface border border-border text-left text-sm">
          <div className="text-muted-foreground text-xs mb-1">요청자 정보</div>
          <div><span className="text-muted-foreground">소속</span> · {info.profile?.organization || "—"}</div>
          <div><span className="text-muted-foreground">이름</span> · {info.profile?.full_name || "—"}</div>
          <div><span className="text-muted-foreground">이메일</span> · {info.profile?.email}</div>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 text-sm text-muted-foreground hover:text-foreground"
        >
          로그아웃
        </button>
      </div>
    </div>
  );
}

function MemoWorkspace({ info }: { info: ProfileInfo }) {
  const _list = useServerFn(listMyMemos);
  const _save = useServerFn(saveMemo);
  const _del = useServerFn(deleteMemo);
  const _search = useServerFn(searchIndustryTrends);

  const [memos, setMemos] = useState<Memo[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [trendLoading, setTrendLoading] = useState(false);
  const [trendResult, setTrendResult] = useState<{
    keyword: string;
    summary: string;
    items: { url: string; title: string; description: string; publishedDate: string }[];
  } | null>(null);
  const [trendError, setTrendError] = useState<string | null>(null);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keywordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const rows = (await _list()) as Memo[];
      setMemos(rows);
      if (rows[0]) {
        setActiveId(rows[0].id);
        setTitle(rows[0].title);
        setContent(rows[0].content);
      }
    })();
  }, [_list]);

  // Autosave
  useEffect(() => {
    if (!activeId && !content && title === "Untitled") return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        const saved = (await _save({ data: { id: activeId ?? undefined, title, content } })) as Memo;
        if (!activeId) {
          setActiveId(saved.id);
          setMemos((m) => [saved, ...m]);
        } else {
          setMemos((m) => m.map((x) => (x.id === saved.id ? { ...x, title: saved.title, updated_at: saved.updated_at } : x)));
        }
      } finally {
        setSaving(false);
      }
    }, 900);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content]);

  // Auto-detect last word for trend search
  const lastWord = useMemo(() => {
    const tokens = content.trim().split(/\s+/).filter(Boolean);
    return tokens[tokens.length - 1] ?? "";
  }, [content]);

  useEffect(() => {
    if (keywordTimer.current) clearTimeout(keywordTimer.current);
    if (!lastWord || lastWord.length < 3) return;
    if (lastWord === keyword) return;
    keywordTimer.current = setTimeout(() => setKeyword(lastWord), 800);
    return () => { if (keywordTimer.current) clearTimeout(keywordTimer.current); };
  }, [lastWord, keyword]);

  async function runSearch(kw: string) {
    if (!kw.trim()) return;
    setTrendLoading(true);
    setTrendError(null);
    try {
      const res = await _search({ data: { keyword: kw } });
      setTrendResult(res as typeof trendResult extends null ? never : NonNullable<typeof trendResult>);
    } catch (e) {
      setTrendError(e instanceof Error ? e.message : String(e));
    } finally {
      setTrendLoading(false);
    }
  }

  useEffect(() => {
    if (keyword) runSearch(keyword);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  async function newMemo() {
    setActiveId(null);
    setTitle("Untitled");
    setContent("");
  }

  async function openMemo(m: Memo) {
    setActiveId(m.id);
    setTitle(m.title);
    setContent(m.content);
  }

  async function removeMemo(id: string) {
    await _del({ data: { id } });
    setMemos((m) => m.filter((x) => x.id !== id));
    if (activeId === id) { setActiveId(null); setTitle("Untitled"); setContent(""); }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-border bg-surface/80 backdrop-blur-xl sticky top-0 z-10 flex items-center px-6 gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-primary" />
          </div>
          <span className="font-semibold tracking-tight">Plant Memo</span>
        </div>
        <span className="text-xs text-muted-foreground hidden sm:block">Oil &amp; Gas 협업 메모</span>
        <div className="flex-1" />
        <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
          {saving && <span>저장 중…</span>}
          <span>{info.profile?.organization}</span>
          <span className="text-foreground/70">{info.profile?.full_name}</span>
        </div>
        {info.isAdmin && (
          <Link
            to="/admin"
            className="text-xs px-3 py-1.5 rounded-full bg-accent text-accent-foreground hover:opacity-80"
          >
            관리자
          </Link>
        )}
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          로그아웃
        </button>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-[240px_1fr_360px] gap-0">
        {/* Sidebar */}
        <aside className="border-r border-border bg-surface/40 p-4 hidden md:block">
          <button
            onClick={newMemo}
            className="w-full py-2 mb-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
          >
            + 새 메모
          </button>
          <div className="space-y-1 overflow-auto">
            {memos.map((m) => (
              <button
                key={m.id}
                onClick={() => openMemo(m)}
                className={`w-full text-left p-3 rounded-xl transition-colors group ${
                  activeId === m.id ? "bg-accent" : "hover:bg-muted"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{m.title || "Untitled"}</div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">
                      {new Date(m.updated_at).toLocaleDateString("ko-KR")}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeMemo(m.id); }}
                    className="opacity-0 group-hover:opacity-100 text-xs text-muted-foreground hover:text-destructive"
                  >
                    삭제
                  </button>
                </div>
              </button>
            ))}
            {memos.length === 0 && (
              <p className="text-xs text-muted-foreground px-2 py-4">저장된 메모가 없습니다.</p>
            )}
          </div>
        </aside>

        {/* Editor */}
        <main className="min-h-[calc(100vh-3.5rem)] p-6 md:p-10 max-w-3xl mx-auto w-full">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목"
            className="w-full text-3xl md:text-4xl font-semibold tracking-tight bg-transparent outline-none placeholder:text-muted-foreground/50"
          />
          <div className="mt-6">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="여기에 메모를 작성하세요. 단어를 입력하면 오른쪽 패널에 관련 Oil & Gas 플랜트 동향이 표시됩니다."
              className="w-full min-h-[60vh] resize-none bg-transparent outline-none text-base leading-relaxed placeholder:text-muted-foreground/50"
            />
          </div>
        </main>

        {/* Trends panel */}
        <aside className="border-l border-border bg-surface/40 p-5 md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] overflow-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold tracking-tight">최근 1개월 동향</h2>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Oil &amp; Gas</span>
          </div>
          <div className="flex gap-2 mb-4">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") runSearch(keyword); }}
              placeholder="키워드 입력 또는 자동 감지"
              className="flex-1 px-3 py-2 rounded-lg bg-surface border border-border text-sm outline-none focus:border-primary"
            />
            <button
              onClick={() => runSearch(keyword)}
              disabled={trendLoading || !keyword}
              className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium disabled:opacity-50"
            >
              검색
            </button>
          </div>

          {trendLoading && (
            <div className="text-sm text-muted-foreground py-8 text-center">
              최신 정보 수집 중…
            </div>
          )}
          {trendError && (
            <div className="text-sm text-destructive p-3 bg-destructive/10 rounded-lg">{trendError}</div>
          )}
          {!trendLoading && !trendResult && !trendError && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              메모에 3자 이상의 단어를 입력하면 자동으로 최근 1개월 이내에 실제로 진행되고 있는 Oil &amp; Gas 플랜트 관련 동향을 검색합니다.
            </p>
          )}
          {trendResult && !trendLoading && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-accent/60">
                <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1">키워드</div>
                <div className="text-sm font-medium">{trendResult.keyword}</div>
              </div>
              {trendResult.summary && (
                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                  {trendResult.summary}
                </div>
              )}
              {trendResult.items.length > 0 && (
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">출처</div>
                  <ul className="space-y-2">
                    {trendResult.items.map((it, i) => (
                      <li key={i}>
                        <a
                          href={it.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block p-3 rounded-lg bg-surface hover:bg-muted transition-colors"
                        >
                          <div className="text-xs font-medium line-clamp-2">{it.title || it.url}</div>
                          <div className="text-[11px] text-muted-foreground truncate mt-1">
                            {new URL(it.url).hostname.replace("www.", "")}
                            {it.publishedDate ? ` · ${it.publishedDate.slice(0, 10)}` : ""}
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
