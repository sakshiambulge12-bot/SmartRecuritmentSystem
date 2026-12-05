
import "./Dashboard.css";

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>Welcome to your SmartRecruit workspace.</p>
        </div>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">💼</span>
            <span className="stat-label">Total Jobs</span>
          </div>
          <h2 className="stat-number">24</h2>
          <p className="stat-description">Recruitment opportunities</p>
        </article>

        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">👥</span>
            <span className="stat-label">Candidates</span>
          </div>
          <h2 className="stat-number">156</h2>
          <p className="stat-description">Candidates in your pipeline</p>
        </article>

        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">⭐</span>
            <span className="stat-label">Shortlisted</span>
          </div>
          <h2 className="stat-number">38</h2>
          <p className="stat-description">Candidates shortlisted</p>
        </article>

        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">📅</span>
            <span className="stat-label">Interviews</span>
          </div>
          <h2 className="stat-number">12</h2>
          <p className="stat-description">Interviews scheduled</p>
        </article>
      </section>

      <section className="dashboard-two-column">
        <article className="dashboard-section">
          <div className="section-heading">
            <h2>Recent Jobs</h2>
          </div>

          <div className="dashboard-list">
            <div className="dashboard-list-item">
              <div className="dashboard-item-icon">💻</div>
              <div className="dashboard-item-info">
                <h3>Frontend Developer</h3>
                <p>Engineering · Full-time</p>
              </div>
              <span className="status active-status">Active</span>
            </div>

            <div className="dashboard-list-item">
              <div className="dashboard-item-icon">📊</div>
              <div className="dashboard-item-info">
                <h3>Data Analyst</h3>
                <p>Analytics · Full-time</p>
              </div>
              <span className="status active-status">Active</span>
            </div>

            <div className="dashboard-list-item">
              <div className="dashboard-item-icon">🎨</div>
              <div className="dashboard-item-info">
                <h3>UI/UX Designer</h3>
                <p>Design · Full-time</p>
              </div>
              <span className="status closed-status">Closed</span>
            </div>
          </div>
        </article>

        <article className="dashboard-section">
          <div className="section-heading">
            <h2>Top Candidates</h2>
          </div>

          <div className="dashboard-list">
            <div className="dashboard-list-item">
              <div className="candidate-avatar">AS</div>
              <div className="dashboard-item-info">
                <h3>Alex Smith</h3>
                <p>Frontend Developer</p>
              </div>
              <span className="match-score">96% Match</span>
            </div>

            <div className="dashboard-list-item">
              <div className="candidate-avatar">JP</div>
              <div className="dashboard-item-info">
                <h3>Jamie Patel</h3>
                <p>Data Analyst</p>
              </div>
              <span className="match-score">92% Match</span>
            </div>

            <div className="dashboard-list-item">
              <div className="candidate-avatar">RK</div>
              <div className="dashboard-item-info">
                <h3>Riley Kumar</h3>
                <p>UI/UX Designer</p>
              </div>
              <span className="match-score">89% Match</span>
            </div>
          </div>
        </article>
      </section>

      <section className="ai-assistant">
        <div className="ai-icon">✨</div>
        <div className="ai-content">
          <h2>AI Recruitment Assistant</h2>
          <p>
            Streamline your hiring workflow with smarter candidate
            matching and resume screening.
          </p>
        </div>
      </section>
    </div>
  );
}
