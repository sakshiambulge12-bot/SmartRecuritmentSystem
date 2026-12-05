
import { useMemo, useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  Search,
  Download,
  Trash2,
  CheckCircle,
  Clock,
  HardDrive,
  X,
} from "lucide-react";
import "./RecruitmentPages.css";

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileFormat(name) {
  return name.split(".").pop().toUpperCase();
}

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  function handleFiles(fileList) {
    const selectedFiles = Array.from(fileList || []);
    const validExtensions = /\.(pdf|doc|docx)$/i;

    const validFiles = selectedFiles.filter((file) =>
      validExtensions.test(file.name)
    );

    const rejectedCount = selectedFiles.length - validFiles.length;
    const newResumes = [];

    setResumes((previous) => {
      validFiles.forEach((file) => {
        const duplicate = previous.some(
          (resume) =>
            resume.name === file.name &&
            resume.sizeBytes === file.size &&
            resume.lastModified === file.lastModified
        );

        const duplicateInSelection = newResumes.some(
          (resume) =>
            resume.name === file.name &&
            resume.sizeBytes === file.size &&
            resume.lastModified === file.lastModified
        );

        if (!duplicate && !duplicateInSelection) {
          newResumes.push({
            id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID?.() || Math.random()}`,
            name: file.name,
            size: formatFileSize(file.size),
            sizeBytes: file.size,
            lastModified: file.lastModified,
            format: getFileFormat(file.name),
            file,
            status: "Pending",
          });
        }
      });

      return [...previous, ...newResumes];
    });

    if (rejectedCount > 0) {
      setMessage(
        `${rejectedCount} unsupported file(s) skipped. Please select PDF or Word documents.`
      );
    } else if (newResumes.length < validFiles.length) {
      setMessage("Duplicate files were skipped.");
    } else if (newResumes.length > 0) {
      setMessage(
        `${newResumes.length} resume${newResumes.length === 1 ? "" : "s"} uploaded successfully.`
      );
    } else {
      setMessage("Please select PDF or Word files.");
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileInput(event) {
    handleFiles(event.target.files);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  function removeResume(id) {
    setResumes((previous) =>
      previous.filter((resume) => resume.id !== id)
    );
    setMessage("Resume removed from the library.");
  }

  function downloadResume(resume) {
    const url = URL.createObjectURL(resume.file);
    const link = document.createElement("a");

    link.href = url;
    link.download = resume.name;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function markPendingScreening(resume) {
    setResumes((previous) =>
      previous.map((item) =>
        item.id === resume.id
          ? { ...item, status: "Ready for Screening" }
          : item
      )
    );

    setMessage(
      `${resume.name} is marked as ready. Actual AI screening is not connected yet.`
    );
  }

  const filteredResumes = useMemo(() => {
    const term = search.trim().toLowerCase();

    return resumes.filter((resume) => {
      const matchesSearch =
        resume.name.toLowerCase().includes(term) ||
        resume.format.toLowerCase().includes(term);

      const matchesFilter =
        filter === "All" ||
        (filter === "PDF" && resume.format === "PDF") ||
        (filter === "Word" && ["DOC", "DOCX"].includes(resume.format)) ||
        (filter === "Pending" && resume.status === "Pending") ||
        (filter === "Ready" && resume.status === "Ready for Screening");

      return matchesSearch && matchesFilter;
    });
  }, [resumes, search, filter]);

  const totalSize = resumes.reduce(
    (total, resume) => total + resume.sizeBytes,
    0
  );

  const pendingCount = resumes.filter(
    (resume) => resume.status === "Pending"
  ).length;

  const readyCount = resumes.filter(
    (resume) => resume.status === "Ready for Screening"
  ).length;

  return (
    <section className="recruitment-page resume-page">
      <header className="page-header resume-page-header">
        <div>
          <span className="page-eyebrow">DOCUMENT MANAGEMENT</span>
          <h1>Resumes</h1>
          <p>Upload, organize and prepare candidate resumes for screening.</p>
        </div>

        <span className="resume-count-badge">
          {resumes.length} {resumes.length === 1 ? "File" : "Files"}
        </span>
      </header>

      <div className="resume-stats-grid">
        <article className="resume-stat-card">
          <span className="resume-stat-icon">
            <FileText size={22} />
          </span>
          <div>
            <p>Total Resumes</p>
            <h2>{resumes.length}</h2>
          </div>
        </article>

        <article className="resume-stat-card">
          <span className="resume-stat-icon">
            <Clock size={22} />
          </span>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </article>

        <article className="resume-stat-card">
          <span className="resume-stat-icon">
            <CheckCircle size={22} />
          </span>
          <div>
            <p>Ready for Screening</p>
            <h2>{readyCount}</h2>
          </div>
        </article>

        <article className="resume-stat-card">
          <span className="resume-stat-icon">
            <HardDrive size={22} />
          </span>
          <div>
            <p>Total File Size</p>
            <h2>{formatFileSize(totalSize)}</h2>
          </div>
        </article>
      </div>

      <section
        className={`resume-upload-zone ${isDragging ? "dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
      >
        <div className="resume-upload-icon">
          <UploadCloud size={34} />
        </div>

        <h2>Upload Candidate Resumes</h2>
        <p>Drag and drop files here, or browse your computer.</p>
        <span className="resume-supported-formats">
          Supported formats: PDF, DOC and DOCX
        </span>

        <button
          type="button"
          className="resume-upload-button"
          onClick={() => fileInputRef.current?.click()}
        >
          + Choose Files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          multiple
          onChange={handleFileInput}
          hidden
        />

        <p className="resume-upload-note">
          Files are kept in this page's browser session. They are not sent to a
          server.
        </p>
      </section>

      {message && (
        <div className="resume-message" role="status">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <section className="resume-library">
        <div className="resume-library-header">
          <div>
            <h2>Resume Library</h2>
            <p>Manage your selected candidate documents.</p>
          </div>
          <span>{filteredResumes.length} results</span>
        </div>

        <div className="resume-toolbar">
          <div className="resume-search-wrapper">
            <Search size={18} />
            <input
              type="search"
              className="resume-search"
              placeholder="Search by file name or format..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search resumes"
            />
          </div>

          <select
            className="resume-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter resumes"
          >
            <option value="All">All Files</option>
            <option value="PDF">PDF</option>
            <option value="Word">Word Documents</option>
            <option value="Pending">Pending</option>
            <option value="Ready">Ready for Screening</option>
          </select>
        </div>

        {filteredResumes.length > 0 ? (
          <div className="resume-list">
            {filteredResumes.map((resume) => (
              <article className="resume-file-card" key={resume.id}>
                <div
                  className={`resume-file-icon ${resume.format.toLowerCase()}`}
                >
                  {resume.format === "PDF" ? "PDF" : "DOC"}
                </div>

                <div className="resume-file-details">
                  <h3 title={resume.name}>{resume.name}</h3>
                  <p>
                    {resume.format} · {resume.size}
                  </p>
                  <span
                    className={`resume-status ${
                      resume.status === "Ready for Screening" ? "ready" : ""
                    }`}
                  >
                    {resume.status}
                  </span>
                </div>

                <div className="resume-file-actions">
                  <button
                    type="button"
                    className="resume-action-button"
                    onClick={() => downloadResume(resume)}
                    title="Download original file"
                  >
                    <Download size={15} />
                    Download
                  </button>

                  {resume.status === "Pending" && (
                    <button
                      type="button"
                      className="resume-action-button prepare"
                      onClick={() => markPendingScreening(resume)}
                    >
                      <CheckCircle size={15} />
                      Mark Ready
                    </button>
                  )}

                  <button
                    type="button"
                    className="resume-action-button remove"
                    onClick={() => removeResume(resume.id)}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="resume-empty-state">
            <span>
              <FileText size={32} />
            </span>
            <h3>
              {resumes.length ? "No matching resumes" : "No resumes yet"}
            </h3>
            <p>
              {resumes.length
                ? "Try a different search term or filter."
                : "Choose PDF or Word files to start building your resume library."}
            </p>

            {resumes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>
    </section>
  );
}
