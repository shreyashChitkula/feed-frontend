import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [feeds, setFeeds] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authMode, setAuthMode] = useState("login"); // "login" or "signup"
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(localStorage.getItem("user") || "");
  const [error, setError] = useState("");

  const backendUrl = import.meta.env.VITE_BACKEND_URL || "";

  // Fetch feeds if authenticated
  useEffect(() => {
    if (token) {
      fetch(`${backendUrl}/api/feeds`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Unauthorized");
          return res.json();
        })
        .then((data) => setFeeds(data))
        .catch(() => setFeeds([]));
    }
  }, [token, backendUrl]);

  // Save feed to backend
  const saveFeedToBackend = async (feed) => {
    try {
      const res = await fetch(`${backendUrl}/api/feeds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(feed),
      });
      if (res.ok) {
        const newFeed = await res.json();
        setFeeds((prev) => [newFeed, ...prev]);
      } else {
        setError("Failed to create feed. Please login again.");
      }
    } catch (err) {
      setError("Error saving feed.");
    }
  };

  // Handle login/signup
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint = authMode === "login" ? "login" : "register";
    try {
      const res = await fetch(`${backendUrl}/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: authUsername, password: authPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        if (authMode === "login") {
          setToken(data.token);
          setUser(authUsername);
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", authUsername);
        } else {
          setAuthMode("login");
          setError("Signup successful! Please login.");
        }
      } else {
        setError(data.message || "Authentication failed");
      }
    } catch {
      setError("Network error");
    }
  };

  const handleLogout = () => {
    setToken("");
    setUser("");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setFeeds([]);
  };

  const handleToggleForm = () => {
    setShowForm((prev) => !prev);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newFeed = {
      title,
      content,
      username: user,
    };
    saveFeedToBackend(newFeed);
    setTitle("");
    setContent("");
    setShowForm(false);
  };

  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: "2rem auto", textAlign: "center" }}>
        <h2>{authMode === "login" ? "Login" : "Sign Up"}</h2>
        <form onSubmit={handleAuth}>
          <input
            type="text"
            placeholder="Username"
            value={authUsername}
            onChange={(e) => setAuthUsername(e.target.value)}
            required
            style={{ width: "80%", padding: "8px", marginBottom: "0.5rem" }}
          />
          <br />
          <input
            type="password"
            placeholder="Password"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            required
            style={{ width: "80%", padding: "8px", marginBottom: "0.5rem" }}
          />
          <br />
          <button type="submit">{authMode === "login" ? "Login" : "Sign Up"}</button>
        </form>
        <button
          style={{ marginTop: "1rem" }}
          onClick={() => {
            setAuthMode(authMode === "login" ? "signup" : "login");
            setError("");
          }}
        >
          {authMode === "login" ? "Need an account? Sign Up" : "Have an account? Login"}
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", textAlign: "center" }}>
      <h1>Feeds</h1>
      <div style={{ marginBottom: "1rem" }}>
        <span style={{ marginRight: "1rem" }}>Logged in as <b>{user}</b></span>
        <button onClick={handleLogout}>Logout</button>
      </div>
      <button onClick={handleToggleForm} style={{ marginBottom: "1rem" }}>
        {showForm ? "Cancel" : "Create Feed"}
      </button>
      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
          <input
            type="text"
            placeholder="Feed Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: "80%", padding: "8px", marginBottom: "0.5rem" }}
          />
          <br />
          <textarea
            placeholder="Feed Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            style={{ width: "80%", padding: "8px", minHeight: "60px", marginBottom: "0.5rem" }}
          />
          <br />
          <button type="submit">Submit Feed</button>
        </form>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div>
        {feeds.length === 0 ? (
          <p>No feeds yet.</p>
        ) : (
          feeds.map((feed) => (
            <div
              key={feed._id}
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 16,
                marginBottom: 16,
                textAlign: "left",
              }}
            >
              <h3>{feed.title}</h3>
              <p>{feed.content}</p>
              <p style={{ fontStyle: "italic", color: "#888" }}>By: {feed.username}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
