
import { useState } from "react";
import { Users, UserCheck, Clock, Search, Mail } from "lucide-react";
import "./RecruitmentPages.css";

const initialCandidates = [
  {
    id: 1,
    name: "Alex Smith",
    email: "alex.smith@example.com",
    job: "Software Engineer",
    skills: "React, JavaScript, Node.js",
    experience: "2 years",
    status: "Shortlisted",
  },
  {
    id: 2,
    name: "Jamie Patel",
    email: "jamie.patel@example.com",
    job: "Data Analyst",
    skills: "Python, SQL, Tableau",
    experience: "1 year",
    status: "Under Review",
  },
  {
    id: 3,
    name: "Riley Kumar",
    email: "riley.kumar@example.com",
    job: "Project Manager",
    skills: "Communication, Agile, Planning",
    experience: "3 years",
    status: "Interview",
  },
  {
    id: 4,
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    job: "Software Engineer",
    skills: "Java, Spring Boot, SQL",
    experience: "Fresher",
    status: "Applied",
  },
  {
    id: 5,
    name: "Rahul Verma",
    email: "rahul.verma@example.com",
    job: "Data Analyst",
    skills: "Excel, Python, Power BI",
    experience: "2 years",
    status: "Shortlisted",
  },
  {
    id: 6,
    name: "Neha Joshi",
    email: "neha.joshi@example.com",
    job: "UI/UX Designer",
    skills: "Figma, Wireframing, Prototyping",
    experience: "1 year",
    status: "Under Review",
  },
];

const CANDIDATES_KEY = "smartRecruitCandidates";
const SHORTLISTED_KEY = "smartRecruitShortlistedCandidates";
const SHORTLISTED_IDS_KEY = "smartRecruitShortlisted";

function loadCandidates() {
  try {
    const saved = JSON.parse(localStorage.getItem(CANDIDATES_KEY) || "null");
    return Array.isArray(saved) ? saved : initialCandidates;
  } catch {
    return initialCandidates;
  }
}

function loadShortlisted() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SHORTLISTED_KEY) || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function Candidates() {
  const [candidates, setCandidates] = useState(loadCandidates);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState({
    type: "",
    text: "",
  });

  const shortlistedCount = candidates.filter(
    (candidate) => candidate.status === "Shortlisted"
  ).length;

  const interviewCount = candidates.filter(
    (candidate) => candidate.status === "Interview"
  ).length;

  const filteredCandidates = candidates.filter((candidate) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      candidate.name,
      candidate.email,
      candidate.job,
      candidate.skills,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchText);

    const matchesStatus =
      statusFilter === "All" || candidate.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function getStatusClass(status) {
    switch (status) {
      case "Shortlisted":
        return "candidate-status shortlisted";
      case "Interview":
        return "candidate-status interview";
      case "Under Review":
        return "candidate-status review";
      default:
        return "candidate-status applied";
    }
  }

  function saveCandidateData(updatedCandidates, shortlisted) {
    localStorage.setItem(
      CANDIDATES_KEY,
      JSON.stringify(updatedCandidates)
    );

    localStorage.setItem(
      SHORTLISTED_KEY,
      JSON.stringify(shortlisted)
    );

    localStorage.setItem(
      SHORTLISTED_IDS_KEY,
      JSON.stringify(shortlisted.map((candidate) => candidate.id))
    );
  }

  async function handleDecision(candidate, decision) {
    if (busyId !== null) return;

    if (candidate.status === "Shortlisted" && decision === "shortlist") {
      setNotice({
        type: "info",
        text: `${candidate.name} is already shortlisted. No new email was sent.`,
      });
      return;
    }

    if (candidate.status === "Rejected" && decision === "reject") {
      setNotice({
        type: "info",
        text: `${candidate.name} is already marked as not selected.`,
      });
      return;
    }

    const action = decision === "shortlist" ? "shortlist" : "reject";
    const newStatus = action === "shortlist" ? "Shortlisted" : "Rejected";

    const confirmed = window.confirm(
      action === "shortlist"
        ? `Shortlist ${candidate.name} and send the assessment email to ${candidate.email}?`
        : `Mark ${candidate.name} as not selected and send the rejection email to ${candidate.email}?`
    );

    if (!confirmed) return;

    setBusyId(candidate.id);
    setNotice({ type: "", text: "" });

    try {
      const response = await fetch(
        `http://localhost:5000/api/candidates/${encodeURIComponent(candidate.id)}/decision`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: candidate.name,
            email: candidate.email,
            role: candidate.job,
            decision: action,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The email could not be sent.");
      }

      const updatedCandidates = candidates.map((item) =>
        item.id === candidate.id
          ? { ...item, status: newStatus }
          : item
      );

      let shortlisted = loadShortlisted();

      if (action === "shortlist") {
        const shortlistedCandidate = {
          ...candidate,
          role: candidate.job,
          score: candidate.score || 0,
          status: "Shortlisted",
        };

        shortlisted = [
          ...shortlisted.filter((item) => item.id !== candidate.id),
          shortlistedCandidate,
        ];
      } else {
        shortlisted = shortlisted.filter(
          (item) => item.id !== candidate.id
        );
      }

      saveCandidateData(updatedCandidates, shortlisted);
      setCandidates(updatedCandidates);

      setNotice({
        type: "success",
        text:
          action === "shortlist"
            ? `Assessment email sent successfully to ${candidate.email}. Candidate shortlisted.`
            : `Rejection email sent successfully to ${candidate.email}. Candidate marked as not selected.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: `${error.message} Candidate status was not changed.`,
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="recruitment-page candidates-page">
      <header className="page-header">
        <div>
          <h1>Candidates</h1>
          <p>Manage applicants and track their recruitment progress.</p>
        </div>
      </header>

      {notice.text && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            background:
              notice.type === "error"
                ? "#fee2e2"
                : notice.type === "success"
                ? "#dcfce7"
                : "#e0f2fe",
            color:
              notice.type === "error"
                ? "#991b1b"
                : notice.type === "success"
                ? "#166534"
                : "#075985",
          }}
        >
          {notice.text}
        </div>
      )}

      <section className="candidate-stats">
        <article className="candidate-stat-card">
          <div className="candidate-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <p>Total Candidates</p>
            <h2>{candidates.length}</h2>
            <span>All applicants</span>
          </div>
        </article>

        <article className="candidate-stat-card">
          <div className="candidate-stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <p>Shortlisted</p>
            <h2>{shortlistedCount}</h2>
            <span>Selected for the next stage</span>
          </div>
        </article>

        <article className="candidate-stat-card">
          <div className="candidate-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Interviews</p>
            <h2>{interviewCount}</h2>
            <span>In the interview stage</span>
          </div>
        </article>
      </section>

      <section className="candidate-list-section">
        <div className="candidate-list-heading">
          <div>
            <h2>All Candidates</h2>
            <p>Review applicant profiles and current status.</p>
          </div>
          <span className="candidate-count">
            {filteredCandidates.length} candidates
          </span>
        </div>

        <div className="candidate-toolbar">
          <div className="candidate-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, job or skill..."
              aria-label="Search candidates"
            />
          </div>

          <select
            className="candidate-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter candidates by status"
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Rejected">Not Selected</option>
          </select>
        </div>

        <div className="candidate-table-wrapper">
          <table className="candidate-table">
            <thead>
              <tr>
                <th>CANDIDATE</th>
                <th>APPLIED FOR</th>
                <th>SKILLS</th>
                <th>EXPERIENCE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredCandidates.map((candidate) => (
                <tr key={candidate.id}>
                  <td>
                    <div className="candidate-identity">
                      <div className="candidate-avatar">
                        {candidate.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>

                      <div className="candidate-identity-details">
                        <strong>{candidate.name}</strong>
                        <span>{candidate.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{candidate.job}</td>
                  <td>
                    <div className="candidate-skills">
                      {candidate.skills}
                    </div>
                  </td>
                  <td>{candidate.experience}</td>
                  <td>
                    <span className={getStatusClass(candidate.status)}>
                      {candidate.status === "Rejected"
                        ? "Not Selected"
                        : candidate.status}
                    </span>
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      {candidate.status !== "Shortlisted" &&
                        candidate.status !== "Rejected" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId !== null}
                              onClick={() =>
                                handleDecision(candidate, "shortlist")
                              }
                              title="Send assessment email and shortlist"
                            >
                              <UserCheck size={14} />{" "}
                              {busyId === candidate.id
                                ? "Sending..."
                                : "Shortlist"}
                            </button>

                            <button
                              type="button"
                              disabled={busyId !== null}
                              onClick={() =>
                                handleDecision(candidate, "reject")
                              }
                              title="Send rejection email"
                            >
                              <Mail size={14} /> Reject
                            </button>
                          </>
                        )}

                      {candidate.status === "Shortlisted" && (
                        <span>Email invitation sent</span>
                      )}

                      {candidate.status === "Rejected" && (
                        <span>Rejection email sent</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCandidates.length === 0 && (
                <tr>
                  <td colSpan="6" className="candidate-empty">
                    No candidates match your search or selected status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
