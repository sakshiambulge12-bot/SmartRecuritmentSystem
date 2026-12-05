
import { useState } from "react";
import "./Registration.css";

function Register({ onRegister, onBackToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = onRegister({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    if (result?.success) {
      onBackToLogin();
    } else {
      setError(result?.message || "Registration failed.");
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-brand-panel">
        <div className="brand-logo">SmartRecruit</div>

        <h1>Build Your Recruitment Team Smarter.</h1>

        <p>
          Create your recruiter account and explore our
          AI-powered recruitment platform.
        </p>

        <div className="brand-features">
          <p>✓ Resume Screening</p>
          <p>✓ Candidate Matching</p>
          <p>✓ Recruitment Management</p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form">
          <h2>Create Account</h2>
          <p className="auth-subtitle">
            Register to get started
          </p>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />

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
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              autoComplete="new-password"
              required
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-button">
              Register
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button
              type="button"
              className="auth-link"
              onClick={onBackToLogin}
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
