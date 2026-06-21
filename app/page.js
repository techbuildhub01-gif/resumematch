"use client";
import React, { useState, useEffect } from "react";
import {
  Sparkles, FileText, Briefcase, Check, AlertTriangle, Target,
  Lightbulb, RotateCcw, Loader2, Tag, ChevronRight, Sun, Moon, Upload
} from "lucide-react";

// --- this file goes in:  app/page.js  ---
// NOTE: the FIRST line of this file must be   "use client";

const LIGHT_C = { green: "#15A66A", amber: "#E0930C", rose: "#E5484D", brand: "#5B4DE8" };
const DARK_C  = { green: "#34D399", amber: "#FBBF24", rose: "#FB7185", brand: "#8B7BFF" };
const SCORE_C = { green: "#34D399", amber: "#FBBF24", rose: "#FB7185" };

const SAMPLE_RESUME = `Front-End Developer

EXPERIENCE
- Built responsive web apps using React and Next.js
- Developed an e-commerce grocery store front-end (cart, wishlist, categories)
- Created interactive UI prototypes and reusable components

SKILLS
HTML, CSS, JavaScript, React, Next.js, Tailwind CSS, Git, responsive design

EDUCATION
BS Computer Science (in progress)`;

const SAMPLE_JD = `Frontend Developer (React)

We're hiring a Frontend Developer to build scalable, high-quality web apps.

Requirements:
- 2+ years building UIs with React
- Strong JavaScript and TypeScript
- Experience consuming REST APIs
- State management (Redux or Zustand)
- Unit testing (Jest / React Testing Library)
- Familiarity with CI/CD

Nice to have: Next.js, Tailwind CSS, AWS`;

const FALLBACK = {
  matchScore: 72,
  summary: "Strong front-end base — add TypeScript, testing, and state management to fully match this role.",
  strengths: [
    "Solid React and Next.js experience matches the core stack",
    "Real project work (e-commerce front-end) shows practical delivery",
    "Tailwind CSS and responsive design cover the nice-to-haves",
  ],
  gaps: [
    "No TypeScript experience listed, but it's required",
    "Missing state management (Redux / Zustand) and testing (Jest)",
    "No mention of REST API integration or CI/CD",
  ],
  matchedKeywords: ["React", "Next.js", "JavaScript", "Tailwind CSS", "Responsive design", "Git"],
  missingKeywords: ["TypeScript", "Redux", "Jest", "REST APIs", "CI/CD", "AWS"],
  suggestions: [
    "Build one project in TypeScript and add it to your Skills section",
    "Describe REST API integration in one of your existing apps",
    "Learn basic Jest testing and add a 'Testing' line to your resume",
    "Mention any state management you've used (Context, Redux, or Zustand)",
  ],
  usedFallback: true,
};

function normalize(p) {
  const arr = (x) => (Array.isArray(x) ? x.filter(Boolean).map(String) : []);
  return {
    matchScore: Math.max(0, Math.min(100, Math.round(Number(p.matchScore) || 0))),
    summary: String(p.summary || ""),
    strengths: arr(p.strengths),
    gaps: arr(p.gaps),
    matchedKeywords: arr(p.matchedKeywords),
    missingKeywords: arr(p.missingKeywords),
    suggestions: arr(p.suggestions),
    usedFallback: false,
  };
}

function verdict(s) {
  if (s >= 75) return { label: "Strong match", color: SCORE_C.green };
  if (s >= 55) return { label: "Good match", color: SCORE_C.amber };
  return { label: "Needs work", color: SCORE_C.rose };
}

// extract text from a PDF in the browser (loaded only on the client, on demand)
async function extractPdfText(file) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buf }).promise;
  let out = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    out += content.items.map((it) => (it && it.str ? it.str : "")).join(" ") + "\n";
  }
  return out.replace(/[ \t]+\n/g, "\n").trim();
}

const CSS = `
.rz-root.light{ --bg:#F3F4F9; --surface:#fff; --ink:#14151E; --muted:#6E6F7E; --line:#E8E9F1;
  --brand:#5B4DE8; --brand2:#7C5CF6; --score-bg:#15162A; --field-bg:#FBFBFE; --tint:#F2F3F9; --brand-tint:#EEEBFE;
  --chip-on-bg:#E6F6EF; --chip-on-fg:#0E7A4D; --chip-off-bg:#fff; --chip-off-fg:#8A6A12; --chip-off-bd:#E6C766;
  --skel1:#ECEDF4; --skel2:#F5F6FB; }
.rz-root.dark{ --bg:#0A0B12; --surface:#13141E; --ink:#E9EAF2; --muted:#8A8CA3; --line:#262838;
  --brand:#8B7BFF; --brand2:#A78BFF; --score-bg:#0E0F18; --field-bg:#0E0F17; --tint:#1B1C29; --brand-tint:#1E1A38;
  --chip-on-bg:#0F2A20; --chip-on-fg:#4FE0B5; --chip-off-bg:#13141E; --chip-off-fg:#E2B45C; --chip-off-bd:#4A3C1A;
  --skel1:#1A1B27; --skel2:#23253480; }
.rz-root{ min-height:100vh; background:var(--bg); color:var(--ink); padding:28px 16px 40px;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased; transition:background .2s,color .2s; }
.rz-wrap{ max-width:1040px; margin:0 auto; }
.rz-head{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:22px; }
.rz-brand{ display:flex; align-items:center; gap:11px; }
.rz-right{ display:flex; align-items:center; gap:10px; }
.rz-logo{ width:42px; height:42px; border-radius:13px; background:linear-gradient(135deg,var(--brand2),var(--brand)); display:flex; align-items:center; justify-content:center; box-shadow:0 6px 16px rgba(123,92,246,.32); }
.rz-name{ font-size:19px; font-weight:800; letter-spacing:-.4px; }
.rz-tag{ font-size:12.5px; color:var(--muted); margin-top:-2px; }
.rz-pill{ display:inline-flex; align-items:center; gap:6px; background:var(--brand-tint); color:var(--brand); font-size:12px; font-weight:700; padding:7px 12px; border-radius:999px; }
.rz-toggle{ width:38px; height:38px; border-radius:11px; border:1px solid var(--line); background:var(--surface); color:var(--ink); display:flex; align-items:center; justify-content:center; cursor:pointer; transition:border-color .12s; }
.rz-toggle:hover{ border-color:var(--brand); }
.rz-hero{ margin-bottom:18px; }
.rz-hero h1{ font-size:27px; font-weight:800; letter-spacing:-.7px; margin:0 0 6px; line-height:1.15; }
.rz-hero p{ font-size:15px; color:var(--muted); margin:0; max-width:560px; line-height:1.5; }
.rz-grid2{ display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.rz-field{ background:var(--surface); border:1px solid var(--line); border-radius:18px; padding:16px; }
.rz-flabel{ display:flex; align-items:center; gap:8px; font-weight:700; font-size:14px; margin-bottom:10px; }
.rz-ficon{ width:28px; height:28px; border-radius:9px; background:var(--tint); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.rz-upload{ margin-left:auto; display:inline-flex; align-items:center; gap:6px; font-size:12.5px; font-weight:700; color:var(--brand); background:var(--brand-tint); padding:6px 11px; border-radius:9px; cursor:pointer; transition:filter .12s; }
.rz-upload:hover{ filter:brightness(1.05); }
.rz-pdf{ display:flex; align-items:center; gap:7px; font-size:12px; color:var(--muted); margin-top:9px; }
.rz-pdf.ok{ color:var(--brand); }
.rz-pdf.err{ color:#E5484D; }
.rz-ta{ width:100%; box-sizing:border-box; min-height:188px; resize:vertical; border:1px solid var(--line); border-radius:12px; padding:12px 13px;
  font-size:13.5px; line-height:1.55; color:var(--ink); background:var(--field-bg); font-family:inherit; outline:none; transition:border-color .15s,box-shadow .15s; }
.rz-ta:focus{ border-color:var(--brand); box-shadow:0 0 0 3px rgba(123,92,246,.18); }
.rz-ta::placeholder{ color:var(--muted); }
.rz-actions{ display:flex; gap:10px; align-items:center; margin:16px 0 6px; }
.rz-btn{ display:inline-flex; align-items:center; justify-content:center; gap:9px; border:none; cursor:pointer; font-family:inherit; font-size:15px; font-weight:700;
  padding:14px 22px; border-radius:14px; color:#fff; background:linear-gradient(135deg,var(--brand2),var(--brand)); box-shadow:0 8px 20px rgba(123,92,246,.3); transition:transform .12s,box-shadow .12s,opacity .12s; }
.rz-btn:hover{ transform:translateY(-1px); box-shadow:0 12px 26px rgba(123,92,246,.36); }
.rz-btn:active{ transform:translateY(0); }
.rz-btn:disabled{ opacity:.7; cursor:default; transform:none; }
.rz-ghost{ background:none; border:1px solid var(--line); color:var(--ink); cursor:pointer; font-family:inherit; font-weight:600; font-size:14px; padding:13px 16px; border-radius:13px; display:inline-flex; align-items:center; gap:8px; transition:border-color .12s; }
.rz-ghost:hover{ border-color:var(--brand); }
.rz-results{ margin-top:22px; }
.rz-empty{ background:var(--surface); border:1px dashed var(--line); border-radius:18px; padding:34px 22px; text-align:center; }
.rz-empty .ic{ width:54px; height:54px; border-radius:16px; background:var(--brand-tint); display:flex; align-items:center; justify-content:center; margin:0 auto 14px; }
.rz-empty h3{ margin:0 0 6px; font-size:17px; font-weight:800; }
.rz-empty p{ margin:0 auto; font-size:13.5px; color:var(--muted); max-width:420px; line-height:1.5; }
.rz-scorecard{ background:var(--score-bg); color:#fff; border:1px solid var(--line); border-radius:20px; padding:22px; display:flex; gap:22px; align-items:center; overflow:hidden; position:relative; }
.rz-scorecard::after{ content:""; position:absolute; right:-60px; top:-60px; width:200px; height:200px; border-radius:50%; background:radial-gradient(circle,rgba(139,123,255,.4),transparent 70%); }
.rz-gauge-wrap{ position:relative; flex-shrink:0; width:150px; height:150px; }
.rz-gauge-num{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.rz-gauge-num b{ font-size:38px; font-weight:800; letter-spacing:-1px; line-height:1; }
.rz-gauge-num span{ font-size:11px; color:#A9ABC9; margin-top:3px; text-transform:uppercase; letter-spacing:1px; }
.rz-verdict{ flex:1; min-width:0; }
.rz-vbadge{ display:inline-flex; align-items:center; gap:7px; font-weight:800; font-size:14px; padding:7px 13px; border-radius:999px; margin-bottom:11px; }
.rz-vsum{ font-size:16px; line-height:1.45; color:#EDEDF6; margin:0; font-weight:500; }
.rz-note{ font-size:11.5px; color:#9A9CBB; margin-top:12px; display:flex; align-items:center; gap:6px; }
.rz-cards{ display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:14px; }
.rz-card{ background:var(--surface); border:1px solid var(--line); border-radius:18px; padding:18px; }
.rz-ctitle{ display:flex; align-items:center; gap:9px; font-size:14.5px; font-weight:800; margin-bottom:14px; }
.rz-cic{ width:30px; height:30px; border-radius:9px; display:flex; align-items:center; justify-content:center; }
.rz-li{ display:flex; gap:10px; align-items:flex-start; font-size:13.5px; line-height:1.5; padding:7px 0; color:var(--ink); }
.rz-li .b{ flex-shrink:0; margin-top:1px; }
.rz-sub{ font-size:12px; font-weight:700; margin:0 0 8px; }
.rz-chips{ display:flex; flex-wrap:wrap; gap:8px; }
.rz-chip{ font-size:12.5px; font-weight:600; padding:6px 12px; border-radius:999px; display:inline-flex; align-items:center; gap:6px; }
.rz-chip-on{ background:var(--chip-on-bg); color:var(--chip-on-fg); }
.rz-chip-off{ background:var(--chip-off-bg); color:var(--chip-off-fg); border:1px dashed var(--chip-off-bd); }
.rz-foot{ text-align:center; font-size:12px; color:var(--muted); margin-top:24px; }
.rz-skel{ background:linear-gradient(90deg,var(--skel1) 25%,var(--skel2) 37%,var(--skel1) 63%); background-size:400% 100%; animation:rzshimmer 1.3s ease infinite; border-radius:12px; }
.rz-reveal{ animation:rzfade .5s ease both; }
@keyframes rzshimmer{ 0%{background-position:100% 0} 100%{background-position:0 0} }
@keyframes rzfade{ from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }
@keyframes rzspin{ to{ transform:rotate(360deg) } }
.rz-spin{ animation:rzspin .8s linear infinite; }
@media (max-width:740px){
  .rz-grid2{ grid-template-columns:1fr; }
  .rz-cards{ grid-template-columns:1fr; }
  .rz-scorecard{ flex-direction:column; text-align:center; }
  .rz-verdict{ width:100%; }
  .rz-hero h1{ font-size:23px; }
  .rz-actions{ flex-direction:column; align-items:stretch; }
}
@media (prefers-reduced-motion: reduce){
  .rz-skel,.rz-reveal,.rz-spin{ animation:none !important; }
  .rz-btn,.rz-ta,.rz-ghost,.rz-toggle,.rz-root{ transition:none !important; }
}
`;

export default function Home() {
  const [theme, setTheme] = useState("dark");
  const [resume, setResume] = useState(SAMPLE_RESUME);
  const [jd, setJd] = useState(SAMPLE_JD);
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [pdfStatus, setPdfStatus] = useState("idle");      // resume pdf: idle | extracting | done | error
  const [pdfName, setPdfName] = useState("");
  const [jdPdfStatus, setJdPdfStatus] = useState("idle");  // jd pdf: idle | extracting | done | error
  const [jdPdfName, setJdPdfName] = useState("");

  const c = theme === "dark" ? DARK_C : LIGHT_C;

  // shared PDF picker — works for both resume and job description
  function pickPdf(e, setText, setSt, setName) {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    setName(file.name);
    setSt("extracting");
    extractPdfText(file)
      .then((text) => {
        if (!text) throw new Error("empty");
        setText(text);
        setSt("done");
      })
      .catch(() => setSt("error"));
  }

  async function analyze() {
    if (!resume.trim() || !jd.trim()) return;
    setStatus("loading");
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jd }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "failed");
      setResult(normalize(data));
    } catch (e) {
      setResult(FALLBACK);
    }
    setStatus("done");
  }

  function reset() {
    setStatus("idle");
    setResult(null);
    setScore(0);
    setPdfStatus("idle"); setPdfName("");
    setJdPdfStatus("idle"); setJdPdfName("");
  }

  useEffect(() => {
    if (status !== "done" || !result) return;
    const target = result.matchScore;
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setScore(target); return; }
    setScore(0);
    let cur = 0;
    const step = Math.max(1, Math.round(target / 32));
    const id = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(id); }
      setScore(cur);
    }, 22);
    return () => clearInterval(id);
  }, [status, result]);

  const r = 64, CIRC = 2 * Math.PI * r;
  const v = result ? verdict(result.matchScore) : null;

  return (
    <div className={"rz-root " + theme}>
      <style>{CSS}</style>
      <div className="rz-wrap">

        <div className="rz-head">
          <div className="rz-brand">
            <div className="rz-logo"><Sparkles size={22} color="#fff" /></div>
            <div>
              <div className="rz-name">ResuMatch</div>
              <div className="rz-tag">Resume &harr; Job match analyzer</div>
            </div>
          </div>
          <div className="rz-right">
            <button className="rz-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="rz-pill"><Sparkles size={13} />Powered by Intelligence</div>
          </div>
        </div>

        <div className="rz-hero">
          <h1>See how your resume matches any job — in seconds.</h1>
          <p>Upload (or paste) your resume and the job description — both accept PDFs — and get a match score, the keywords you're missing, and clear tips to improve.</p>
        </div>

        <div className="rz-grid2">
          <div className="rz-field">
            <div className="rz-flabel">
              <span className="rz-ficon"><FileText size={16} color={c.brand} /></span>
              Your resume
              <label className="rz-upload">
                <Upload size={14} /> Upload PDF
                <input type="file" accept="application/pdf" style={{ display: "none" }} onChange={(e) => pickPdf(e, setResume, setPdfStatus, setPdfName)} />
              </label>
            </div>
            <textarea className="rz-ta" value={resume} onChange={(e) => setResume(e.target.value)} placeholder="Upload a PDF above, or paste your resume text here…" />
            {pdfStatus === "extracting" && <div className="rz-pdf"><Loader2 size={13} className="rz-spin" /> Reading {pdfName}…</div>}
            {pdfStatus === "done" && <div className="rz-pdf ok"><Check size={13} /> Loaded text from {pdfName}</div>}
            {pdfStatus === "error" && <div className="rz-pdf err"><AlertTriangle size={13} /> Couldn't read this PDF (it may be scanned/image-based). Paste your resume instead.</div>}
          </div>

          <div className="rz-field">
            <div className="rz-flabel">
              <span className="rz-ficon"><Briefcase size={16} color={c.brand} /></span>
              Job description
              <label className="rz-upload">
                <Upload size={14} /> Upload PDF
                <input type="file" accept="application/pdf" style={{ display: "none" }} onChange={(e) => pickPdf(e, setJd, setJdPdfStatus, setJdPdfName)} />
              </label>
            </div>
            <textarea className="rz-ta" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Upload a PDF above, or paste the job description here…" />
            {jdPdfStatus === "extracting" && <div className="rz-pdf"><Loader2 size={13} className="rz-spin" /> Reading {jdPdfName}…</div>}
            {jdPdfStatus === "done" && <div className="rz-pdf ok"><Check size={13} /> Loaded text from {jdPdfName}</div>}
            {jdPdfStatus === "error" && <div className="rz-pdf err"><AlertTriangle size={13} /> Couldn't read this PDF (it may be scanned/image-based). Paste it instead.</div>}
          </div>
        </div>

        <div className="rz-actions">
          <button className="rz-btn" onClick={analyze} disabled={status === "loading"}>
            {status === "loading" ? <><Loader2 size={18} className="rz-spin" /> Analyzing…</> : <><Sparkles size={18} /> Analyze match</>}
          </button>
          <button className="rz-ghost" onClick={reset}><RotateCcw size={15} /> Reset</button>
        </div>

        <div className="rz-results">
          {status === "idle" && (
            <div className="rz-empty">
              <div className="ic"><Target size={26} color={c.brand} /></div>
              <h3>Your match report appears here</h3>
              <p>Upload or paste your resume and a job description, then hit “Analyze match” for a score and tailored feedback.</p>
            </div>
          )}

          {status === "loading" && (
            <div>
              <div className="rz-skel" style={{ height: 194, borderRadius: 20 }} />
              <div className="rz-cards">
                <div className="rz-skel" style={{ height: 150 }} />
                <div className="rz-skel" style={{ height: 150 }} />
              </div>
              <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, marginTop: 14, display: "flex", justifyContent: "center", gap: 8, alignItems: "center" }}>
                <Loader2 size={15} className="rz-spin" /> Reading your resume and the role…
              </div>
            </div>
          )}

          {status === "done" && result && (
            <div className="rz-reveal">
              <div className="rz-scorecard">
                <div className="rz-gauge-wrap">
                  <svg width="150" height="150" viewBox="0 0 150 150">
                    <circle cx="75" cy="75" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="12" />
                    <circle cx="75" cy="75" r={r} fill="none" stroke={v.color} strokeWidth="12" strokeLinecap="round"
                      strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - score / 100)}
                      transform="rotate(-90 75 75)" style={{ transition: "stroke-dashoffset .15s linear" }} />
                  </svg>
                  <div className="rz-gauge-num"><b>{score}%</b><span>match</span></div>
                </div>
                <div className="rz-verdict">
                  <span className="rz-vbadge" style={{ background: v.color + "22", color: v.color }}>
                    <Target size={15} /> {v.label}
                  </span>
                  <p className="rz-vsum">{result.summary}</p>
                  {result.usedFallback && (
                    <div className="rz-note"><AlertTriangle size={13} /> Showing a sample analysis — live AI is unavailable (check your API key).</div>
                  )}
                </div>
              </div>

              <div className="rz-cards">
                <div className="rz-card">
                  <div className="rz-ctitle"><span className="rz-cic" style={{ background: c.green + "26" }}><Check size={17} color={c.green} /></span> Strengths</div>
                  {result.strengths.map((s, i) => (<div className="rz-li" key={i}><Check size={15} color={c.green} className="b" /> {s}</div>))}
                </div>

                <div className="rz-card">
                  <div className="rz-ctitle"><span className="rz-cic" style={{ background: c.rose + "26" }}><AlertTriangle size={16} color={c.rose} /></span> Gaps to address</div>
                  {result.gaps.map((s, i) => (<div className="rz-li" key={i}><AlertTriangle size={14} color={c.rose} className="b" /> {s}</div>))}
                </div>

                <div className="rz-card">
                  <div className="rz-ctitle"><span className="rz-cic" style={{ background: c.brand + "26" }}><Tag size={16} color={c.brand} /></span> Keywords</div>
                  <p className="rz-sub" style={{ color: c.green }}>Matched</p>
                  <div className="rz-chips" style={{ marginBottom: 14 }}>
                    {result.matchedKeywords.map((k, i) => <span className="rz-chip rz-chip-on" key={i}><Check size={12} /> {k}</span>)}
                    {result.matchedKeywords.length === 0 && <span style={{ fontSize: 12.5, color: "var(--muted)" }}>None detected</span>}
                  </div>
                  <p className="rz-sub" style={{ color: c.amber }}>Missing from your resume</p>
                  <div className="rz-chips">
                    {result.missingKeywords.map((k, i) => <span className="rz-chip rz-chip-off" key={i}>{k}</span>)}
                    {result.missingKeywords.length === 0 && <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Nothing major missing</span>}
                  </div>
                </div>

                <div className="rz-card">
                  <div className="rz-ctitle"><span className="rz-cic" style={{ background: c.amber + "26" }}><Lightbulb size={16} color={c.amber} /></span> How to improve</div>
                  {result.suggestions.map((s, i) => (<div className="rz-li" key={i}><ChevronRight size={15} color={c.brand} className="b" /> {s}</div>))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rz-foot">Analysis · scores are guidance, not a guarantee</div>
      </div>
    </div>
  );
}