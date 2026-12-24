import React, { useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { Leaf, LayoutDashboard, Sparkles, AudioLines, Image as ImageIcon, Network, Ghost, MapPinned, FileText, Settings, Database, Send, ShieldCheck, PawPrint, MapPin, Target, RefreshCw, Download, Activity, ChevronRight, Menu, X, CheckCircle2, AlertTriangle, Trees, ClipboardCheck, Search } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const API = `${API_BASE}/api`;
const nav = [['Dashboard', LayoutDashboard], ['AI Agent', Sparkles], ['Audio Analysis', AudioLines], ['Image Analysis', ImageIcon], ['Species Discovery', Network], ['Ghost Population', Ghost], ['Field Optimizer', MapPinned], ['Reports', FileText]];
const palette = ['#16834a','#3989c9','#e89a32','#8b5cf6','#d45d79'];

export default function App() {
  const [overview, setOverview] = useState(null), [ghost, setGhost] = useState(null), [datasets, setDatasets] = useState(null);
  const [question, setQuestion] = useState(''), [chat, setChat] = useState([]), [busy, setBusy] = useState(false);
  const [page, setPage] = useState('Dashboard'), [err, setErr] = useState(''), [loading, setLoading] = useState(false), [mobileNav, setMobileNav] = useState(false);

  async function loadData() {
    setLoading(true); setErr('');
    try {
      const paths = ['/overview', '/ghost', '/datasets'];
      const results = await Promise.all(paths.map(async p => { const r = await fetch(API + p);
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || `${p}: HTTP ${r.status}`);
        return d; }));
      setOverview(results[0]); setGhost(results[1]); setDatasets(results[2]);
    } catch (e) {
      const message = e instanceof TypeError
        ? 'The API could not be reached. Check VITE_API_URL in Vercel and CORS_ORIGINS in Render.'
        : e.message;
      setErr(`Could not load biodiversity data: ${message}`);
    }
    finally { setLoading(false); }
  }
  useEffect(() => { loadData(); }, []);

  const trends = useMemo(() => {
    if (!ghost?.trend_rows) return [];
    const waves = [...new Set(ghost.trend_rows.map(x => x.wave))].sort((a,b) => a.localeCompare(b, undefined, {numeric:true}));
    return waves.map(w => { const row = { wave: w }; ghost.trend_rows.filter(x => x.wave === w).forEach(x => { row[x.species_id] = x.corrected_screening; }); return row; });
  }, [ghost]);
  const go = name => { setPage(name); setMobileNav(false); };

  async function ask(q = question) {
    if (!q.trim() || busy) return;
    const prompt = q.trim(); setChat(c => [...c, { role: 'user', text: prompt }]); setQuestion(''); setBusy(true);
    try {
      const r = await fetch(API + '/agent/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: prompt }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.detail || `HTTP ${r.status}`);
      setChat(c => [...c, { role: 'agent', text: d.answer, evidence: d.evidence, caveat: d.caveat, tool: d.tool }]);
    } catch (e) { setChat(c => [...c, { role: 'agent', text: `The request could not be completed: ${e.message}` }]); }
    finally { setBusy(false); }
  }
  function downloadReport() {
    const payload = { generated_at: new Date().toISOString(), overview, dataset_quality: datasets, ghost_population: ghost, limitation: 'Exploratory screening only; not a validated occupancy model. CAL/BLIND mapping is not supplied.' };
    saveBlob(JSON.stringify(payload, null, 2), 'ecoguard-research-report.json', 'application/json');
  }
  function downloadCsv() {
    if (!ghost) return;
    const rows = [['record_type','id','region_or_guild','priority_or_interpretation','adjusted_change','observed_change','uncertainty_or_cost']];
    (ghost.species_summary || []).forEach(s => rows.push(['species', s.species_id, s.guild, s.interpretation, s.corrected_change, s.observed_change, s.mean_uncertainty]));
    (ghost.field_plan || []).forEach(s => rows.push(['field_site', s.site_id, s.region, s.priority, '', '', s.cost]));
    saveBlob(rows.map(row => row.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\r\n'), 'ecoguard-screening-results.csv', 'text/csv;charset=utf-8');
  }

  return <div className="app-shell">
    {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-icon"><Leaf size={25}/></span><div><b>EcoGuard AI</b><small>Biodiversity Intelligence</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(([n, I]) => <button className={'nav-item ' + (page === n ? 'active' : '')} key={n} onClick={() => go(n)}><I size={18}/><span>{n}</span>{page === n && <span className="nav-marker"/>}</button>)}
      <div className="sidebar-spacer"/>
      <div className="offline-card"><span className="pulse-dot"/><div><b>{overview ? 'Data core connected' : 'Connecting to data core'}</b><small>{overview ? 'Live API connection' : 'Checking Render API'}</small></div></div>
      <button className="nav-item refresh-nav" onClick={loadData} disabled={loading}><RefreshCw size={17} className={loading ? 'spin' : ''}/><span>{loading ? 'Refreshing…' : 'Refresh data'}</span></button>
      <div className="mission-label">OOTY HACKS 2026 <b>Mission 02 · Beyond the Canopy</b></div>
      <button className="settings-link" onClick={() => go('Reports')}><Settings size={17}/> Research & exports</button>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="crumb"><b>OOTY HACKS 2026</b><span>/</span><span>Mission 02 · Beyond the Canopy</span><span className="crumb-sub">× The Ghost Population</span></div><div className="top-actions"><span className={`connection-pill ${overview ? 'connected' : ''}`}><i/>{overview ? 'Backend connected' : 'Connecting'}</span><span className="mode-pill"><ShieldCheck size={15}/> CAL / BLIND safeguards</span><div className="avatar">E</div></div></header>
      {err && <div className="alert"><AlertTriangle size={17}/>{err}<button onClick={loadData}>Retry</button></div>}
      {loading && !overview && <div className="loading-strip"><span className="spin-dot"/> Connecting to biodiversity datasets…</div>}
      {page === 'Dashboard' && <Dashboard overview={overview} ghost={ghost} datasets={datasets} trends={trends} go={go} ask={ask} />}
      {page === 'AI Agent' && <AgentPage chat={chat} question={question} setQuestion={setQuestion} ask={ask} busy={busy}/>}
      {page === 'Audio Analysis' && <MediaModule kind="audio" icon={AudioLines} title="Audio Analysis" description="Upload and validate WAV field recordings for the acoustic research pipeline." />}
      {page === 'Image Analysis' && <MediaModule kind="image" icon={ImageIcon} title="Image Analysis" description="Upload and validate camera-trap images for the visual research pipeline." />}
      {page === 'Species Discovery' && <SpeciesPage overview={overview} ghost={ghost}/>}
      {page === 'Ghost Population' && <GhostPage ghost={ghost} trends={trends}/>}
      {page === 'Field Optimizer' && <FieldPage ghost={ghost}/>}
      {page === 'Reports' && <ReportsPage overview={overview} ghost={ghost} datasets={datasets} downloadReport={downloadReport} downloadCsv={downloadCsv}/>}
    </main>
  </div>;
}

function saveBlob(content, name, type) { const blob = new Blob([content], {type}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function PageHeading({title,subtitle,tag}) { return <div className="page-heading"><div><span className="eyebrow-small">ECOGUARD WORKSPACE</span><h1>{title}</h1><p>{subtitle}</p></div>{tag && <span className="soft-tag">{tag}</span>}</div>; }
function EmptyData() { return <div className="empty-state"><Database size={24}/><b>No dataset results available</b><span>Check the backend connection and refresh the data.</span></div>; }
function Metric({icon:Icon,label,value,delta,tone='green'}) { return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={22}/></div><div className="metric-copy"><b>{value ?? '—'}</b><small>{label}</small></div>{delta && <span className="metric-delta">{delta}</span>}</div>; }

function Dashboard({overview,ghost,datasets,trends,go,ask}) {
  const [tab,setTab] = useState('trends');
  const species = ghost?.species_summary || [];
  const priority = ghost?.field_plan || [];
  const topSpecies = species.slice(0,4);
  const coverage = datasets ? Math.max(0, 100 - Math.round((datasets.missing_detector_labels || 0) / Math.max(1, overview?.survey_records || 1) * 100)) : null;
  return <div className="dashboard-view">
    <section className="hero-banner"><div className="hero-copy"><span className="hero-kicker"><Leaf size={14}/> AUTONOMOUS BIODIVERSITY INTELLIGENCE</span><h1>Discover. Understand.<br/><em>Protect biodiversity.</em></h1><p>Explore ecological evidence, investigate detection bias and direct field verification with one connected research workspace.</p><div className="hero-tags"><span><AudioLines size={14}/> Bioacoustics</span><span><ImageIcon size={14}/> Camera-trap media</span><span><Database size={14}/> Ecological data</span><span><Sparkles size={14}/> Research agent</span></div></div><div className="hero-landscape" aria-hidden="true"><div className="hero-sun"/><div className="ridge ridge-back"/><div className="ridge ridge-front"/><div className="hero-tree tree-one">♣</div><div className="hero-tree tree-two">♣</div><div className="deer-figure">🦌</div><div className="mission-card"><span className="mission-leaf"><Leaf size={18}/></span><div><small>MISSION 02</small><b>Beyond the Canopy</b><span>Multimodal biodiversity intelligence</span></div></div></div></section>

    <section className="metrics-row"><Metric icon={PawPrint} label="Species analysed" value={overview?.species_analysed?.toLocaleString()} tone="green"/><Metric icon={Database} label="Survey records" value={overview?.survey_records?.toLocaleString()} tone="blue"/><Metric icon={MapPin} label="Regions monitored" value={overview?.regions?.toLocaleString()} tone="mint"/><Metric icon={Target} label="Priority field sites" value={priority.length || (ghost ? 0 : null)} tone="orange"/></section>

    <section className="dashboard-grid"><div className="panel analytics-panel"><div className="panel-title-row"><div><span className="eyebrow-small">ECOLOGICAL INTELLIGENCE</span><h2>{tab==='trends'?'Species detection trends':tab==='ghost'?'Ghost population screening':tab==='species'?'Species trend assessment':'Field verification plan'}</h2></div><span className="live-tag"><i/> Dataset live</span></div><div className="tabs"><button className={tab==='trends'?'selected':''} onClick={()=>setTab('trends')}>Biodiversity trends</button><button className={tab==='ghost'?'selected':''} onClick={()=>setTab('ghost')}>Ghost population</button><button className={tab==='species'?'selected':''} onClick={()=>setTab('species')}>Species discovery</button><button className={tab==='field'?'selected':''} onClick={()=>setTab('field')}>Field plan</button></div>
      {tab==='trends' || tab==='ghost' ? <><div className="chart-caption"><span>Detection-adjusted screening index</span><small>0–1 scale · exploratory, not calibrated occupancy probability</small></div><div className="chart chart-large">{trends.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={trends} margin={{top:8,right:12,left:-16,bottom:0}}><CartesianGrid stroke="#e8efea" strokeDasharray="4 4" vertical={false}/><XAxis dataKey="wave" tickLine={false} axisLine={false} tick={{fill:'#7c8b81',fontSize:11}}/><YAxis domain={[0,1]} tickLine={false} axisLine={false} tick={{fill:'#7c8b81',fontSize:10}}/><Tooltip contentStyle={{borderRadius:12,border:'1px solid #e2ebe4',fontSize:12}}/><defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#16834a" stopOpacity={0.15}/><stop offset="100%" stopColor="#16834a" stopOpacity={0}/></linearGradient></defs>{species.slice(0,5).map((sp,i)=><Line key={sp.species_id} dataKey={sp.species_id} name={sp.species_id} stroke={palette[i%palette.length]} strokeWidth={2.6} dot={{r:3,strokeWidth:0}} activeDot={{r:5}} connectNulls/> )}</LineChart></ResponsiveContainer>:<EmptyData/>}</div><div className="chart-legend">{species.slice(0,5).map((s,i)=><span key={s.species_id}><i style={{background:palette[i%palette.length]}}/>{s.species_id}</span>)}</div></> : tab==='species' ? <div className="mini-species-list">{topSpecies.map(s=><div className="mini-species" key={s.species_id}><span className="species-symbol"><PawPrint size={17}/></span><div><b>{s.species_id}</b><small>{s.guild} · {s.interpretation}</small></div><strong className={s.corrected_change < -.1?'change-down':'change-up'}>{(s.corrected_change*100).toFixed(1)}%</strong></div>)}{!species.length&&<EmptyData/>}</div> : <div className="mini-field-list">{priority.slice(0,5).map(s=><div className="mini-field" key={s.site_id}><MapPin size={17}/><b>{s.site_id}</b><span>{s.region}</span><span>{s.cost} units</span><strong>{s.priority}</strong></div>)}{!priority.length&&<EmptyData/>}</div>}
      <button className="panel-link" onClick={()=>go(tab==='field'?'Field Optimizer':tab==='species'?'Species Discovery':'Ghost Population')}>Open detailed analysis <ChevronRight size={15}/></button>
    </div>
    <aside className="panel agent-panel"><div className="panel-title-row"><div><span className="eyebrow-small">RESEARCH COPILOT</span><h2><Sparkles size={18}/> EcoGuard AI Agent</h2></div><span className="live-tag"><i/> Ready</span></div><p className="agent-intro">Ask about supplied species trends, observation bias, dataset quality or field verification priorities.</p><div className="agent-prompt"><span className="agent-orb"><Leaf size={19}/></span><div><b>Evidence-led answers</b><small>Responses are grounded in the supplied research datasets, with limitations shown.</small></div></div><div className="quick-questions"><button onClick={()=>{go('AI Agent');ask('Which species show a possible decline?')}}>Which species may be declining?</button><button onClick={()=>{go('AI Agent');ask('Explain observation bias in the supplied data.')}}>Explain observation bias</button><button onClick={()=>{go('AI Agent');ask('Recommend high-priority field sites.')}}>Show priority sites</button></div><button className="agent-open" onClick={()=>go('AI Agent')}>Open AI Agent <ChevronRight size={16}/></button></aside></section>

    <section className="lower-grid"><div className="panel lower-panel"><div className="panel-title-row"><h2>Species trend assessment</h2><button className="subtle-link" onClick={()=>go('Species Discovery')}>View all <ChevronRight size={14}/></button></div>{topSpecies.map(s=><div className="assessment-row" key={s.species_id}><div><b>{s.species_id}</b><small>{s.guild} · {s.interpretation}</small></div><strong className={s.corrected_change < -.1?'change-down':'change-up'}>{(s.corrected_change*100).toFixed(1)}%</strong></div>)}{!species.length&&<EmptyData/>}</div>
      <div className="panel lower-panel"><div className="panel-title-row"><h2>Field verification plan</h2><span className="budget-tag">{ghost?`${ghost.budget_used} / ${ghost.budget_limit} units`:'30-unit budget'}</span></div>{priority.slice(0,5).map(s=><div className="field-row" key={s.site_id}><MapPin size={16}/><b>{s.site_id}</b><span>{s.region}</span><small>{s.cost} units</small><strong className={s.priority==='High'?'priority-high':'priority-medium'}>{s.priority}</strong></div>)}{!priority.length&&<EmptyData/>}</div>
      <div className="panel lower-panel coverage-panel"><div className="panel-title-row"><h2>Dataset quality snapshot</h2><Database size={18}/></div><div className="coverage-number">{coverage===null?'—':`${coverage}%`}<small>known detector-label coverage proxy</small></div><div className="coverage-bar"><span style={{width:`${coverage??0}%`}}/></div><p>{datasets?.missing_detector_labels?.toLocaleString() ?? '—'} missing detector labels · {datasets?.invalid_detector_scores_clipped?.toLocaleString() ?? '—'} out-of-range scores flagged.</p><button className="subtle-link" onClick={()=>go('Reports')}>Review dataset notes <ChevronRight size={14}/></button></div></section>
    <footer className="app-footer">EcoGuard AI · Ooty Hacks 2026 · Evidence-led biodiversity research prototype <span>•</span> Exploratory screening, not validated occupancy inference</footer>
  </div>;
}

function AgentPage({chat,question,setQuestion,ask,busy}) { return <section className="workspace-panel"><PageHeading title="EcoGuard AI Agent" subtitle="Ask questions about the supplied survey, detector and habitat datasets." tag="Dataset-grounded"/><div className="agent-workspace"><div className="agent-welcome"><span className="agent-orb"><Leaf size={24}/></span><div><b>Your biodiversity research copilot</b><p>Try a dataset audit, possible-decline screening, observation-bias explanation or field-site recommendation.</p></div></div><div className="chat-history">{chat.length===0?<div className="empty-chat">Your research conversation will appear here.</div>:chat.map((m,i)=><div className={`message ${m.role}`} key={i}><b>{m.role==='user'?'You':`EcoGuard · ${m.tool||'analysis'}`}</b><p>{m.text}</p>{m.caveat&&<small className="caveat">{m.caveat}</small>}{m.evidence&&<details><summary>View supporting evidence</summary><pre>{JSON.stringify(m.evidence,null,2)}</pre></details>}</div>)}{busy&&<div className="message agent"><b>EcoGuard</b><p>Reviewing the supplied evidence…</p></div>}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();ask();}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about species trends, data quality or field sites…"/><button aria-label="Send" disabled={busy||!question.trim()}><Send size={17}/></button></form><div className="suggestions"><button onClick={()=>ask('Audit the supplied datasets')}>Audit datasets</button><button onClick={()=>ask('Which species show a possible decline?')}>Possible declines</button><button onClick={()=>ask('Explain observation bias')}>Observation bias</button><button onClick={()=>ask('Recommend field sites')}>Field priorities</button></div></div><p className="notice-line"><ShieldCheck size={15}/> The agent uses deterministic, dataset-grounded analysis; it is not a general-purpose generative model.</p></section>; }

function SpeciesPage({overview,ghost}) { return <section className="workspace-panel"><PageHeading title="Species Discovery" subtitle="Explore species represented in the supplied ecological dataset." tag={`${overview?.species_analysed??'—'} species`} />{overview?.dataset?<><div className="metrics-row"><Metric icon={PawPrint} label="Species catalogued" value={overview.species_analysed} /><Metric icon={Database} label="Survey records" value={overview.survey_records?.toLocaleString()} tone="blue"/><Metric icon={MapPin} label="Regions" value={overview.regions} tone="mint"/></div><DataTable headers={['Species ID','Guild','Trend signal','Adjusted change','Uncertainty']} rows={(ghost?.species_summary||[]).map(s=>[s.species_id,s.guild,s.interpretation,`${(s.corrected_change*100).toFixed(1)}%`,`${(s.mean_uncertainty*100).toFixed(1)}%`])}/></>:<EmptyData/>}</section>; }
function GhostPage({ghost,trends}) { return <section className="workspace-panel"><PageHeading title="Ghost Population Screening" subtitle="Detection-adjusted screening index across survey waves; exploratory, not occupancy probability." tag="CAL / BLIND safeguards"/>{ghost?<><div className="method-banner"><Activity size={18}/><div><b>{ghost.method}</b><span>{ghost.warning}</span></div></div><div className="chart chart-ghost"><ResponsiveContainer width="100%" height="100%"><LineChart data={trends}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="wave"/><YAxis domain={[0,1]}/><Tooltip/>{(ghost.species_summary||[]).slice(0,5).map((sp,i)=><Line key={sp.species_id} dataKey={sp.species_id} stroke={palette[i%palette.length]} strokeWidth={2.4} dot={false} connectNulls/>)}</LineChart></ResponsiveContainer></div><DataTable headers={['Species','Guild','Adjusted change','Observed change','Interpretation']} rows={ghost.species_summary.map(s=>[s.species_id,s.guild,`${(s.corrected_change*100).toFixed(1)}%`,`${(s.observed_change*100).toFixed(1)}%`,s.interpretation])}/></>:<EmptyData/>}</section>; }
function FieldPage({ghost}) { return <section className="workspace-panel"><PageHeading title="Field Verification Optimizer" subtitle="Ranked site recommendations under the supplied audit budget." tag="Budget constrained"/>{ghost?<><div className="metrics-row"><Metric icon={Target} label="Selected sites" value={ghost.field_plan.length} tone="orange"/><Metric icon={Database} label="Budget used" value={`${ghost.budget_used} / ${ghost.budget_limit}`} tone="blue"/><Metric icon={MapPin} label="Regions" value={ghost.regions?.length} tone="mint"/></div><DataTable headers={['Site','Region','Priority','Score','Audit cost']} rows={ghost.field_plan.map(s=>[s.site_id,s.region,s.priority,s.priority_score,`${s.cost} units`])}/></>:<EmptyData/>}</section>; }
function ReportsPage({overview,ghost,datasets,downloadReport,downloadCsv}) { return <section className="workspace-panel"><PageHeading title="Research Reports" subtitle="Export current dataset audit and exploratory screening results." tag="Export centre"/><div className="report-grid"><div className="report-card"><span className="report-icon"><FileText size={23}/></span><div><b>Research screening report</b><p>Dataset counts, quality notes, species trends, field plan and scientific limitations.</p><button className="primary-button" disabled={!overview||!ghost} onClick={downloadReport}><Download size={16}/> Download JSON</button></div></div><div className="report-card"><span className="report-icon"><ClipboardCheck size={23}/></span><div><b>Tabular screening results</b><p>Species summaries and field-site recommendations in a portable CSV file.</p><button className="secondary-button" disabled={!overview||!ghost} onClick={downloadCsv}><Download size={16}/> Download CSV</button></div></div></div><div className="quality-notes"><h3>Dataset quality notes</h3>{(datasets?.data_quality_notes||[]).map((n,i)=><p key={i}><CheckCircle2 size={15}/>{n}</p>)}{!datasets&&<EmptyData/>}</div><p className="notice-line"><AlertTriangle size={15}/> Reports contain exploratory research outputs and should not be represented as validated occupancy estimates.</p></section>; }
function DataTable({headers,rows}) { return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>{!rows.length&&<EmptyData/>}</div>; }
function MediaModule({kind,icon:Icon,title,description}) { const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[result,setResult]=useState(null),[error,setError]=useState(''); const accept=kind==='audio'?'.wav,audio/wav':'.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'; async function submit(e){e.preventDefault();if(!file||busy)return;setBusy(true);setError('');setResult(null);try{const body=new FormData();body.append('file',file);const response=await fetch(`${API}/media/${kind}`,{method:'POST',body});const data=await response.json();if(!response.ok)throw new Error(data.detail||`Upload failed (${response.status})`);setResult(data);}catch(err){setError(err.message||'Upload failed. Check the backend connection.');}finally{setBusy(false);}} return <section className="workspace-panel"><PageHeading title={title} subtitle={description} tag="Media intake"/><form className="media-upload" onSubmit={submit}><label className="media-drop"><Icon size={32}/><b>{kind==='audio'?'Choose a WAV field recording':'Choose a camera-trap image'}</b><small>{kind==='audio'?'Uncompressed WAV · up to 25 MB · max 10 minutes':'JPG, PNG or WEBP · up to 25 MB'}</small><input type="file" accept={accept} onChange={e=>{setFile(e.target.files?.[0]||null);setResult(null);setError('');}}/></label><div className="media-submit"><span>{file?file.name:'No file selected'}</span><button className="primary-button" disabled={!file||busy}>{busy?'Validating…':'Upload & validate'}</button></div></form>{error&&<div className="alert"><AlertTriangle size={16}/>{error}</div>}{result&&<div className="media-result"><div className="result-ok"><CheckCircle2 size={17}/> File received and validated</div><div className="result-grid">{Object.entries(result).filter(([k])=>!['analysis','status','species_inference','stored_as','filename'].includes(k)).map(([k,v])=><div key={k}><small>{k.replaceAll('_',' ')}</small><b>{typeof v==='number'?v.toLocaleString():String(v)}</b></div>)}</div><p>{result.analysis}</p><small>Stored as {result.stored_as}. Species inference: not run.</small></div>}<div className="notice-line"><ShieldCheck size={16}/> This module validates and catalogues uploads. It does not identify species because trained acoustic and camera-trap model weights are not included.</div></section>; }
