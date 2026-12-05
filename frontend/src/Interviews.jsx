
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  CheckCircle2,
  Search,
  Plus,
  X,
  Eye,
  Ban,
  Video,
  MapPin,
} from "lucide-react";
import "./RecruitmentPages.css";

const STORAGE_KEY = "smartRecruitInterviews";

const initialInterviews = [
  {
    id: 1,
    candidate: "Candidate 1",
    role: "Software Engineer",
    date: "2026-10-25",
    time: "10:00",
    mode: "Online",
    status: "Scheduled",
  },
  {
    id: 2,
    candidate: "Candidate 2",
    role: "Data Analyst",
    date: "2026-10-26",
    time: "14:00",
    mode: "Online",
    status: "Scheduled",
  },
];

function loadInterviews() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : initialInterviews;
    }
  } catch (error) {
    console.error("Could not load interviews:", error);
  }

  return initialInterviews;
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) return "—";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Interviews() {
  const [interviews, setInterviews] = useState(loadInterviews);
  const [showForm, setShowForm] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");

  const [candidate, setCandidate] = useState("");
  const [role, setRole] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [mode, setMode] = useState("Online");
  const [interviewer, setInterviewer] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(interviews));
  }, [interviews]);

  const scheduledCount = interviews.filter(
    (item) => item.status === "Scheduled"
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelledCount = interviews.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const filteredInterviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return interviews
      .filter((item) => {
        const matchesSearch =
          item.candidate.toLowerCase().includes(query) ||
          item.role.toLowerCase().includes(query) ||
          (item.interviewer || "").toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "All" || item.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const first = `${a.date} ${a.time}`;
        const second = `${b.date} ${b.time}`;
        return first.localeCompare(second);
      });
  }, [interviews, search, statusFilter]);

  function resetForm() {
    setCandidate("");
    setRole("");
    setDate("");
    setTime("");
    setMode("Online");
    setInterviewer("");
  }

  function addInterview(event) {
    event.preventDefault();

    const newInterview = {
      id: Date.now(),
      candidate: candidate.trim(),
      role: role.trim(),
      date,
      time,
      mode,
      interviewer: interviewer.trim(),
      status: "Scheduled",
    };

    setInterviews((previous) => [...previous, newInterview]);
    resetForm();
    setShowForm(false);
    setMessage("Interview scheduled successfully.");
  }

  function updateStatus(id, status) {
    setInterviews((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelectedInterview((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );

    setMessage(`Interview marked as ${status.toLowerCase()}.`);
  }

  function statusClass(status) {
    if (status === "Scheduled") return "interview-status scheduled";
    if (status === "Completed") return "interview-status completed";
    return "interview-status cancelled";
  }

  return (
    <div className="recruitment-page interviews-page">
      <div className="page-header">
        <div>
          <h1>Interviews</h1>
          <p>Schedule, track, and manage candidate interviews.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setMessage("");
          }}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Close Form" : "Schedule Interview"}
        </button>
      </div>

      {message && (
        <div className="interview-message" role="status">
          <CheckCircle2 size={17} />
          <span>{message}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="interview-summary">
        <div className="interview-summary-card">
          <div className="interview-summary-icon purple">
            <CalendarDays size={22} />
          </div>
          <div>
            <p>Total Interviews</p>
            <h2>{interviews.length}</h2>
          </div>
        </div>

        <div className="interview-summary-card">
          <div className="interview-summary-icon blue">
            <Clock size={22} />
          </div>
          <div>
            <p>Scheduled</p>
            <h2>{scheduledCount}</h2>
          </div>
        </div>

        <div className="interview-summary-card">
          <div className="interview-summary-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p>Completed</p>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="interview-summary-card">
          <div className="interview-summary-icon orange">
            <Users size={22} />
          </div>
          <div>
            <p>Cancelled</p>
            <h2>{cancelledCount}</h2>
          </div>
        </div>
      </div>

      {showForm && (
        <form className="data-form interview-form" onSubmit={addInterview}>
          <h2>Schedule a New Interview</h2>
          <p>Enter the candidate and interview details below.</p>

          <div className="interview-form-grid">
            <div className="interview-form-field">
              <label htmlFor="interview-candidate">Candidate Name</label>
              <input
                id="interview-candidate"
                value={candidate}
                onChange={(event) => setCandidate(event.target.value)}
                placeholder="Enter candidate name"
                required
              />
            </div>

            <div className="interview-form-field">
              <label htmlFor="interview-role">Job Role</label>
              <input
                id="interview-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="Enter job role"
                required
              />
            </div>

            <div className="interview-form-field">
              <label htmlFor="interview-interviewer">Interviewer</label>
              <input
                id="interview-interviewer"
                value={interviewer}
                onChange={(event) => setInterviewer(event.target.value)}
                placeholder="Enter interviewer name"
                required
              />
            </div>

            <div className="interview-form-field">
              <label htmlFor="interview-date">Date</label>
              <input
                id="interview-date"
                type="date"
                value={date}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>

            <div className="interview-form-field">
              <label htmlFor="interview-time">Time</label>
              <input
                id="interview-time"
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                required
              />
            </div>

            <div className="interview-form-field">
              <label htmlFor="interview-mode">Interview Mode</label>
              <select
                id="interview-mode"
                value={mode}
                onChange={(event) => setMode(event.target.value)}
              >
                <option>Online</option>
                <option>In-person</option>
              </select>
            </div>
          </div>

          <div className="interview-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              <CalendarDays size={17} />
              Save Interview
            </button>
          </div>
        </form>
      )}

      <section className="table-panel interview-table-panel">
        <div className="interview-table-heading">
          <div>
            <h2>Interview Schedule</h2>
            <p>{filteredInterviews.length} interviews found</p>
          </div>
        </div>

        <div className="interview-toolbar">
          <div className="interview-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search candidate, role, interviewer..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search interviews"
            />
          </div>

          <select
            className="interview-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter interviews by status"
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {filteredInterviews.length === 0 ? (
          <div className="interview-empty">
            <CalendarDays size={36} />
            <h3>No interviews found</h3>
            <p>Try changing your search or schedule a new interview.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="interview-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Job Role</th>
                  <th>Interviewer</th>
                  <th>Date &amp; Time</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInterviews.map((interview) => (
                  <tr key={interview.id}>
                    <td>
                      <div className="interview-candidate-cell">
                        <div className="interview-avatar">
                          {interview.candidate.charAt(0).toUpperCase()}
                        </div>
                        <span>{interview.candidate}</span>
                      </div>
                    </td>
                    <td>{interview.role}</td>
                    <td>{interview.interviewer || "—"}</td>
                    <td>
                      <div className="interview-date-cell">
                        <span>{formatDate(interview.date)}</span>
                        <small>{formatTime(interview.time)}</small>
                      </div>
                    </td>
                    <td>
                      <span className="interview-mode">
                        {interview.mode === "Online" ? (
                          <Video size={15} />
                        ) : (
                          <MapPin size={15} />
                        )}
                        {interview.mode}
                      </span>
                    </td>
                    <td>
                      <span className={statusClass(interview.status)}>
                        {interview.status}
                      </span>
                    </td>
                    <td>
                      <div className="interview-actions">
                        <button
                          type="button"
                          className="interview-icon-button"
                          title="View details"
                          aria-label={`View ${interview.candidate} interview`}
                          onClick={() => setSelectedInterview(interview)}
                        >
                          <Eye size={17} />
                        </button>

                        {interview.status === "Scheduled" && (
                          <>
                            <button
                              type="button"
                              className="interview-complete-button"
                              onClick={() =>
                                updateStatus(interview.id, "Completed")
                              }
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="interview-cancel-button"
                              title="Cancel interview"
                              aria-label={`Cancel ${interview.candidate} interview`}
                              onClick={() =>
                                updateStatus(interview.id, "Cancelled")
                              }
                            >
                              <Ban size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedInterview && (
        <div
          className="interview-modal-backdrop"
          onClick={() => setSelectedInterview(null)}
        >
          <section
            className="interview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="interview-modal-header">
              <div>
                <h2 id="interview-modal-title">Interview Details</h2>
                <p>Review the scheduled interview information.</p>
              </div>
              <button
                type="button"
                className="interview-modal-close"
                aria-label="Close details"
                onClick={() => setSelectedInterview(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="interview-detail-list">
              <div>
                <span>Candidate</span>
                <strong>{selectedInterview.candidate}</strong>
              </div>
              <div>
                <span>Job Role</span>
                <strong>{selectedInterview.role}</strong>
              </div>
              <div>
                <span>Interviewer</span>
                <strong>{selectedInterview.interviewer || "—"}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{formatDate(selectedInterview.date)}</strong>
              </div>
              <div>
                <span>Time</span>
                <strong>{formatTime(selectedInterview.time)}</strong>
              </div>
              <div>
                <span>Mode</span>
                <strong>{selectedInterview.mode}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span className={statusClass(selectedInterview.status)}>
                    {selectedInterview.status}
                  </span>
                </strong>
              </div>
            </div>

            <div className="interview-modal-footer">
              {selectedInterview.status === "Scheduled" && (
                <>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      updateStatus(selectedInterview.id, "Cancelled")
                    }
                  >
                    Cancel Interview
                  </button>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() =>
                      updateStatus(selectedInterview.id, "Completed")
                    }
                  >
                    <CheckCircle2 size={17} />
                    Mark Completed
                  </button>
                </>
              )}
              {selectedInterview.status !== "Scheduled" && (
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setSelectedInterview(null)}
                >
                  Close
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
