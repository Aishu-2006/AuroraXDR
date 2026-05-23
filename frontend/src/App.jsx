import { useState } from "react";
import "./App.css";

const icons = {
  activity: "M22 12h-4l-3 8L9 4l-3 8H2",
  alert: "M12 9v4m0 4h.01M10.3 4.2 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z",
  archive: "M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8m18 0H3m18 0-2-5H5L3 8m7 4h4",
  bar: "M4 19V9m6 10V5m6 14v-7m4 7H2",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-4.3 13a2 2 0 0 1-3.4 0",
  bot: "M12 8V4m-7 8a7 7 0 0 1 14 0v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4Zm4 1h.01M15 13h.01M9 18v2m6-2v2",
  check: "m5 13 4 4L19 7",
  cloud: "M17.5 19H7a5 5 0 1 1 1.4-9.8A7 7 0 0 1 21 13a4 4 0 0 1-3.5 6Z",
  download: "M12 3v12m0 0 4-4m-4 4-4-4M4 21h16",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  file: "M7 3h7l5 5v13H7V3Zm7 0v6h5M10 13h6M10 17h6",
  filter: "M3 5h18M6 12h12M10 19h4",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  home: "M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z",
  key: "M21 2 11 12m0 0a5 5 0 1 1-2-2l2 2Zm0 0 3 3 2-2 2 2 3-3-3-3",
  laptop: "M4 5h16v11H4V5Zm-2 15h20",
  play: "m8 5 11 7-11 7V5Z",
  radar: "M19.1 4.9A10 10 0 1 1 4.9 19.1M12 12l7-7m-7 7 3 8M12 12l-8-3",
  report: "M8 3h8l4 4v14H4V3h4Zm8 0v5h5M8 13h8M8 17h5",
  search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.5-2 5 5",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-12v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6",
  shield: "M12 3 20 6v5c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-3Z",
  spark: "M13 2 3 14h8l-1 8 10-12h-8l1-8Z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  user: "M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
};

const alerts = [
  { id: "AX-9042", threat: "Ransomware pre-stage", endpoint: "BLR-FIN-044", severity: "Critical", confidence: 98, action: "Isolate endpoint and preserve memory" },
  { id: "AX-9018", threat: "Cloud key leaked", endpoint: "jenkins-build-01", severity: "High", confidence: 91, action: "Rotate key and quarantine pipeline" },
  { id: "AX-8991", threat: "Honey token touched", endpoint: "backup-admin-token", severity: "High", confidence: 94, action: "Trace source and open deception case" },
  { id: "AX-8874", threat: "OAuth scope drift", endpoint: "hr-identity-app", severity: "Medium", confidence: 76, action: "Reduce scopes and revoke stale grant" },
];

const metrics = [
  ["Autonomous Actions", "218", "+41 today", "spark"],
  ["External Exposures", "17", "4 exploitable", "globe"],
  ["Identity Drift", "23", "6 privileged", "key"],
  ["Evidence Packs", "31", "audit ready", "file"],
];

const attackSurface = [
  { asset: "vpn-gateway-prod", type: "Public VPN", risk: 91, fix: "Geo-fence and rotate device certificates" },
  { asset: "s3-invoice-archive", type: "Cloud storage", risk: 74, fix: "Remove public ACL drift" },
  { asset: "jenkins-build-01", type: "CI runner", risk: 82, fix: "Patch plugin CVE chain" },
  { asset: "hr-identity-app", type: "SaaS OAuth", risk: 67, fix: "Revoke broad OAuth scopes" },
];

const playbooks = [
  { name: "Ransomware Rapid Containment", trigger: "Entropy spike + shadow copy delete", steps: 8, automation: 86 },
  { name: "Cloud Key Leak Response", trigger: "Secret found in CI output", steps: 7, automation: 79 },
  { name: "Impossible Travel Lockdown", trigger: "Admin login from impossible geography", steps: 5, automation: 72 },
  { name: "Data Exfiltration Stop", trigger: "Outbound volume anomaly", steps: 6, automation: 68 },
];

const policies = [
  { control: "Privileged MFA", coverage: 96, drift: "2 exceptions", action: "Auto-remediate" },
  { control: "Managed device login", coverage: 88, drift: "14 stale devices", action: "Quarantine" },
  { control: "Least-privilege tokens", coverage: 76, drift: "6 broad scopes", action: "Reduce scope" },
  { control: "Break-glass sessions", coverage: 91, drift: "1 live session", action: "Require approval" },
];

const decoys = [
  { name: "finance-payroll-share", type: "Honey share", hits: 11, confidence: "High" },
  { name: "backup-admin-token", type: "Honey credential", hits: 3, confidence: "Critical" },
  { name: "legacy-crm-host", type: "Decoy endpoint", hits: 7, confidence: "Medium" },
  { name: "internal-pricing-db", type: "Honey database", hits: 2, confidence: "High" },
];

const mitre = [
  ["Initial Access", "Phishing", 92],
  ["Execution", "PowerShell", 86],
  ["Credential Access", "Token replay", 78],
  ["Lateral Movement", "Remote services", 69],
  ["Exfiltration", "Cloud storage", 58],
  ["Defense Evasion", "Obfuscated scripts", 73],
];

const evidence = [
  { name: "Memory snapshot", status: "Sealed", hash: "b58a10d0f9c7" },
  { name: "DNS sinkhole proof", status: "Ready", hash: "91c73aa45f20" },
  { name: "IAM diff", status: "Draft", hash: "a80db441cc12" },
  { name: "SOC 2 incident note", status: "Ready", hash: "7d2fa91bc001" },
];

const models = [
  { name: "Endpoint Behavior Forest", precision: 94, drift: "Low", trained: "2 days ago" },
  { name: "Login Isolation Model", precision: 88, drift: "Medium", trained: "6 hours ago" },
  { name: "DNS Beacon Detector", precision: 86, drift: "Rising", trained: "9 hours ago" },
];

function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none">
      <path d={icons[name]} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="page-title">
      <div><span>{eyebrow}</span><h1>{title}</h1></div>
      {children}
    </div>
  );
}

function LineChart({ values = [18, 24, 21, 36, 42, 38, 55, 61], color = "#16A6A3", soft = "#D9F7EF" }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${88 - ((value - min) / (max - min || 1)) * 68}`).join(" ");
  return (
    <svg className="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points={`0,100 ${points} 100,100`} fill={soft} opacity="0.6" />
      <polyline points={points} fill="none" stroke={color} strokeWidth="3.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Donut({ value, label, color = "#16A6A3" }) {
  return (
    <div className="donut" style={{ "--value": `${value} ${100 - value}`, "--donut-color": color }}>
      <svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9" /><circle cx="21" cy="21" r="15.9" pathLength="100" /></svg>
      <strong>{value}%</strong><span>{label}</span>
    </div>
  );
}

function Overview() {
  return (
    <>
      <PageTitle eyebrow="AuroraXDR Command Center" title="Autonomous Security Operations">
        <button className="primary-action" type="button"><Icon name="download" />Export Brief</button>
      </PageTitle>
      <section className="metric-grid">
        {metrics.map(([label, value, detail, icon]) => <MetricCard key={label} label={label} value={value} detail={detail} icon={icon} />)}
      </section>
      <section className="overview-grid">
        <article className="panel wide-panel"><div className="panel-header"><div><span>Aurora automation</span><h2>Response Automation Trend</h2></div></div><LineChart /></article>
        <article className="panel"><div className="panel-header"><div><span>New capability</span><h2>What differs from Security Copilot</h2></div></div><div className="difference-list">{["Attack surface prioritization", "SOAR playbook studio", "Zero Trust policy drift", "Deception traps", "Compliance evidence vault", "ML model operations"].map((item) => <span key={item}><Icon name="check" />{item}</span>)}</div></article>
        <article className="panel"><div className="panel-header"><div><span>Live incidents</span><h2>Aurora Alert Queue</h2></div></div><AlertTable /></article>
      </section>
    </>
  );
}

function MetricCard({ icon, label, value, detail }) {
  return (
    <section className="metric-card mint">
      <div className="metric-head"><span><Icon name={icon} /></span><b>{detail}</b></div>
      <strong>{value}</strong><p>{label}</p><LineChart values={[12, 18, 25, 31, 44, 52, 61]} />
    </section>
  );
}

function AlertTable() {
  return (
    <div className="table-shell">
      <table><thead><tr><th>Signal</th><th>Asset</th><th>Severity</th><th>Confidence</th><th>Action</th></tr></thead>
        <tbody>{alerts.map((alert) => (
          <tr key={alert.id}><td><strong>{alert.threat}</strong><small>{alert.id}</small></td><td>{alert.endpoint}</td><td><span className={`severity ${alert.severity.toLowerCase()}`}>{alert.severity}</span></td><td><div className="confidence"><span style={{ width: `${alert.confidence}%` }} /></div><small>{alert.confidence}%</small></td><td>{alert.action}</td></tr>
        ))}</tbody></table>
    </div>
  );
}

function AttackSurface() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="Attack Surface Management" />
      <section className="surface-grid">
        <article className="panel exposure-map"><div className="panel-header"><div><span>Internet exposure</span><h2>Exploitability Map</h2></div></div>{attackSurface.map((item, index) => <div key={item.asset} className={`exposure-node exposure-node-${index + 1}`}><strong>{item.risk}</strong><span>{item.asset}</span></div>)}</article>
        <article className="panel"><div className="panel-header"><div><span>Remediation</span><h2>Risk-Based Fix Queue</h2></div></div><div className="surface-list">{attackSurface.map((item) => <div key={item.asset}><b>{item.asset}</b><span>{item.type}</span><p>{item.fix}</p></div>)}</div></article>
      </section>
    </>
  );
}

function Playbooks() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="SOAR Playbook Studio" />
      <section className="playbook-grid">{playbooks.map((playbook) => <article key={playbook.name} className="playbook-card"><span>{playbook.automation}% automated</span><h2>{playbook.name}</h2><p>{playbook.trigger}</p><div className="confidence"><span style={{ width: `${playbook.automation}%` }} /></div><small>{playbook.steps} response steps</small><button type="button"><Icon name="play" />Simulate</button></article>)}</section>
    </>
  );
}

function TrustCenter() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="Zero Trust Policy Drift" />
      <section className="trust-grid">{policies.map((policy) => <article key={policy.control} className="trust-card"><Donut value={policy.coverage} label="Coverage" /><div><h2>{policy.control}</h2><p>{policy.drift}</p><span>{policy.action}</span></div></article>)}</section>
    </>
  );
}

function Deception() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="Deception & Honeypot Defense" />
      <section className="deception-grid">{decoys.map((decoy) => <article key={decoy.name} className="deception-card"><Icon name="target" /><div><h2>{decoy.name}</h2><p>{decoy.type}</p></div><strong>{decoy.hits}</strong><span>{decoy.confidence} confidence</span></article>)}</section>
    </>
  );
}

function Intel() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="MITRE ATT&CK + Threat Intel" />
      <section className="intel-grid"><article className="panel wide-panel"><div className="panel-header"><div><span>Technique heat</span><h2>Adversary Behavior Heatmap</h2></div></div><div className="mitre-grid">{mitre.map(([tactic, technique, heat]) => <div key={technique} style={{ "--score": heat / 10 }}><strong>{tactic}</strong><span>{technique}</span><b>{heat}</b></div>)}</div></article></section>
    </>
  );
}

function Evidence() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="Evidence Vault & Audit Packs" />
      <section className="report-list">{evidence.map((item) => <article key={item.hash}><Icon name="file" /><div><h2>{item.name}</h2><p>{item.hash}</p></div><span className="status">{item.status}</span></article>)}</section>
    </>
  );
}

function ModelOps() {
  return (
    <>
      <PageTitle eyebrow="New AuroraXDR Feature" title="ML Model Operations" />
      <section className="model-grid">{models.map((model) => <article key={model.name} className="model-card"><div><Icon name="bot" /><span>{model.drift} drift</span></div><h2>{model.name}</h2><LineChart values={[42, 58, 65, model.precision - 8, model.precision - 2, model.precision]} /><p>{model.precision}% precision - trained {model.trained}</p></article>)}</section>
    </>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const navItems = [
    ["overview", "Pulse", "home"],
    ["surface", "Attack Surface", "globe"],
    ["playbooks", "SOAR Studio", "play"],
    ["trust", "Zero Trust", "key"],
    ["deception", "Deception", "target"],
    ["intel", "MITRE Intel", "radar"],
    ["evidence", "Evidence Vault", "file"],
    ["modelops", "Model Ops", "bot"],
  ];
  const activeLabel = navItems.find(([id]) => id === activePage)?.[1] ?? "Pulse";

  return (
    <div className="app-shell aurora-restored">
      <header className="sidebar">
        <div className="brand"><span><Icon name="shield" /></span><div><strong>AuroraXDR</strong><small>Autonomous detection mesh</small></div></div>
        <nav aria-label="Primary navigation">{navItems.map(([id, label, icon]) => <button key={id} type="button" className={activePage === id ? "active" : ""} onClick={() => setActivePage(id)}><Icon name={icon} /><span>{label}</span></button>)}</nav>
        <div className="sidebar-foot"><Icon name="cloud" /><div><strong>Mesh Online</strong><small>New feature build</small></div></div>
      </header>
      <main>
        <header className="topbar"><label className="global-search"><Icon name="search" /><input placeholder="Search exposures, playbooks, policies, evidence..." /></label><div className="topbar-actions"><span className="live-pill"><i />Aurora mode</span><button type="button"><Icon name="bell" /></button><button type="button" className="avatar">AX</button></div></header>
        <section className="aurora-command">
          <div className="aurora-copy"><span>Different from Security Copilot</span><h1>{activeLabel} for autonomous defense</h1><p>AuroraXDR keeps the clean UI but adds different portfolio-grade capabilities: exposure management, SOAR automation, zero-trust drift, deception traps, compliance evidence, MITRE intel, and ML operations.</p></div>
          <div className="mesh-panel"><div className="mesh-core"><Icon name="radar" size={34} /></div>{["ASM", "SOAR", "ZT", "DEC", "GRC", "MLOps"].map((node, index) => <span key={node} className={`mesh-node mesh-node-${index + 1}`}>{node}</span>)}</div>
          <div className="command-stats"><div><span>New modules</span><strong>7</strong></div><div><span>Auto actions</span><strong>218</strong></div><div><span>Evidence packs</span><strong>31</strong></div></div>
        </section>
        {activePage === "overview" && <Overview />}
        {activePage === "surface" && <AttackSurface />}
        {activePage === "playbooks" && <Playbooks />}
        {activePage === "trust" && <TrustCenter />}
        {activePage === "deception" && <Deception />}
        {activePage === "intel" && <Intel />}
        {activePage === "evidence" && <Evidence />}
        {activePage === "modelops" && <ModelOps />}
      </main>
    </div>
  );
}
