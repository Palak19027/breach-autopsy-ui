import { useState, useEffect } from "react";
import "./App.css";

/* -------- LOGIN (Updated with Persistent Support) -------- */
function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isNew, setIsNew] = useState(false);

  const handleSubmit = () => {
    if (!username || !password) {
      alert("Username & Password required");
      return;
    }
    onLogin(username);
  };

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">Breach Autopsy AI</h1>
        <p className="subtitle">Understand security failures in minutes</p>
        <input
          className="input"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn primary" onClick={handleSubmit}>
          {isNew ? "Create Account" : "Login"}
        </button>
        <p className="link" onClick={() => setIsNew(!isNew)}>
          {isNew ? "Already have an account? Login" : "New user? Create account"}
        </p>
      </div>
    </div>
  );
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ user, onUpload, onLogout }) {
  return (
    <div className="page">
      <div className="card wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="welcome">Welcome, {user} 👋</h2>
            <button className="link" onClick={onLogout} style={{color: '#ff4d4d'}}>Logout</button>
        </div>
        <div className="actions">
          <div className="action upload" onClick={onUpload}>
            Upload Breach Log File
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------- UPLOAD -------- */
function Upload({ onSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select the File");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("https://breach-autopsy-backend.onrender.com/upload_logs", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        onSuccess(data);
      } else {
        alert("Backend error: Check file format");
      }
    } catch (err) {
      alert("Server error: Check if backend is running");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Upload Breach Log</h2>
        <input type="file" className="input" onChange={(e) => setFile(e.target.files[0])} />
        <button className="btn primary mt" onClick={handleUpload} disabled={loading}>
          {loading ? "Analyzing..." : "Upload & Analyze"}
        </button>
      </div>
    </div>
  );
}

/* -------- TIMELINE (Updated Design) -------- */
function Timeline({ data, user, onBack }) {
  const events = data?.events || [];

  return (
    <div className="page">
      <div className="card wide">
        <h2 className="welcome">Attack Timeline — {user}</h2>
        
        <div className="timeline-container">
          {events.map((e, i) => (
            <div key={i} className={`timeline-card ${e.status === 'fail' ? 'border-red' : 'border-green'}`}>
              <div className="timeline-header">
                <span className={`badge ${e.status === 'fail' ? 'bg-red' : 'bg-green'}`}>
                  {e.time}
                </span>
                <h4 style={{margin: 0}}>{e.title}</h4>
              </div>
              <p className="timeline-desc">{e.desc}</p>
            </div>
          ))}
        </div>

        <div className="analysis-summary">
            <section className="summary-section">
                <h3>Root Cause</h3>
                <p>{data?.root_cause}</p>
            </section>
            <section className="summary-section">
                <h3>Impact</h3>
                <p>{data?.impact}</p>
            </section>
        </div>

        <button className="btn primary mt" onClick={onBack}>Back to Dashboard</button>
      </div>
    </div>
  );
}

/* -------- MAIN (Persistent Login Fixed) -------- */
export default function App() {
  // Check if user is already saved in localStorage
  const [user, setUser] = useState(localStorage.getItem("username") || "");
  const [screen, setScreen] = useState(localStorage.getItem("username") ? "dashboard" : "login");
  const [analysis, setAnalysis] = useState(null);

  const handleLogin = (username) => {
    localStorage.setItem("username", username); // Save to browser memory
    setUser(username);
    setScreen("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("username"); // Clear from browser memory
    setUser("");
    setScreen("login");
  };

  if (screen === "login")
    return <Login onLogin={handleLogin} />;

  if (screen === "dashboard")
    return <Dashboard user={user} onUpload={() => setScreen("upload")} onLogout={handleLogout} />;

  if (screen === "upload")
    return (
      <Upload
        onSuccess={(data) => {
          setAnalysis(data);
          setScreen("timeline");
        }}
      />
    );

  return <Timeline data={analysis} user={user} onBack={() => setScreen("dashboard")} />;
}