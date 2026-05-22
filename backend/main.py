from datetime import datetime, timezone
import random
import sqlite3
from pathlib import Path

try:
    import numpy as np
    from sklearn.ensemble import IsolationForest, RandomForestClassifier
except ImportError:  # The demo still runs without ML packages installed.
    np = None
    IsolationForest = None
    RandomForestClassifier = None

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO

from breach_agent import analyze_breach
from priority_agent import assign_priority
from triage_agent import classify_alert
from vulnerability_agent import scan_vulnerabilities

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "xdr_platform.sqlite3"

THREAT_TYPES = [
    "Normal Activity",
    "Malware",
    "Brute Force Attack",
    "Suspicious Login",
    "Unauthorized Access",
    "Phishing Activity",
]

ENDPOINTS = [
    ("BLR-FIN-044", "anika.rao", "Finance", "Windows 11"),
    ("DEL-ID-018", "raj.kumar", "Identity", "Windows Server"),
    ("MUM-SALES-021", "priya.sen", "Sales", "macOS"),
    ("HYD-OPS-009", "svc-backup", "Operations", "Ubuntu"),
    ("PNQ-HR-033", "meera.nair", "HR", "Windows 10"),
    ("BLR-ENG-117", "dev.ops", "Engineering", "Ubuntu"),
]

SOURCES = ["Endpoint EDR", "Identity", "Firewall", "Email Gateway", "CloudTrail", "DNS", "Process Monitor"]


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = "xdr-demo-secret"
    CORS(app, resources={r"/*": {"origins": "*"}})
    socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")
    model = ThreatDetectionModel()
    initialize_database()

    @app.get("/")
    def home():
        return jsonify({
            "message": "AuroraXDR backend running",
            "stack": ["Flask", "Flask SocketIO", "SQLite", "Random Forest", "Isolation Forest"],
        })

    @app.get("/alerts")
    def get_alerts():
        alerts = [generate_alert(model) for _ in range(8)]
        persist_events(alerts)
        return jsonify(alerts)

    @app.get("/endpoints")
    def get_endpoints():
        return jsonify(generate_endpoints())

    @app.get("/events")
    def get_events():
        query = request.args.get("q", "").strip().lower()
        rows = fetch_events(query)
        return jsonify(rows)

    @app.get("/threat-hunt")
    def threat_hunt():
        query = request.args.get("q", "confidence > 70")
        events = fetch_events("")
        matches = [
            event for event in events
            if query.lower() in str(event).lower() or event.get("confidence", 0) >= 70
        ]
        return jsonify({
            "query": query,
            "matches": matches[:25],
            "anomalies": len([event for event in matches if event.get("score", 0) >= 75]),
        })

    @app.get("/analytics")
    def analytics():
        return jsonify({
            "threat_trend": [18, 24, 21, 36, 42, 38, 55, 61, 58, 74, 68, 82],
            "risk_score_trend": [61, 59, 63, 67, 66, 72, 74, 76, 78, 75, 73, 71],
            "weekly_threats": [42, 56, 38, 74, 62, 88, 67],
            "source_analysis": {source: random.randint(12, 84) for source in SOURCES},
        })

    @app.get("/vulnerabilities")
    def vulnerabilities():
        return jsonify(scan_vulnerabilities())

    @app.get("/breach-analysis")
    def breach_analysis():
        return jsonify(analyze_breach())

    @app.post("/response/simulate")
    def simulate_response():
        payload = request.get_json(silent=True) or {}
        response = {
            "alert_id": payload.get("alert_id", "manual-simulation"),
            "actions": [
                "Generated alert",
                "Marked endpoint compromised",
                "Simulated endpoint isolation",
                "Simulated IP blocking",
                "Recorded incident",
                "Generated mitigation recommendation",
            ],
            "status": "completed",
            "completed_at": datetime.now(timezone.utc).isoformat(),
        }
        socketio.emit("response_action", response)
        return jsonify(response)

    @socketio.on("connect")
    def on_connect():
        socketio.emit("connected", {"message": "SocketIO telemetry stream connected"})

    app.socketio = socketio
    return app


class ThreatDetectionModel:
    def __init__(self):
        self.random_forest = None
        self.isolation_forest = None
        if RandomForestClassifier and IsolationForest and np is not None:
            self._train_demo_models()

    def _train_demo_models(self):
        random.seed(7)
        features = []
        labels = []
        for index in range(260):
            failed_logins = random.randint(0, 18)
            process_score = random.randint(1, 100)
            network_score = random.randint(1, 100)
            geo_risk = random.randint(0, 100)
            label = 0
            if process_score > 78 or network_score > 82:
                label = 1
            if failed_logins > 8:
                label = 2
            if geo_risk > 76:
                label = 3
            if process_score > 88 and network_score > 68:
                label = 4
            if index % 19 == 0:
                label = 5
            features.append([failed_logins, process_score, network_score, geo_risk])
            labels.append(label)
        self.random_forest = RandomForestClassifier(n_estimators=80, random_state=7)
        self.random_forest.fit(np.array(features), np.array(labels))
        self.isolation_forest = IsolationForest(contamination=0.14, random_state=7)
        self.isolation_forest.fit(np.array(features))

    def predict(self, features):
        if self.random_forest and self.isolation_forest and np is not None:
            frame = np.array([features])
            label = int(self.random_forest.predict(frame)[0])
            confidence = int(max(self.random_forest.predict_proba(frame)[0]) * 100)
            anomaly = self.isolation_forest.predict(frame)[0] == -1
            return THREAT_TYPES[label], min(99, confidence + (7 if anomaly else 0))

        failed_logins, process_score, network_score, geo_risk = features
        if process_score > 85 and network_score > 70:
            return "Malware", 94
        if failed_logins > 9:
            return "Brute Force Attack", 89
        if geo_risk > 75:
            return "Suspicious Login", 83
        if network_score > 82:
            return "Unauthorized Access", 87
        if process_score > 68:
            return "Phishing Activity", 78
        return "Normal Activity", 64


def initialize_database():
    with sqlite3.connect(DB_PATH) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS security_events (
                id TEXT PRIMARY KEY,
                threat TEXT,
                severity TEXT,
                endpoint TEXT,
                user TEXT,
                ip TEXT,
                source TEXT,
                score INTEGER,
                confidence INTEGER,
                status TEXT,
                recommended_action TEXT,
                created_at TEXT
            )
            """
        )


def generate_alert(model):
    endpoint, user, department, os_name = random.choice(ENDPOINTS)
    features = [
        random.randint(0, 18),
        random.randint(1, 100),
        random.randint(1, 100),
        random.randint(0, 100),
    ]
    threat_type, confidence = model.predict(features)
    threat_name = threat_name_for(threat_type)
    severity = classify_alert(threat_name)
    if confidence >= 92:
        severity = "Critical"
    score = min(99, max(22, int(confidence * 0.86 + random.randint(-6, 10))))
    return {
        "id": f"ALT-{random.randint(1000, 9999)}",
        "threat": threat_name,
        "type": threat_type,
        "severity": severity,
        "priority": assign_priority(severity),
        "endpoint": endpoint,
        "user": user,
        "department": department,
        "os": os_name,
        "ip": f"{random.randint(13, 223)}.{random.randint(1, 252)}.{random.randint(1, 252)}.{random.randint(2, 252)}",
        "source": random.choice(SOURCES),
        "score": score,
        "confidence": confidence,
        "status": random.choice(["Open", "Investigating", "Contained", "Blocked"]),
        "time": datetime.now().strftime("%H:%M:%S"),
        "action": recommended_action(threat_type),
    }


def threat_name_for(threat_type):
    names = {
        "Normal Activity": "Normal Endpoint Activity",
        "Malware": random.choice(["Malware Detected", "Ransomware Activity", "Living-off-the-land Script"]),
        "Brute Force Attack": "Credential Abuse",
        "Suspicious Login": "Suspicious Login Attempt",
        "Unauthorized Access": "Unauthorized Admin Access",
        "Phishing Activity": "Phishing Link Opened",
    }
    return names[threat_type]


def recommended_action(threat_type):
    actions = {
        "Normal Activity": "Continue monitoring and retain event history.",
        "Malware": "Isolate endpoint, quarantine artifact, and collect forensic evidence.",
        "Brute Force Attack": "Revoke sessions, reset password, and enforce MFA challenge.",
        "Suspicious Login": "Review location, revoke risky session, and verify user identity.",
        "Unauthorized Access": "Block source IP and lock privileged account pending review.",
        "Phishing Activity": "Quarantine message, block domain, and scan clicked endpoints.",
    }
    return actions[threat_type]


def generate_endpoints():
    return [
        {
            "name": endpoint,
            "user": user,
            "department": department,
            "os": os_name,
            "health": random.randint(72, 98),
            "agent": random.choice(["Online", "Online", "Delayed"]),
            "status": random.choice(["Healthy", "Healthy", "Degraded", "At Risk"]),
        }
        for endpoint, user, department, os_name in ENDPOINTS
    ]


def persist_events(alerts):
    with sqlite3.connect(DB_PATH) as connection:
        connection.executemany(
            """
            INSERT OR REPLACE INTO security_events
            VALUES (:id, :threat, :severity, :endpoint, :user, :ip, :source, :score,
                    :confidence, :status, :action, :created_at)
            """,
            [{**alert, "created_at": datetime.now(timezone.utc).isoformat()} for alert in alerts],
        )


def fetch_events(query):
    with sqlite3.connect(DB_PATH) as connection:
        connection.row_factory = sqlite3.Row
        rows = connection.execute(
            "SELECT * FROM security_events ORDER BY created_at DESC LIMIT 100"
        ).fetchall()
    events = [dict(row) for row in rows]
    if not query:
        return events
    return [event for event in events if query in str(event).lower()]


app = create_app()
socketio = app.socketio


if __name__ == "__main__":
    socketio.run(app, host="127.0.0.1", port=8000, debug=True)
