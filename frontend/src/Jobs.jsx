
import { useState } from "react";
import "./RecruitmentPages.css";

const initialJobs = [
  {
    id: 1,
    title: "Software Engineer",
    department: "IT Department",
    location: "Pune",
    type: "Full-time",
    status: "Active",
  },
  {
    id: 2,
    title: "Data Analyst",
    department: "Analytics Department",
    location: "Pune",
    type: "Full-time",
    status: "Active",
  },
  {
    id: 3,
    title: "Project Manager",
    department: "Management Department",
    location: "Hybrid",
    type: "Full-time",
    status: "Closed",
  },
];

function Jobs() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");

  function addJob(event) {
    event.preventDefault();

    const newJob = {
      id: Date.now(),
      title: title.trim(),
      department: department.trim(),
      location: location.trim(),
      type: "Full-time",
      status: "Active",
    };

    setJobs((previousJobs) => [...previousJobs, newJob]);
    setTitle("");
    setDepartment("");
    setLocation("");
    setShowForm(false);
    setMessage("Job added successfully.");
  }

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.department} ${job.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="recruitment-page">
      <div className="page-header">
        <div>
          <h1>Jobs</h1>
          <p>Manage your recruitment openings in one place.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setShowForm(!showForm);
            setMessage("");
          }}
        >
          {showForm ? "Cancel" : "+ Add Job"}
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}

      {showForm && (
        <form className="data-form" onSubmit={addJob}>
          <h2>Create a Job Opening</h2>

          <label>Job Title</label>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Frontend Developer"
            required
          />

          <label>Department</label>
          <input
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            placeholder="e.g. IT Department"
            required
          />

          <label>Location</label>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Pune"
            required
          />

          <button className="primary-button" type="submit">
            Save Job
          </button>
        </form>
      )}

      <input
        className="search-input"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search jobs by title, department or location..."
      />

      <div className="data-grid">
        {filteredJobs.map((job) => (
          <article className="data-card" key={job.id}>
            <div className="card-top">
              <span className="large-icon">💼</span>
              <span
                className={
                  job.status === "Active"
                    ? "status-badge active"
                    : "status-badge closed"
                }
              >
                {job.status}
              </span>
            </div>

            <h2>{job.title}</h2>
            <p>{job.department}</p>
            <p>📍 {job.location}</p>
            <p>🕒 {job.type}</p>
          </article>
        ))}

        {filteredJobs.length === 0 && (
          <p className="empty-message">No matching jobs found.</p>
        )}
      </div>
    </div>
  );
}

export default Jobs;
