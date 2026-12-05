
import { useState } from "react";
import Login from "./Login";
import Registration from "./Registration";
import Dashboard from "./Dashboard";
import Jobs from "./Jobs";
import Candidates from "./Candidates";
import Resumes from "./Resumes";
import Shortlisted from "./Shortlisted";
import Interviews from "./Interviews";
import "./App.css";

const pages = [
  "Dashboard",
  "Jobs",
  "Candidates",
  "Resumes",
  "Shortlisted",
  "Interviews",
];

export default function App() {
  // Temporarily start logged out so the Login page appears.
  const [user, setUser] = useState(null);

  const [page, setPage] = useState("Dashboard");
  const [showRegistration, setShowRegistration] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState("");

  function handleRegister(newUser) {
    try {
      const accounts = JSON.parse(
        localStorage.getItem("smartRecruitAccounts") || "[]"
      );

      const email = newUser.email.trim().toLowerCase();

      if (accounts.some((account) => account.email === email)) {
        return {
          success: false,
          message: "An account with this email already exists.",
        };
      }

      accounts.push({
        name: newUser.name.trim(),
        email,
        password: newUser.password,
      });

      localStorage.setItem(
        "smartRecruitAccounts",
        JSON.stringify(accounts)
      );

      setRegistrationSuccess(
        "Registration successful! Please log in."
      );

      return { success: true };
    } catch {
      return {
        success: false,
        message: "Registration failed. Please try again.",
      };
    }
  }

  function handleLogin(email, password) {
    try {
      const accounts = JSON.parse(
        localStorage.getItem("smartRecruitAccounts") || "[]"
      );

      const account = accounts.find(
        (item) =>
          item.email === email.trim().toLowerCase() &&
          item.password === password
      );

      if (!account) {
        return {
          success: false,
          message: "Invalid email or password. Please register first.",
        };
      }

      const loggedInUser = {
        name: account.name,
        email: account.email,
      };

      localStorage.setItem(
        "smartRecruitLoggedInUser",
        JSON.stringify(loggedInUser)
      );

      setUser(loggedInUser);
      setPage("Dashboard");
      setRegistrationSuccess("");

      return { success: true };
    } catch {
      return {
        success: false,
        message: "Login failed. Please try again.",
      };
    }
  }

  function handleLogout() {
    localStorage.removeItem("smartRecruitLoggedInUser");
    setUser(null);
    setPage("Dashboard");
    setShowRegistration(false);
  }

  // Show Login or Registration before the user enters the application.
  if (!user) {
    if (showRegistration) {
      return (
        <Registration
          onRegister={handleRegister}
          onBackToLogin={() => setShowRegistration(false)}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onRegisterClick={() => {
          setRegistrationSuccess("");
          setShowRegistration(true);
        }}
        registrationSuccess={registrationSuccess}
      />
    );
  }

  function renderPage() {
    switch (page) {
      case "Dashboard":
        return <Dashboard />;
      case "Jobs":
        return <Jobs />;
      case "Candidates":
        return <Candidates />;
      case "Resumes":
        return <Resumes />;
      case "Shortlisted":
        return <Shortlisted />;
      case "Interviews":
        return <Interviews />;
      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="application-layout">
      <aside className="application-sidebar">
        <h2 className="application-logo">SmartRecruit</h2>

        <nav className="application-navigation">
          {pages.map((item) => (
            <button
              key={item}
              type="button"
              className={
                page === item
                  ? "application-nav-button active"
                  : "application-nav-button"
              }
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="application-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="application-content">
        {renderPage()}
      </main>
    </div>
  );
}
