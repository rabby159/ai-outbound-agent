"use client";

import { useState } from "react";

type ResearchResult = {
  serviceSummary: string;
  automationGap: string;
  icebreaker: string;
  coldEmail: string;
};

export default function Home() {
  const [website, setWebsite] = useState("");
  const [contactName, setContactName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website, contactName, companyName }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate research.");
      }

      setResult(data.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <header className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1 rounded-full">
            Phase 03 · GTM Engineering
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            AI Outbound Research Agent
          </h1>
          <p className="text-slate-400">
            Scrape any US Home Services website with Jina Reader and generate
            structured outbound intelligence using Gemini.
          </p>
        </header>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">
                Contact Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jerry"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">
                Company Name
              </label>
              <input
                type="text"
                placeholder="e.g. Kwik Serv Plumbing & HVAC"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">
              Website URL <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. https://kwikservplumbing.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-2.5">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 disabled:text-emerald-200/70 text-slate-950 font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            {loading ? "Scraping & Analyzing..." : "Generate Outbound Research"}
          </button>
        </form>

        {/* Results */}
        {result && (
          <section className="space-y-4">
            {[
              { key: "serviceSummary", title: "1. Service Summary", value: result.serviceSummary },
              { key: "automationGap", title: "2. Automation Gap", value: result.automationGap },
              { key: "icebreaker", title: "3. Personalized Icebreaker", value: result.icebreaker },
              { key: "coldEmail", title: "4. Full 3-Sentence Cold Email", value: result.coldEmail },
            ].map((item) => (
              <div
                key={item.key}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-emerald-400">
                    {item.title}
                  </h2>
                  <button
                    onClick={() => handleCopy(item.key, item.value)}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                  >
                    {copiedField === item.key ? "Copied!" : "Copy"}
                  </button>
                </div>
                <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                  {item.value}
                </p>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}