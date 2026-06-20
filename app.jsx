
// ─── Helpers ────────────────────────────────────────────────────────────────

const ACTION_VERBS = [
  'Accelerated','Achieved','Architected','Automated','Boosted','Built','Championed',
  'Collaborated','Consolidated','Created','Delivered','Deployed','Designed','Developed',
  'Drove','Elevated','Engineered','Enhanced','Established','Executed','Expanded',
  'Generated','Implemented','Improved','Increased','Launched','Led','Leveraged',
  'Managed','Maximized','Mentored','Optimized','Orchestrated','Owned','Partnered',
  'Pioneered','Produced','Reduced','Refactored','Scaled','Spearheaded','Streamlined',
  'Transformed','Unified','Utilized','Validated','Delivered','Analyzed','Coordinated'
];

const ATS_KEYWORDS = [
  'managed','led','developed','implemented','designed','optimized','analyzed',
  'increased','reduced','improved','delivered','created','built','automated',
  'collaborated','coordinated','executed','established','launched','scaled',
  'revenue','growth','efficiency','performance','strategy','leadership','cross-functional',
  'stakeholder','agile','data-driven','roi','kpi','metrics','results','impact'
];

function pickVerb(exclude = []) {
  const pool = ACTION_VERBS.filter(v => !exclude.includes(v));
  return pool[Math.floor(Math.random() * pool.length)];
}

function extractMetrics(text) {
  const m = text.match(/\d+[\d,%.xX]*/g);
  return m ? m.slice(0, 2) : [];
}

function stripLeadingVerb(text) {
  return text.replace(/^\s*[A-Z][a-z]+ed\s+|^\s*[A-Z][a-z]+ing\s+/,'').trim();
}

function enhanceBullet(raw) {
  const core = stripLeadingVerb(raw.trim());
  const metrics = extractMetrics(raw);
  const hasPct  = raw.includes('%');
  const verb1   = pickVerb();
  const verb2   = pickVerb([verb1]);
  const verb3   = pickVerb([verb1, verb2]);

  const metricPhrase = metrics.length
    ? `, resulting in ${metrics[0]}${hasPct ? '' : '% improvement'}`
    : ', driving measurable business impact';

  return [
    `${verb1} ${core}${metricPhrase} and improving overall team efficiency by streamlining workflows across cross-functional teams.`,
    `${verb2} ${core} by implementing data-driven strategies${metrics[1] ? ` that achieved ${metrics[1]} gain` : ''}, enhancing performance and delivering scalable solutions aligned with organizational KPIs.`,
    `${verb3} ${core}, collaborating with stakeholders to optimize processes${metricPhrase.replace('resulting in','achieving')} and elevating product quality in an Agile environment.`
  ];
}

// ─── ATS Scorer ─────────────────────────────────────────────────────────────

function scoreATS(text) {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let score = 0;
  const found = [], missing = [];

  // keyword hits (40 pts)
  let kwHits = 0;
  ATS_KEYWORDS.forEach(kw => {
    if (lower.includes(kw)) { kwHits++; found.push(kw); }
    else missing.push(kw);
  });
  score += Math.min(40, Math.round((kwHits / ATS_KEYWORDS.length) * 40));

  // action verbs (20 pts)
  let verbHits = 0;
  ACTION_VERBS.forEach(v => { if (lower.includes(v.toLowerCase())) verbHits++; });
  score += Math.min(20, Math.round((verbHits / 10) * 20));

  // metrics/numbers (20 pts)
  const numMatches = (text.match(/\d+[\d,%.x]*/g) || []).length;
  score += Math.min(20, numMatches * 4);

  // length/structure (10 pts)
  if (words.length > 150) score += 10;
  else if (words.length > 80) score += 6;
  else score += 2;

  // sections (10 pts)
  const sections = ['experience','education','skills','summary','objective','projects','certifications'];
  let secHits = 0;
  sections.forEach(s => { if (lower.includes(s)) secHits++; });
  score += Math.min(10, secHits * 2);

  score = Math.min(100, score);

  const suggestions = [];
  if (verbHits < 5) suggestions.push('Add more strong action verbs (e.g., Spearheaded, Optimized, Engineered).');
  if (numMatches < 3) suggestions.push('Quantify achievements with numbers, percentages, or dollar amounts.');
  if (kwHits < 8) suggestions.push('Include more industry keywords: ' + missing.slice(0,5).join(', ') + '.');
  if (words.length < 150) suggestions.push('Expand resume content — aim for at least 300 words for ATS coverage.');
  if (secHits < 4) suggestions.push('Add missing sections: ' + sections.filter(s=>!lower.includes(s)).slice(0,3).join(', ') + '.');
  if (!lower.includes('linkedin')) suggestions.push('Include a LinkedIn profile URL.');
  if (!lower.includes('@')) suggestions.push('Ensure your email address is present.');

  return { score, found: found.slice(0,10), missing: missing.slice(0,8), suggestions };
}

// ─── Cover Letter Generator ──────────────────────────────────────────────────

function generateCoverLetter({ name, company, role, skills }) {
  const skillList = skills.split(',').map(s=>s.trim()).filter(Boolean);
  const today = new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  return `${today}

Hiring Manager
${company}

Dear Hiring Manager,

I am writing to express my strong interest in the ${role} position at ${company}. With a proven track record of delivering results and a passion for innovation, I am confident that my background aligns perfectly with your team's goals and values.

Throughout my career, I have developed deep expertise in ${skillList.slice(0,3).join(', ')}${skillList.length > 3 ? `, and ${skillList.slice(3).join(', ')}` : ''}. I thrive in fast-paced, collaborative environments and consistently bring a data-driven approach to solving complex challenges—qualities I understand are highly valued at ${company}.

In my previous roles, I have:
• Leveraged ${skillList[0] || 'core skills'} to deliver impactful, scalable solutions that drove measurable business outcomes.
• Collaborated cross-functionally with stakeholders to align technical execution with strategic priorities.
• Consistently exceeded KPIs by optimizing processes and introducing automation where applicable.

What excites me most about ${company} is your commitment to innovation and excellence. I am eager to bring my skills in ${skillList.slice(0,2).join(' and ')} to contribute meaningfully to your mission and help drive continued growth.

I would welcome the opportunity to discuss how my experience can add value to the ${role} team at ${company}. Thank you for your time and consideration—I look forward to the possibility of speaking with you.

Warm regards,

${name}`;
}

// ─── Components ──────────────────────────────────────────────────────────────

const { useState, useRef } = React;

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(()=>setCopied(false),2000); });
  };
  return (
    <button onClick={copy} className="text-xs px-3 py-1 rounded-full border border-white/10 text-slate-400 hover:text-white hover:border-brand-500 transition-all">
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}

function BulletEnhancer() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const generate = () => {
    if (!input.trim()) return;
    setLoading(true);
    setTimeout(() => {
      setResults(enhanceBullet(input));
      setLoading(false);
    }, 900);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Resume Bullet Enhancer</h2>
        <p className="text-slate-400 text-sm">Paste a weak bullet point — get 3 ATS-optimized, achievement-focused versions.</p>
      </div>
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-300">Your bullet point</label>
        <textarea
          id="bullet-input"
          rows={4}
          className="w-full rounded-xl p-4 text-sm resize-none transition-all"
          placeholder="e.g. Helped with marketing campaigns and increased sales by 20%"
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button
          id="enhance-btn"
          onClick={generate}
          disabled={loading || !input.trim()}
          className="btn-primary w-full py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? '⚡ Enhancing…' : '⚡ Enhance My Bullet'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">3 Enhanced Versions</h3>
          {results.map((r, i) => (
            <div key={i} className="glass rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300">Version {i+1}</span>
                <CopyBtn text={r} />
              </div>
              <p className="text-slate-200 text-sm leading-relaxed">• {r}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ATSChecker() {
  const [resume, setResume] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = () => {
    if (!resume.trim()) return;
    setLoading(true);
    setTimeout(() => {
      setResult(scoreATS(resume));
      setLoading(false);
    }, 1200);
  };

  const scoreColor = result
    ? result.score >= 75 ? 'text-green-400' : result.score >= 50 ? 'text-yellow-400' : 'text-red-400'
    : '';
  const barColor = result
    ? result.score >= 75 ? '#22c55e' : result.score >= 50 ? '#eab308' : '#ef4444'
    : '#2f53f5';

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">ATS Resume Checker</h2>
        <p className="text-slate-400 text-sm">Paste your resume text to get an ATS score, keyword analysis, and improvement tips.</p>
      </div>
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-300">Paste your resume</label>
        <textarea
          id="resume-input"
          rows={10}
          className="w-full rounded-xl p-4 text-sm resize-none transition-all"
          placeholder="Paste your full resume text here…"
          value={resume}
          onChange={e => setResume(e.target.value)}
        />
        <button
          id="analyze-btn"
          onClick={analyze}
          disabled={loading || !resume.trim()}
          className="btn-primary w-full py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? '🔍 Analyzing…' : '🔍 Analyze Resume'}
        </button>
      </div>

      {result && (
        <div className="space-y-5 animate-fade-in">
          {/* Score Ring */}
          <div className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex flex-col items-center">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10"/>
                  <circle cx="50" cy="50" r="42" fill="none" stroke={barColor} strokeWidth="10"
                    strokeDasharray={`${result.score * 2.638} 263.8`} strokeLinecap="round" style={{transition:'stroke-dasharray 1s ease'}}/>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-3xl font-black ${scoreColor}`}>{result.score}</span>
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
              </div>
              <span className="text-xs text-slate-400 mt-2">ATS Score</span>
            </div>
            <div className="flex-1 space-y-2">
              <p className="text-white font-semibold">
                {result.score >= 75 ? '🎉 Great! Your resume is ATS-friendly.' :
                 result.score >= 50 ? '⚠️ Decent — a few improvements will help.' :
                 '❌ Needs work — follow the suggestions below.'}
              </p>
              <p className="text-slate-400 text-sm">Score breakdown: keywords, action verbs, quantified achievements, length & structure.</p>
            </div>
          </div>

          {/* Keywords Found */}
          <div className="glass rounded-xl p-4 space-y-2">
            <h4 className="text-sm font-semibold text-green-400">✅ Keywords Detected ({result.found.length})</h4>
            <div className="flex flex-wrap gap-2">
              {result.found.map(k => (
                <span key={k} className="px-2 py-0.5 rounded-full text-xs bg-green-500/15 text-green-300 border border-green-500/20">{k}</span>
              ))}
            </div>
          </div>

          {/* Missing Keywords */}
          <div className="glass rounded-xl p-4 space-y-2">
            <h4 className="text-sm font-semibold text-yellow-400">⚠️ Suggested Keywords to Add ({result.missing.length})</h4>
            <div className="flex flex-wrap gap-2">
              {result.missing.map(k => (
                <span key={k} className="px-2 py-0.5 rounded-full text-xs bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">{k}</span>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div className="glass rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-brand-300">💡 Improvement Suggestions</h4>
            <ul className="space-y-2">
              {result.suggestions.map((s,i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-300">
                  <span className="text-brand-400 mt-0.5">→</span>{s}
                </li>
              ))}
              {result.suggestions.length === 0 && <li className="text-green-400 text-sm">Your resume looks strong! Consider tailoring keywords to each job description.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function CoverLetterGen() {
  const [form, setForm] = useState({ name:'', company:'', role:'', skills:'' });
  const [letter, setLetter] = useState('');
  const [loading, setLoading] = useState(false);

  const set = k => e => setForm(f => ({...f, [k]: e.target.value}));
  const valid = form.name && form.company && form.role && form.skills;

  const generate = () => {
    if (!valid) return;
    setLoading(true);
    setTimeout(() => {
      setLetter(generateCoverLetter(form));
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Cover Letter Generator</h2>
        <p className="text-slate-400 text-sm">Fill in your details to generate a professional, tailored cover letter instantly.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { id:'cl-name', key:'name', label:'Your Full Name', ph:'Jane Doe' },
          { id:'cl-company', key:'company', label:'Company Name', ph:'Google' },
          { id:'cl-role', key:'role', label:'Job Role', ph:'Senior Product Manager' },
        ].map(({ id, key, label, ph }) => (
          <div key={key} className="space-y-1">
            <label className="text-sm font-medium text-slate-300">{label}</label>
            <input id={id} type="text" className="w-full rounded-xl p-3 text-sm" placeholder={ph} value={form[key]} onChange={set(key)} />
          </div>
        ))}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-sm font-medium text-slate-300">Key Skills <span className="text-slate-500">(comma-separated)</span></label>
          <input id="cl-skills" type="text" className="w-full rounded-xl p-3 text-sm" placeholder="Python, Data Analysis, Leadership, Agile" value={form.skills} onChange={set('skills')} />
        </div>
      </div>
      <button
        id="generate-letter-btn"
        onClick={generate}
        disabled={loading || !valid}
        className="btn-primary w-full py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? '✍️ Generating…' : '✍️ Generate Cover Letter'}
      </button>

      {letter && (
        <div className="glass rounded-xl p-5 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300">Your Cover Letter</h3>
            <CopyBtn text={letter} />
          </div>
          <pre className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed font-inter">{letter}</pre>
        </div>
      )}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

function App() {
  const [tab, setTab] = useState('bullet');
  const tabs = [
    { id:'bullet', label:'⚡ Bullet Enhancer' },
    { id:'ats',    label:'🔍 ATS Checker' },
    { id:'cover',  label:'✍️ Cover Letter' },
  ];

  return (
    <div className="min-h-screen text-white" style={{background:'linear-gradient(135deg,#080d1a 0%,#0d1529 50%,#0a0f1f 100%)'}}>
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl btn-primary flex items-center justify-center text-lg">🚀</div>
            <div>
              <span className="font-black text-lg gradient-text">CareerBoost AI</span>
              <span className="hidden sm:inline text-slate-500 text-xs ml-2">ATS-Optimized Career Tools</span>
            </div>
          </div>
          <a
            id="digital-heroes-btn"
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:scale-105"
          >
            Built for Digital Heroes
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-14 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-brand-300 mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
          AI-Powered · No API Key Required · Free Forever
        </div>
        <h1 className="text-4xl sm:text-5xl font-black leading-tight mb-4">
          Land Your Dream Job with<br />
          <span className="gradient-text">CareerBoost AI</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto">
          Enhance resume bullets, score your ATS compatibility, and generate compelling cover letters — all in seconds.
        </p>
      </section>

      {/* Tab Navigation */}
      <div className="max-w-5xl mx-auto px-4 mb-6">
        <div className="glass rounded-2xl p-1.5 flex gap-1">
          {tabs.map(t => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? 'tab-active text-white glow' : 'text-slate-400 hover:text-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tool Panel */}
      <main className="max-w-5xl mx-auto px-4 pb-20">
        <div className="glass rounded-2xl p-6 sm:p-8 glow">
          {tab === 'bullet' && <BulletEnhancer />}
          {tab === 'ats'    && <ATSChecker />}
          {tab === 'cover'  && <CoverLetterGen />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-sm">
          <div className="flex items-center gap-2">
            <span className="gradient-text font-bold">CareerBoost AI</span>
            <span>· Built to help job seekers win</span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span>Made by <span className="text-slate-300 font-medium">Digital Hero</span></span>
            <span className="hidden sm:inline">·</span>
            <a href="mailto:hello@digitalheroesco.com" className="text-brand-400 hover:text-brand-300 transition-colors">hello@digitalheroesco.com</a>
            <span className="hidden sm:inline">·</span>
            <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:text-brand-300 transition-colors">digitalheroesco.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
