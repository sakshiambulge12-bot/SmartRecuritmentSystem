
import { useState } from "react";
import "./Login.css";
import "./Registration.css";

function Login({ onLogin, onRegisterClick, registrationSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const result = onLogin(email.trim().toLowerCase(), password);

    if (!result?.success) {
      setError(result?.message || "Unable to log in.");
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-brand-panel">
        <div className="brand-logo">SmartRecruit</div>
        <h1>Smart Hiring. Better Talent.</h1>
        <p>AI-powered recruitment automation for faster and smarter hiring.</p>
        <div className="brand-features">
          <p>✓ Resume Screening</p>
          <p>✓ Candidate Matching</p>
          <p>✓ Automated Shortlisting</p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form">
          <h2>Welcome Back!</h2>
          <p className="auth-subtitle">Login to your recruiter account</p>

          {registrationSuccess && (
            <p className="auth-success">{registrationSuccess}</p>
          )}

          <form onSubmit={handleSubmit}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-button">Login</button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <button type="button" className="auth-link" onClick={onRegisterClick}>
              Register
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
