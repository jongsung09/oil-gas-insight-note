import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    return {
      profile,
      isAdmin: !!roles?.some((r) => r.role === "admin"),
      isApproved: profile?.status === "approved",
    };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { organization: string; full_name: string }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("profiles")
      .update({ organization: data.organization, full_name: data.full_name })
      .eq("id", userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listPendingUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (!roles?.some((r) => r.role === "admin")) throw new Error("Forbidden");
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const setUserStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; status: "approved" | "rejected" | "pending" }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (!roles?.some((r) => r.role === "admin")) throw new Error("Forbidden");
    const { error } = await supabase
      .from("profiles")
      .update({ status: data.status })
      .eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listMyMemos = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("memos")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const saveMemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id?: string; title: string; content: string }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.id) {
      const { data: row, error } = await supabase
        .from("memos")
        .update({ title: data.title, content: data.content })
        .eq("id", data.id)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await supabase
      .from("memos")
      .insert({ user_id: userId, title: data.title, content: data.content })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteMemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("memos")
      .delete()
      .eq("id", data.id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

type FirecrawlSearchItem = {
  url?: string;
  title?: string;
  description?: string;
  markdown?: string;
  publishedDate?: string;
};

export const searchIndustryTrends = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { keyword: string }) => d)
  .handler(async ({ data }) => {
    const keyword = data.keyword.trim();
    if (!keyword) return { keyword, items: [], summary: "" };

    const firecrawlKey = process.env.FIRECRAWL_API_KEY;
    const lovableKey = process.env.LOVABLE_API_KEY;
    if (!firecrawlKey) throw new Error("FIRECRAWL_API_KEY missing");
    if (!lovableKey) throw new Error("LOVABLE_API_KEY missing");

    // Search web restricted to last month, oil & gas plant context
    const query = `"${keyword}" oil and gas plant project EPC OR construction OR contract OR award OR progress`;
    const fcRes = await fetch("https://api.firecrawl.dev/v2/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${firecrawlKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        limit: 8,
        tbs: "qdr:m", // past month
      }),
    });
    if (!fcRes.ok) {
      const t = await fcRes.text();
      throw new Error(`Firecrawl search failed: ${fcRes.status} ${t}`);
    }
    const fcJson = (await fcRes.json()) as {
      data?: { web?: FirecrawlSearchItem[] } | FirecrawlSearchItem[];
    };
    const rawItems: FirecrawlSearchItem[] = Array.isArray(fcJson.data)
      ? fcJson.data
      : (fcJson.data?.web ?? []);
    const items = rawItems.slice(0, 8).map((it) => ({
      url: it.url ?? "",
      title: it.title ?? "",
      description: it.description ?? "",
      publishedDate: it.publishedDate ?? "",
    }));

    // Summarize with Lovable AI, filter to only actually-happening projects
    const today = new Date().toISOString().slice(0, 10);
    const sysPrompt = `You are an oil & gas plant industry analyst. Today's date is ${today}.
The user typed a keyword. From the provided search results, extract ONLY concrete, verifiable, currently-happening events from the past 30 days in the oil & gas plant industry (EPC awards, FID, construction milestones, commissioning, contracts, incidents, regulation).
Rules:
- Include only items that name a specific project, company, or asset AND appear to be real news, not opinion or blog speculation.
- Exclude items with no date signal, marketing pages, or generic "what is" articles.
- If nothing verifiable is found, respond with a single line: "No verified recent activity found."
- Respond in Korean. Use short bullet points with the source domain in brackets at the end.
- Maximum 6 bullets.`;
    const userPrompt = `Keyword: ${keyword}\n\nSearch results (JSON):\n${JSON.stringify(items, null, 2)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": lovableKey,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!aiRes.ok) {
      const t = await aiRes.text();
      throw new Error(`AI summary failed: ${aiRes.status} ${t}`);
    }
    const aiJson = (await aiRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const summary = aiJson.choices?.[0]?.message?.content ?? "";

    return { keyword, items, summary };
  });
