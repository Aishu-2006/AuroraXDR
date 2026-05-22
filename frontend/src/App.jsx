import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const icons = {
  activity: "M22 12h-4l-3 8L9 4l-3 8H2",
  alert: "M12 9v4m0 4h.01M10.3 4.2 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z",
  archive: "M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8m18 0H3m18 0-2-5H5L3 8m7 4h4",
  bar: "M4 19V9m6 10V5m6 14v-7m4 7H2",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-4.3 13a2 2 0 0 1-3.4 0",
  block: "M18.4 5.6 5.6 18.4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  bot: "M12 8V4m-7 8a7 7 0 0 1 14 0v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4Zm4 1h.01M15 13h.01M9 18v2m6-2v2",
  check: "m5 13 4 4L19 7",
  chevron: "m9 18 6-6-6-6",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  cloud: "M17.5 19H7a5 5 0 1 1 1.4-9.8A7 7 0 0 1 21 13a4 4 0 0 1-3.5 6Z",
  download: "M12 3v12m0 0 4-4m-4 4-4-4M4 21h16",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  filter: "M3 5h18M6 12h12M10 19h4",
  flame: "M12 22c4 0 7-2.7 7-6.7 0-2.6-1.4-4.8-3.5-6.5.1 2-1 3.1-2.3 3.7.6-3.3-.8-6.4-4.2-8.5.4 3.5-2 5.4-3.5 7.4A6.2 6.2 0 0 0 12 22Z",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z",
  home: "M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z",
  key: "M21 2 11 12m0 0a5 5 0 1 1-2-2l2 2Zm0 0 3 3 2-2 2 2 3-3-3-3",
  laptop: "M4 5h16v11H4V5Zm-2 15h20",
  lock: "M7 11h10v10H7V11Zm2 0V8a3 3 0 0 1 6 0v3",
  network: "M12 5v6m0 0-5 4m5-4 5 4M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  pause: "M8 5v14m8-14v14",
  play: "m8 5 11 7-11 7V5Z",
  radar: "M19.1 4.9A10 10 0 1 1 4.9 19.1M12 12l7-7m-7 7 3 8M12 12l-8-3",
  report: "M8 3h8l4 4v14H4V3h4Zm8 0v5h5M8 13h8M8 17h5",
  search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.5-2 5 5",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-12v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6",
  shield: "M12 3 20 6v5c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-3Z",
  spark: "M13 2 3 14h8l-1 8 10-12h-8l1-8Z",
  user: "M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  x: "M18 6 6 18M6 6l12 12",
};

const categories = ["Normal Activity", "Malware", "Brute Force Attack", "Suspicious Login", "Unauthorized Access", "Phishing Activity"];
const sourcePool = ["Endpoint EDR", "Identity", "Firewall", "Email Gateway", "CloudTrail", "DNS", "Process Monitor", "Network Sensor"];
const actions = ["Isolate endpoint", "Block source IP", "Reset credentials", "Quarantine artifact", "Escalate incident", "Collect memory image"];

const baseAlerts = [
  { id: "ALT-9042", threat: "Ransomware Activity", type: "Malware", severity: "Critical", endpoint: "BLR-FIN-044", user: "anika.rao", ip: "43.252.176.8", source: "Endpoint EDR", score: 96, confidence: 98, status: "Contained", time: "09:41:06", action: "Endpoint isolated and file hash blocked" },
  { id: "ALT-9038", threat: "Credential Abuse", type: "Brute Force Attack", severity: "High", endpoint: "DEL-ID-018", user: "raj.kumar", ip: "112.133.201.5", source: "Identity", score: 84, confidence: 91, status: "Investigating", time: "09:38:22", action: "MFA challenge enforced and sessions revoked" },
  { id: "ALT-9031", threat: "Suspicious Login Attempt", type: "Suspicious Login", severity: "Medium", endpoint: "MUM-SALES-021", user: "priya.sen", ip: "103.1.1.45", source: "CloudTrail", score: 63, confidence: 78, status: "Open", time: "09:31:10", action: "Review impossible-travel evidence" },
  { id: "ALT-9029", threat: "Unauthorized Admin Access", type: "Unauthorized Access", severity: "High", endpoint: "HYD-OPS-009", user: "svc-backup", ip: "20.42.161.124", source: "Firewall", score: 82, confidence: 88, status: "Blocked", time: "09:26:49", action: "Privileged account locked pending review" },
  { id: "ALT-9021", threat: "Phishing Link Opened", type: "Phishing Activity", severity: "Medium", endpoint: "PNQ-HR-033", user: "meera.nair", ip: "18.139.22.45", source: "Email Gateway", score: 58, confidence: 81, status: "Open", time: "09:17:05", action: "Quarantine message and scan browser cache" },
  { id: "ALT-9014", threat: "Living-off-the-land Script", type: "Malware", severity: "High", endpoint: "BLR-ENG-117", user: "dev.ops", ip: "52.193.18.2", source: "Process Monitor", score: 79, confidence: 85, status: "Investigating", time: "09:09:52", action: "Suspend PowerShell child process" },
];

const endpoints = [
  { name: "BLR-FIN-044", os: "Windows 11", owner: "Finance", health: 92, status: "Isolated", agent: "Online", risk: "Critical", lastSeen: "24s ago" },
  { name: "DEL-ID-018", os: "Windows Server", owner: "Identity", health: 78, status: "Degraded", agent: "Online", risk: "High", lastSeen: "48s ago" },
  { name: "MUM-SALES-021", os: "macOS", owner: "Sales", health: 88, status: "Healthy", agent: "Online", risk: "Medium", lastSeen: "1m ago" },
  { name: "HYD-OPS-009", os: "Ubuntu", owner: "Operations", health: 84, status: "Healthy", agent: "Online", risk: "High", lastSeen: "2m ago" },
  { name: "PNQ-HR-033", os: "Windows 10", owner: "HR", health: 73, status: "At Risk", agent: "Delayed", risk: "Medium", lastSeen: "5m ago" },
  { name: "BLR-ENG-117", os: "Ubuntu", owner: "Engineering", health: 81, status: "Degraded", agent: "Online", risk: "High", lastSeen: "6m ago" },
];

const iocs = [
  { value: "43.252.176.8", type: "IP", sightings: 28, verdict: "Blocked" },
  { value: "invoice-viewer.exe", type: "File", sightings: 12, verdict: "Quarantined" },
  { value: "login-m365-secure.co", type: "Domain", sightings: 18, verdict: "Sinkholed" },
  { value: "b58a10d0f9c7", type: "Hash", sightings: 7, verdict: "Malicious" },
];

const timeline = [
  ["09:02", "Phishing email delivered", "Email Gateway"],
  ["09:06", "User opened link", "Browser telemetry"],
  ["09:11", "Credential replay attempted", "Identity"],
  ["09:26", "Admin access denied", "Firewall"],
  ["09:41", "Endpoint isolated", "Response Engine"],
];

const trend = [18, 24, 21, 36, 42, 38, 55, 61, 58, 74, 68, 82];
const riskTrend = [61, 59, 63, 67, 66, 72, 74, 76, 78, 75, 73, 71];
const weekly = [42, 56, 38, 74, 62, 88, 67];

function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none">
      <path d={icons[name]} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function severityClass(value) {
  return value.toLowerCase().replaceAll(" ", "-");
}

function LineChart({ values, color = "#E9699E", soft = "#FADADD" }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 88 - ((value - min) / (max - min || 1)) * 68;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg className="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`fill-${color.replace("#", "")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={soft} stopOpacity="0.72" />
          <stop offset="100%" stopColor={soft} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,100 ${points} 100,100`} fill={`url(#fill-${color.replace("#", "")})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Donut({ value, label, color = "#E9699E" }) {
  const dash = `${value} ${100 - value}`;
  return (
    <div className="donut" style={{ "--value": dash, "--donut-color": color }}>
      <svg viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.9" />
        <circle cx="21" cy="21" r="15.9" pathLength="100" />
      </svg>
      <strong>{value}%</strong>
      <span>{label}</span>
    </div>
  );
}

function BarChart({ values, labels }) {
  const max = Math.max(...values);
  return (
    <div className="bar-chart">
      {values.map((value, index) => (
        <div key={`${labels[index]}-${value}`} className="bar-item">
          <span style={{ height: `${(value / max) * 100}%` }} />
          <small>{labels[index]}</small>
        </div>
      ))}
    </div>
  );
}

function PieChart({ segments }) {
  const gradient = segments
    .reduce((parts, segment) => {
      const start = parts.total;
      const total = start + segment.value;
      return {
        total,
        stops: [...parts.stops, `${segment.color} ${start}% ${total}%`],
      };
    }, { total: 0, stops: [] })
    .stops
    .join(", ");
  return (
    <div className="pie-wrap">
      <div className="pie" style={{ background: `conic-gradient(${gradient})` }} />
      <div className="pie-legend">
        {segments.map((segment) => (
          <span key={segment.name}><i style={{ background: segment.color }} />{segment.name}</span>
        ))}
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, detail, tone = "rose", trendValues = trend }) {
  return (
    <section className={`metric-card ${tone}`}>
      <div className="metric-head">
        <span><Icon name={icon} /></span>
        <b>{detail}</b>
      </div>
      <strong>{value}</strong>
      <p>{label}</p>
      <LineChart values={trendValues} color={tone === "mint" ? "#44BFA3" : tone === "amber" ? "#E8A344" : "#E9699E"} />
    </section>
  );
}

function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="page-title">
      <div>
        <span>{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  );
}

function AlertTable({ alerts, compact = false }) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Alert</th>
            <th>Endpoint</th>
            <th>Severity</th>
            <th>ML Confidence</th>
            <th>Status</th>
            {!compact && <th>Recommended Action</th>}
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id}>
              <td>
                <strong>{alert.threat}</strong>
                <small>{alert.id} - {alert.source} - {alert.time}</small>
              </td>
              <td>
                <strong>{alert.endpoint}</strong>
                <small>{alert.user} - {alert.ip}</small>
              </td>
              <td><span className={`severity ${severityClass(alert.severity)}`}>{alert.severity}</span></td>
              <td>
                <div className="confidence"><span style={{ width: `${alert.confidence}%` }} /></div>
                <small>{alert.confidence}% Random Forest / Isolation Forest</small>
              </td>
              <td><span className="status">{alert.status}</span></td>
              {!compact && <td>{alert.action}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Overview({ alerts, stats, onExport }) {
  const recent = alerts.slice(0, 5);
  return (
    <>
      <PageTitle eyebrow="AuroraXDR Command Center" title="Executive Security Overview">
        <button className="primary-action" type="button" onClick={onExport}><Icon name="download" />Export CSV</button>
      </PageTitle>
      <section className="metric-grid">
        <MetricCard icon="alert" label="Total Threats" value={stats.totalThreats} detail="+18 today" />
        <MetricCard icon="laptop" label="Active Endpoints" value={stats.activeEndpoints} detail="98.4% online" tone="mint" trendValues={weekly} />
        <MetricCard icon="flame" label="Critical Alerts" value={stats.criticalAlerts} detail="P1 queue" tone="amber" trendValues={[12, 9, 11, 14, 16, 15, 13]} />
        <MetricCard icon="shield" label="Threats Blocked" value={stats.blockedThreats} detail="auto response" trendValues={[34, 41, 48, 52, 61, 66, 72]} />
        <MetricCard icon="spark" label="Risk Score" value={`${stats.riskScore}/100`} detail="-4.2%" tone="amber" trendValues={riskTrend} />
        <MetricCard icon="heart" label="Endpoint Health" value={`${stats.endpointHealth}%`} detail="stable" tone="mint" trendValues={[78, 82, 81, 85, 86, 88, 87]} />
        <MetricCard icon="radar" label="Security Posture" value={`${stats.posture}%`} detail="managed" />
        <MetricCard icon="bot" label="AI Recommendations" value="14" detail="7 automated" tone="mint" />
      </section>
      <section className="overview-grid">
        <article className="panel wide-panel">
          <div className="panel-header">
            <div><span>Real-time trend</span><h2>Threat Trend Line Chart</h2></div>
            <button type="button"><Icon name="filter" /> Last 12h</button>
          </div>
          <LineChart values={trend} />
        </article>
        <article className="panel">
          <div className="panel-header">
            <div><span>Categories</span><h2>Threat Category Pie Chart</h2></div>
          </div>
          <PieChart segments={[
            { name: "Malware", value: 32, color: "#E9699E" },
            { name: "Identity", value: 24, color: "#A98FEA" },
            { name: "Network", value: 18, color: "#44BFA3" },
            { name: "Phishing", value: 16, color: "#E8A344" },
            { name: "Normal", value: 10, color: "#B8C2CC" },
          ]} />
        </article>
        <article className="panel">
          <div className="panel-header">
            <div><span>Distribution</span><h2>Severity Distribution</h2></div>
          </div>
          <BarChart values={[12, 24, 39, 18]} labels={["Critical", "High", "Medium", "Low"]} />
        </article>
        <article className="panel">
          <div className="panel-header">
            <div><span>Health</span><h2>Endpoint Health Doughnut</h2></div>
          </div>
          <div className="donut-row">
            <Donut value={87} label="Healthy" color="#44BFA3" />
            <Donut value={13} label="At risk" color="#E9699E" />
          </div>
        </article>
      </section>
      <section className="panel">
        <div className="panel-header">
          <div><span>Recent activity</span><h2>Live Threat Feed</h2></div>
          <span className="live-pill">Live SocketIO Simulation</span>
        </div>
        <AlertTable alerts={recent} />
      </section>
    </>
  );
}

function ThreatMonitoring({ alerts, livePaused, setLivePaused }) {
  return (
    <>
      <PageTitle eyebrow="Live Detection" title="Real-Time Threat Monitoring">
        <button className="primary-action" type="button" onClick={() => setLivePaused((value) => !value)}>
          <Icon name={livePaused ? "play" : "pause"} />{livePaused ? "Resume stream" : "Pause stream"}
        </button>
      </PageTitle>
      <section className="monitor-grid">
        <article className="panel timeline-panel">
          <div className="panel-header"><div><span>Attack chain</span><h2>Attack Timeline Visualization</h2></div></div>
          <div className="timeline">
            {timeline.map(([time, event, source]) => (
              <div key={time}>
                <b>{time}</b>
                <span />
                <p><strong>{event}</strong><small>{source}</small></p>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><div><span>Source analysis</span><h2>Threat Source Analysis</h2></div></div>
          <div className="source-bars">
            {sourcePool.slice(0, 6).map((source, index) => (
              <div key={source}><span>{source}</span><b style={{ width: `${88 - index * 9}%` }} /></div>
            ))}
          </div>
        </article>
      </section>
      <section className="panel">
        <div className="panel-header"><div><span>ML classification</span><h2>Threat Classification Engine</h2></div></div>
        <AlertTable alerts={alerts} />
      </section>
    </>
  );
}

function Endpoints() {
  return (
    <>
      <PageTitle eyebrow="Asset Protection" title="Endpoint Inventory Management" />
      <section className="endpoint-grid">
        {endpoints.map((endpoint) => (
          <article key={endpoint.name} className="endpoint-card">
            <div>
              <span className={`device-status ${severityClass(endpoint.risk)}`}><Icon name="laptop" /></span>
              <button type="button" title="Isolate endpoint"><Icon name="lock" /></button>
            </div>
            <h2>{endpoint.name}</h2>
            <p>{endpoint.owner} - {endpoint.os}</p>
            <div className="health-meter"><span style={{ width: `${endpoint.health}%` }} /></div>
            <dl>
              <div><dt>Status</dt><dd>{endpoint.status}</dd></div>
              <div><dt>Agent</dt><dd>{endpoint.agent}</dd></div>
              <div><dt>Last seen</dt><dd>{endpoint.lastSeen}</dd></div>
              <div><dt>Risk</dt><dd>{endpoint.risk}</dd></div>
            </dl>
          </article>
        ))}
      </section>
    </>
  );
}

function Hunting({ alerts, query, setQuery }) {
  const filtered = alerts.filter((alert) => JSON.stringify(alert).toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageTitle eyebrow="Investigation" title="Threat Hunting Workspace">
        <label className="global-search hunt-search"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search logs, IOCs, users, endpoints..." /></label>
      </PageTitle>
      <section className="hunt-layout">
        <article className="panel query-panel">
          <div className="panel-header"><div><span>Query builder</span><h2>Search and Filter Across Events</h2></div></div>
          <div className="query-box">
            <code>event.category in ({categories.slice(1).join(", ")}) and confidence &gt; 70</code>
            <button type="button"><Icon name="play" />Run Hunt</button>
          </div>
          <div className="chips">{["failed_logins > 5", "rare_process", "new_admin", "blocked_ip", "malware_hash"].map((chip) => <span key={chip}>{chip}</span>)}</div>
        </article>
        <article className="panel ioc-panel">
          <div className="panel-header"><div><span>IOC tracking</span><h2>Indicators of Compromise</h2></div></div>
          {iocs.map((ioc) => (
            <div key={ioc.value} className="ioc-row">
              <Icon name={ioc.type === "IP" ? "globe" : "archive"} />
              <div><strong>{ioc.value}</strong><small>{ioc.type} - {ioc.sightings} sightings</small></div>
              <span>{ioc.verdict}</span>
            </div>
          ))}
        </article>
      </section>
      <section className="panel">
        <div className="panel-header"><div><span>Explorer</span><h2>Security Event Explorer</h2></div></div>
        <AlertTable alerts={filtered.length ? filtered : alerts} />
      </section>
    </>
  );
}

function Alerts({ alerts }) {
  return (
    <>
      <PageTitle eyebrow="Triage" title="Alert Management Center" />
      <section className="response-grid">
        {alerts.slice(0, 4).map((alert) => (
          <article key={alert.id} className="response-card">
            <span className={`severity ${severityClass(alert.severity)}`}>{alert.severity}</span>
            <h2>{alert.threat}</h2>
            <p>{alert.endpoint} - {alert.user}</p>
            <div className="response-actions">
              {actions.slice(0, 3).map((action) => <button key={action} type="button"><Icon name="check" />{action}</button>)}
            </div>
          </article>
        ))}
      </section>
      <section className="panel">
        <div className="panel-header"><div><span>Automation</span><h2>Automated Response Simulator</h2></div></div>
        <div className="automation-flow">
          {["Generate alert", "Mark endpoint compromised", "Simulate endpoint isolation", "Simulate IP blocking", "Record incident", "Recommend mitigation"].map((step) => (
            <div key={step}><Icon name="check" /><span>{step}</span></div>
          ))}
        </div>
      </section>
    </>
  );
}

function Analytics() {
  return (
    <>
      <PageTitle eyebrow="Security Analytics" title="Historical Threat Reports" />
      <section className="analytics-grid">
        <article className="panel wide-panel">
          <div className="panel-header"><div><span>Weekly</span><h2>Weekly Threat Statistics</h2></div></div>
          <BarChart values={weekly} labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} />
        </article>
        <article className="panel">
          <div className="panel-header"><div><span>Risk</span><h2>Risk Score Trend Graph</h2></div></div>
          <LineChart values={riskTrend} color="#A98FEA" soft="#E8DDFB" />
        </article>
        <article className="panel">
          <div className="panel-header"><div><span>Malware</span><h2>Malware Detection Dashboard</h2></div></div>
          <Donut value={94} label="Blocked before execution" color="#E9699E" />
        </article>
      </section>
    </>
  );
}

function Investigations({ alerts }) {
  return (
    <>
      <PageTitle eyebrow="Case Workbench" title="Threat Investigation Panel" />
      <section className="investigation-layout">
        <article className="panel case-panel">
          <div className="panel-header"><div><span>Incident</span><h2>INC-2026-0518 Ransomware Prevention</h2></div><span className="severity critical">Critical</span></div>
          <p>AI analysis correlates endpoint encryption attempts, suspicious PowerShell execution, and outbound C2 lookup from BLR-FIN-044. Automated containment completed in 38 seconds.</p>
          <div className="recommendations">
            {["Preserve disk and memory evidence", "Rotate credentials for affected user", "Search for matching hash across all endpoints", "Review email delivery blast radius"].map((item) => <div key={item}><Icon name="bot" />{item}</div>)}
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><div><span>Repeated patterns</span><h2>User Activity Monitoring</h2></div></div>
          {alerts.map((alert) => (
            <div className="activity-row" key={alert.id}>
              <Icon name="user" />
              <div><strong>{alert.user}</strong><small>{alert.threat} on {alert.endpoint}</small></div>
              <span>{alert.time}</span>
            </div>
          ))}
        </article>
      </section>
    </>
  );
}

function Reports({ onExport }) {
  return (
    <>
      <PageTitle eyebrow="Governance" title="Security Audit Logs & Reports">
        <button className="primary-action" type="button" onClick={onExport}><Icon name="download" />Export PDF/CSV</button>
      </PageTitle>
      <section className="report-list">
        {["Executive risk summary", "Blocked threat registry", "Suspicious login report", "Failed login monitoring", "Network activity analysis", "Endpoint isolation history"].map((report, index) => (
          <article key={report}>
            <Icon name={index % 2 ? "report" : "archive"} />
            <div><h2>{report}</h2><p>Generated from endpoint telemetry, ML detections, response simulations, and audit trails.</p></div>
            <button type="button"><Icon name="download" /></button>
          </article>
        ))}
      </section>
    </>
  );
}

function Settings() {
  return (
    <>
      <PageTitle eyebrow="Platform" title="Settings" />
      <section className="settings-grid">
        {["SocketIO live alerts", "Isolation simulation", "IP blocking simulator", "Random Forest model", "Isolation Forest anomaly model", "SQLite development storage"].map((setting) => (
          <label key={setting} className="setting-row">
            <span>{setting}</span>
            <input type="checkbox" defaultChecked />
          </label>
        ))}
      </section>
    </>
  );
}

function enrichAlert(alert, index) {
  const fallback = baseAlerts[index % baseAlerts.length];
  const severity = alert.severity ?? fallback.severity;
  return {
    ...fallback,
    ...alert,
    id: alert.id ?? `ALT-${9042 - index}`,
    type: alert.type ?? categories[(index + 1) % categories.length],
    endpoint: alert.endpoint ?? fallback.endpoint,
    user: alert.user ?? fallback.user,
    ip: alert.ip ?? fallback.ip,
    source: alert.source ?? fallback.source,
    score: alert.score ?? fallback.score,
    confidence: alert.confidence ?? fallback.confidence,
    status: alert.status ?? fallback.status,
    time: alert.time ?? new Date().toLocaleTimeString("en-IN", { hour12: false }),
    action: alert.action ?? fallback.action,
    severity,
  };
}

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [alerts, setAlerts] = useState(baseAlerts);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("Live monitoring connected");
  const [livePaused, setLivePaused] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/alerts");
        setAlerts(response.data.map((alert, index) => enrichAlert(alert, index)));
      } catch {
        setToast("Simulation mode active");
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (livePaused) return undefined;
    const timer = window.setInterval(() => {
      const sample = baseAlerts[Math.floor(Math.random() * baseAlerts.length)];
      const newAlert = enrichAlert({
        ...sample,
        id: `ALT-${Math.floor(8000 + Math.random() * 999)}`,
        score: Math.floor(52 + Math.random() * 45),
        confidence: Math.floor(71 + Math.random() * 27),
        time: new Date().toLocaleTimeString("en-IN", { hour12: false }),
        status: Math.random() > 0.5 ? "Open" : "Investigating",
      }, 0);
      setAlerts((current) => [newAlert, ...current].slice(0, 12));
      setToast(`${newAlert.severity} ${newAlert.threat} on ${newAlert.endpoint}`);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [livePaused]);

  const stats = useMemo(() => {
    const criticalAlerts = alerts.filter((alert) => alert.severity === "Critical").length;
    return {
      totalThreats: alerts.length + 128,
      activeEndpoints: endpoints.length * 214,
      criticalAlerts,
      blockedThreats: 436,
      riskScore: Math.max(28, 74 - criticalAlerts * 2),
      endpointHealth: Math.round(endpoints.reduce((sum, endpoint) => sum + endpoint.health, 0) / endpoints.length),
      posture: 91,
    };
  }, [alerts]);

  const exportReport = () => {
    const rows = [["id", "threat", "severity", "endpoint", "user", "score", "confidence", "status"], ...alerts.map((alert) => [alert.id, alert.threat, alert.severity, alert.endpoint, alert.user, alert.score, alert.confidence, alert.status])];
    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "auroraxdr-threat-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    setToast("Report export prepared");
  };

  const navItems = [
    ["overview", "Overview", "home"],
    ["monitoring", "Threat Monitoring", "activity"],
    ["endpoints", "Endpoints", "laptop"],
    ["hunting", "Threat Hunting", "search"],
    ["alerts", "Alerts", "bell"],
    ["analytics", "Analytics", "bar"],
    ["investigations", "Investigations", "eye"],
    ["reports", "Reports", "report"],
    ["settings", "Settings", "settings"],
  ];

  const filteredAlerts = query ? alerts.filter((alert) => JSON.stringify(alert).toLowerCase().includes(query.toLowerCase())) : alerts;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span><Icon name="shield" /></span>
          <div><strong>AuroraXDR</strong><small>AI Endpoint Response</small></div>
        </div>
        <nav aria-label="Primary navigation">
          {navItems.map(([id, label, icon]) => (
            <button key={id} type="button" className={activePage === id ? "active" : ""} onClick={() => setActivePage(id)}>
              <Icon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <Icon name="cloud" />
          <div><strong>SocketIO Ready</strong><small>Flask API upgrade path</small></div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <label className="global-search"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search alerts, endpoints, users, IOCs..." /></label>
          <div className="topbar-actions">
            <span className="live-pill"><i />Real-time</span>
            <button type="button" title="Notifications"><Icon name="bell" /></button>
            <button type="button" title="Analyst profile" className="avatar">SA</button>
          </div>
        </header>
        {toast && <div className="toast" role="status"><Icon name="spark" />{toast}<button type="button" onClick={() => setToast("")}><Icon name="x" /></button></div>}
        {activePage === "overview" && <Overview alerts={filteredAlerts} stats={stats} onExport={exportReport} />}
        {activePage === "monitoring" && <ThreatMonitoring alerts={filteredAlerts} livePaused={livePaused} setLivePaused={setLivePaused} />}
        {activePage === "endpoints" && <Endpoints />}
        {activePage === "hunting" && <Hunting alerts={alerts} query={query} setQuery={setQuery} />}
        {activePage === "alerts" && <Alerts alerts={filteredAlerts} />}
        {activePage === "analytics" && <Analytics />}
        {activePage === "investigations" && <Investigations alerts={filteredAlerts} />}
        {activePage === "reports" && <Reports alerts={filteredAlerts} onExport={exportReport} />}
        {activePage === "settings" && <Settings />}
      </main>
    </div>
  );
}
