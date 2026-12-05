
import { useState } from "react";
import {
  Star,
  Users,
  BriefcaseBusiness,
  Search,
  Eye,
  Trash2,
  X,
  MapPin,
  GraduationCap,
  Clock,
} from "lucide-react";
import "./RecruitmentPages.css";

const CANDIDATES_KEY = "smartRecruitShortlistedCandidates";
const IDS_KEY = "smartRecruitShortlisted";

function getCandidates() {
  try {
    const data = JSON.parse(localStorage.getItem(CANDIDATES_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Shortlisted() {
  const [candidates, setCandidates] = useState(getCandidates);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [sortBy, setSortBy] = useState("score");
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  const roles = [
    "All Roles",
    ...new Set(candidates.map((candidate) => candidate.role).filter(Boolean)),
  ];

  const filtered = candidates
    .filter((candidate) => {
      const skills = Array.isArray(candidate.skills)
        ? candidate.skills.join(" ")
        : candidate.skills || "";

      const text = [
        candidate.name,
        candidate.email,
        candidate.role,
        candidate.location,
        candidate.experience,
        skills,
      ]
        .join(" ")
        .toLowerCase();

      return (
        text.includes(search.trim().toLowerCase()) &&
        (roleFilter === "All Roles" || candidate.role === roleFilter)
      );
    })
    .sort((a, b) =>
      sortBy === "name"
        ? (a.name || "").localeCompare(b.name || "")
        : (Number(b.score) || 0) - (Number(a.score) || 0)
    );

  const averageScore = candidates.length
    ? Math.round(
        candidates.reduce(
          (sum, candidate) => sum + (Number(candidate.score) || 0),
          0
        ) / candidates.length
      )
    : null;

  function removeCandidate(candidate) {
    const updated = candidates.filter(
      (item) => item.id !== candidate.id
    );

    try {
      const ids = JSON.parse(localStorage.getItem(IDS_KEY) || "[]");

      localStorage.setItem(CANDIDATES_KEY, JSON.stringify(updated));
      localStorage.setItem(
        IDS_KEY,
        JSON.stringify(
          ids.filter((id) => id !== candidate.id)
        )
      );

      setCandidates(updated);
      setMessage(`${candidate.name || "Candidate"} removed from shortlist.`);

      if (selected?.id === candidate.id) {
        setSelected(null);
      }
    } catch {
      setMessage("Unable to update shortlist. Please try again.");
    }
  }

  function clearFilters() {
    setSearch("");
    setRoleFilter("All Roles");
    setSortBy("score");
  }

  function getSkills(candidate) {
    return Array.isArray(candidate.skills)
      ? candidate.skills.join(", ")
      : candidate.skills || "Not specified";
  }

  return (
    <section className="recruitment-page shortlisted-page">
      <header className="page-header">
        <div>
          <span className="page-eyebrow">TALENT SELECTION</span>
          <h1>Shortlisted Candidates</h1>
          <p>
            Review and manage candidates selected for further consideration.
          </p>
        </div>

        <span className="shortlisted-count-badge">
          <Star size={15} /> {candidates.length} Shortlisted
        </span>
      </header>

      <div className="shortlisted-summary">
        <article className="shortlisted-summary-card">
          <span className="summary-icon purple">
            <Users size={22} />
          </span>
          <div>
            <p>Total Shortlisted</p>
            <h2>{candidates.length}</h2>
            <small>Selected profiles</small>
          </div>
        </article>

        <article className="shortlisted-summary-card">
          <span className="summary-icon green">
            <Star size={22} />
          </span>
          <div>
            <p>Average Match Score</p>
            <h2>{averageScore === null ? "—" : `${averageScore}%`}</h2>
            <small>Across shortlisted profiles</small>
          </div>
        </article>

        <article className="shortlisted-summary-card">
          <span className="summary-icon orange">
            <BriefcaseBusiness size={22} />
          </span>
          <div>
            <p>Job Roles</p>
            <h2>
              {new Set(
                candidates.map((candidate) => candidate.role).filter(Boolean)
              ).size}
            </h2>
            <small>Roles represented</small>
          </div>
        </article>
      </div>

      {message && (
        <div className="shortlisted-message" role="status">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="shortlisted-content">
        <div className="shortlisted-content-heading">
          <div>
            <h2>Selected Profiles</h2>
            <p>Review skills, experience, and candidate match scores.</p>
          </div>
          <span className="shortlisted-results-count">
            {filtered.length} results
          </span>
        </div>

        <div className="shortlisted-toolbar">
          <div className="shortlisted-search-wrapper">
            <Search size={18} />
            <input
              type="search"
              className="shortlisted-search"
              placeholder="Search name, email, role or skills..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search shortlisted candidates"
            />
          </div>

          <select
            className="shortlisted-select"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filter by job role"
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <select
            className="shortlisted-select"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort candidates"
          >
            <option value="score">Highest Match Score</option>
            <option value="name">Candidate Name</option>
          </select>
        </div>

        <div className="shortlisted-table-wrapper">
          <table className="shortlisted-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Applied Role</th>
                <th>Key Skills</th>
                <th>Experience</th>
                <th>Location</th>
                <th>Match Score</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((candidate) => (
                <tr key={candidate.id}>
                  <td>
                    <div className="shortlisted-candidate-identity">
                      <div className="shortlisted-avatar">
                        {(candidate.name || "C")
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <strong>
                          {candidate.name || "Unnamed Candidate"}
                        </strong>
                        <small>
                          {candidate.email || "No email provided"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{candidate.role || "Not specified"}</td>
                  <td className="shortlisted-table-skills">
                    {getSkills(candidate)}
                  </td>
                  <td>{candidate.experience || "Not specified"}</td>
                  <td>{candidate.location || "Not specified"}</td>
                  <td>
                    <span className="shortlisted-table-score">
                      {Number(candidate.score) || 0}%
                    </span>
                  </td>
                  <td>
                    <span className="shortlisted-table-status">
                      Shortlisted
                    </span>
                  </td>
                  <td>
                    <div className="shortlisted-table-actions">
                      <button
                        type="button"
                        className="shortlisted-view-button"
                        onClick={() => setSelected(candidate)}
                      >
                        <Eye size={14} />
                        View
                      </button>
                      <button
                        type="button"
                        className="shortlisted-remove-button"
                        onClick={() => removeCandidate(candidate)}
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="8" className="shortlisted-table-empty">
                    <Users size={30} />
                    <strong>
                      {candidates.length
                        ? "No matching candidates found"
                        : "No candidates shortlisted yet"}
                    </strong>
                    <p>
                      {candidates.length
                        ? "Try changing your search or filters."
                        : "Add candidates to your shortlist to see their profiles here."}
                    </p>
                    {candidates.length > 0 && (
                      <button type="button" onClick={clearFilters}>
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="shortlisted-disclaimer">
        Match scores are sample demonstration values, not verified hiring
        predictions.
      </p>

      {selected && (
        <div
          className="shortlisted-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="shortlisted-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortlisted-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="shortlisted-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close profile"
            >
              <X size={20} />
            </button>

            <div className="shortlisted-modal-heading">
              <div className="shortlisted-avatar large">
                {(selected.name || "C")
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h2 id="shortlisted-modal-title">
                  {selected.name || "Unnamed Candidate"}
                </h2>
                <p>{selected.role || "Role not specified"}</p>
              </div>
            </div>

            <div className="shortlisted-detail-list">
              <p>
                <span>Email</span>
                <strong>{selected.email || "Not provided"}</strong>
              </p>
              <p>
                <span>Education</span>
                <strong>{selected.education || "Not provided"}</strong>
              </p>
              <p>
                <span>Experience</span>
                <strong>{selected.experience || "Not specified"}</strong>
              </p>
              <p>
                <span>Location</span>
                <strong>
                  <MapPin size={14} /> {selected.location || "Not specified"}
                </strong>
              </p>
              <p>
                <span>Match Score</span>
                <strong>{Number(selected.score) || 0}%</strong>
              </p>
              <p>
                <span>Skills</span>
                <strong>{getSkills(selected)}</strong>
              </p>
            </div>

            <button
              type="button"
              className="shortlisted-remove-button modal-remove-button"
              onClick={() => removeCandidate(selected)}
            >
              <Trash2 size={15} /> Remove from Shortlist
            </button>
          </section>
        </div>
      )}
    </section>
  );
}

export default Shortlisted;
