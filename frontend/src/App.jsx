import { useEffect, useState } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
  Upload,
  BriefcaseBusiness,
  CheckCircle,
  Plus,
  X,
  Mail,
  Play,
  Trophy,
} from "lucide-react";

import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  // Resume upload
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Dashboard statistics
  const [stats, setStats] = useState({
    candidates: 0,
    resumes: 0,
    jobs: 0,
    screening: 0,
  });

  // Jobs
  const [jobs, setJobs] = useState([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [creatingJob, setCreatingJob] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: "",
    description: "",
    required_skills: "",
    preferred_skills: "",
  });

  // Candidates
  const [candidates, setCandidates] = useState([]);

  // Resumes
  const [resumes, setResumes] = useState([]);

  // Screening
  const [selectedJobId, setSelectedJobId] = useState("");
  const [screeningResults, setScreeningResults] = useState([]);
  const [screeningJobTitle, setScreeningJobTitle] = useState("");
  const [runningScreening, setRunningScreening] = useState(false);

  // --------------------------------------------------
  // FETCH DASHBOARD STATS
  // --------------------------------------------------

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/dashboard/stats`
      );

      setStats(response.data);
    } catch (error) {
      console.error(
        "Failed to load dashboard stats:",
        error
      );
    }
  };

  // --------------------------------------------------
  // FETCH JOBS
  // --------------------------------------------------

  const fetchJobs = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/jobs/`
      );

      setJobs(response.data);
    } catch (error) {
      console.error(
        "Failed to load jobs:",
        error
      );
    }
  };

  // --------------------------------------------------
  // FETCH CANDIDATES
  // --------------------------------------------------

  const fetchCandidates = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/candidates/`
      );

      setCandidates(response.data);
    } catch (error) {
      console.error(
        "Failed to load candidates:",
        error
      );
    }
  };

  // --------------------------------------------------
  // FETCH RESUMES
  // --------------------------------------------------

  const fetchResumes = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/resumes/`
      );

      setResumes(response.data);
    } catch (error) {
      console.error(
        "Failed to fetch resumes:",
        error
      );
    }
  };

  // --------------------------------------------------
  // RUN SCREENING
  // --------------------------------------------------

  const runScreening = async () => {
    if (!selectedJobId) {
      alert("Please select a job first.");
      return;
    }

    try {
      setRunningScreening(true);

      const response = await axios.post(
        `${API_URL}/screening/${selectedJobId}`
      );

      setScreeningResults(
        response.data.results
      );

      setScreeningJobTitle(
        response.data.job_title
      );

      await fetchStats();

      alert(
        "Screening completed successfully."
      );
    } catch (error) {
      console.error(
        "Screening error:",
        error
      );

      alert("Screening failed.");
    } finally {
      setRunningScreening(false);
    }
  };

  // --------------------------------------------------
  // LOAD PREVIOUS SCREENING RESULTS
  // --------------------------------------------------

  const loadPreviousResults = async (jobId) => {
    if (!jobId) {
      setScreeningResults([]);
      setScreeningJobTitle("");
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/screening/${jobId}`
      );

      const formattedResults =
        response.data.results.map(
          (result) => ({
            ...result,

            matched_skills:
              typeof result.matched_skills ===
              "string"
                ? result.matched_skills
                    .split(",")
                    .map((skill) =>
                      skill.trim()
                    )
                    .filter(Boolean)
                : result.matched_skills || [],

            missing_skills:
              typeof result.missing_skills ===
              "string"
                ? result.missing_skills
                    .split(",")
                    .map((skill) =>
                      skill.trim()
                    )
                    .filter(Boolean)
                : result.missing_skills || [],
          })
        );

      setScreeningResults(
        formattedResults
      );

      setScreeningJobTitle(
        response.data.job_title
      );
    } catch (error) {
      console.error(
        "Failed to load screening results:",
        error
      );

      setScreeningResults([]);
      setScreeningJobTitle("");
    }
  };

  // --------------------------------------------------
  // INITIAL DATA LOAD
  // --------------------------------------------------

  useEffect(() => {
    fetchStats();
    fetchJobs();
    fetchCandidates();
    fetchResumes();
  }, []);

  // --------------------------------------------------
  // UPLOAD RESUME
  // --------------------------------------------------

  const uploadResume = async () => {
    if (!resumeFile) {
      alert("Please select a PDF resume first.");
      return;
    }

    const formData = new FormData();

    formData.append(
      "file",
      resumeFile
    );

    try {
      setUploading(true);

      const response = await axios.post(
        `${API_URL}/resumes/upload`,
        formData
      );

      setUploadResult(response.data);

      await fetchStats();
      await fetchCandidates();
      await fetchResumes();

      setResumeFile(null);
    } catch (error) {
      console.error(
        "Resume upload error:",
        error
      );

      alert("Resume upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // --------------------------------------------------
  // CREATE JOB
  // --------------------------------------------------

  const createJob = async (event) => {
    event.preventDefault();

    if (
      !jobForm.title.trim() ||
      !jobForm.description.trim() ||
      !jobForm.required_skills.trim()
    ) {
      alert(
        "Please fill Title, Description and Required Skills."
      );

      return;
    }

    try {
      setCreatingJob(true);

      await axios.post(
        `${API_URL}/jobs/`,
        {
          title: jobForm.title,
          description: jobForm.description,
          required_skills:
            jobForm.required_skills,
          preferred_skills:
            jobForm.preferred_skills,
        }
      );

      setJobForm({
        title: "",
        description: "",
        required_skills: "",
        preferred_skills: "",
      });

      setShowJobForm(false);

      await fetchJobs();
      await fetchStats();

      alert("Job created successfully.");
    } catch (error) {
      console.error(
        "Job creation error:",
        error
      );

      alert("Failed to create job.");
    } finally {
      setCreatingJob(false);
    }
  };

  // --------------------------------------------------
  // SCORE CLASS
  // --------------------------------------------------

  const getScoreClass = (score) => {
    if (score >= 70) {
      return "score-high";
    }

    if (score >= 40) {
      return "score-medium";
    }

    return "score-low";
  };

  // --------------------------------------------------
  // SIDEBAR MENU
  // --------------------------------------------------

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      id: "jobs",
      label: "Jobs",
      icon: <BriefcaseBusiness size={20} />,
    },
    {
      id: "resumes",
      label: "Resumes",
      icon: <FileText size={20} />,
    },
    {
      id: "candidates",
      label: "Candidates",
      icon: <Users size={20} />,
    },
    {
      id: "screening",
      label: "Screening",
      icon: <BarChart3 size={20} />,
    },
  ];

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">

          <div className="logo-icon">
            AI
          </div>

          <div>
            <h2>ATS</h2>
            <span>
              Resume Screening
            </span>
          </div>

        </div>

        <nav>

          {menuItems.map((item) => (

            <button
              key={item.id}
              className={
                activePage === item.id
                  ? "menu active"
                  : "menu"
              }
              onClick={() =>
                setActivePage(item.id)
              }
            >
              {item.icon}
              <span>
                {item.label}
              </span>
            </button>

          ))}

        </nav>

        <div className="sidebar-bottom">

          <div className="system-status">

            <CheckCircle size={18} />

            <div>
              <strong>
                System Online
              </strong>

              <span>
                FastAPI connected
              </span>
            </div>

          </div>

        </div>

      </aside>

      {/* MAIN */}

      <main className="main">

        {/* TOPBAR */}

        <header className="topbar">

          <div>

            <h1>
              {activePage ===
              "dashboard"
                ? "Dashboard"
                : activePage
                    .charAt(0)
                    .toUpperCase() +
                  activePage.slice(1)}
            </h1>

            <p>
              AI-Powered Resume Screening System
            </p>

          </div>

          <div className="topbar-right">

            <span className="status-dot"></span>

            Backend Online

          </div>

        </header>

        {/* ================================================= */}
        {/* DASHBOARD */}
        {/* ================================================= */}

        {activePage === "dashboard" && (

          <section className="content">

            <div className="welcome-card">

              <div>

                <span className="eyebrow">
                  SMART RECRUITMENT
                </span>

                <h2>
                  Find the right candidate faster.
                </h2>

                <p>
                  Upload resumes, create job
                  descriptions and evaluate
                  candidates using automated
                  ATS scoring.
                </p>

              </div>

              <div className="welcome-icon">
                <BarChart3 size={55} />
              </div>

            </div>

            {/* STATS */}

            <div className="stats-grid">

              <div className="stat-card">

                <div className="stat-icon">
                  <BriefcaseBusiness />
                </div>

                <div>
                  <span>
                    Active Jobs
                  </span>

                  <strong>
                    {stats.jobs}
                  </strong>
                </div>

              </div>

              <div className="stat-card">

                <div className="stat-icon">
                  <Users />
                </div>

                <div>
                  <span>
                    Candidates
                  </span>

                  <strong>
                    {stats.candidates}
                  </strong>
                </div>

              </div>

              <div className="stat-card">

                <div className="stat-icon">
                  <FileText />
                </div>

                <div>
                  <span>
                    Resumes
                  </span>

                  <strong>
                    {stats.resumes}
                  </strong>
                </div>

              </div>

              <div className="stat-card">

                <div className="stat-icon">
                  <BarChart3 />
                </div>

                <div>
                  <span>
                    Screened
                  </span>

                  <strong>
                    {stats.screening}
                  </strong>
                </div>

              </div>

            </div>

            {/* DASHBOARD GRID */}

            <div className="dashboard-grid">

              {/* UPLOAD */}

              <div className="panel">

                <div className="panel-header">

                  <div>

                    <h3>
                      Upload Resume
                    </h3>

                    <p>
                      Upload a PDF for AI-based analysis
                    </p>

                  </div>

                  <Upload size={22} />

                </div>

                <label className="upload-box">

                  <Upload size={35} />

                  <strong>
                    {resumeFile
                      ? resumeFile.name
                      : "Choose a PDF resume"}
                  </strong>

                  <span>
                    PDF files only
                  </span>

                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) =>
                      setResumeFile(
                        e.target.files[0]
                      )
                    }
                  />

                </label>

                <button
                  className="primary-button"
                  onClick={uploadResume}
                  disabled={uploading}
                >
                  {uploading
                    ? "Uploading..."
                    : "Upload Resume"}
                </button>

                {uploadResult && (

                  <div className="success-box">

                    <CheckCircle size={20} />

                    <div>

                      <strong>
                        Resume processed successfully
                      </strong>

                      <p>
                        Candidate:{" "}
                        {uploadResult.candidate_name ||
                          "Not detected"}
                      </p>

                      <p>
                        Skills:{" "}
                        {uploadResult
                          .extracted_skills
                          ?.length
                          ? uploadResult.extracted_skills.join(
                              ", "
                            )
                          : "None detected"}
                      </p>

                    </div>

                  </div>

                )}

              </div>

              {/* PIPELINE */}

              <div className="panel">

                <div className="panel-header">

                  <div>

                    <h3>
                      How ATS Works
                    </h3>

                    <p>
                      Current screening pipeline
                    </p>

                  </div>

                </div>

                <div className="pipeline">

                  <div className="pipeline-step">

                    <span>01</span>

                    <div>

                      <strong>
                        Upload Resume
                      </strong>

                      <p>
                        PDF resume is uploaded
                        to the backend.
                      </p>

                    </div>

                  </div>

                  <div className="pipeline-step">

                    <span>02</span>

                    <div>

                      <strong>
                        Extract Information
                      </strong>

                      <p>
                        Text, candidate details
                        and skills are extracted.
                      </p>

                    </div>

                  </div>

                  <div className="pipeline-step">

                    <span>03</span>

                    <div>

                      <strong>
                        AI Screening
                      </strong>

                      <p>
                        Skills and job-description
                        similarity are calculated.
                      </p>

                    </div>

                  </div>

                  <div className="pipeline-step">

                    <span>04</span>

                    <div>

                      <strong>
                        Candidate Ranking
                      </strong>

                      <p>
                        Applicants can be compared
                        using ATS scores.
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </section>

        )}

        {/* ================================================= */}
        {/* JOBS */}
        {/* ================================================= */}

        {activePage === "jobs" && (

          <section className="content">

            <div className="page-header">

              <div>

                <h2>
                  Job Descriptions
                </h2>

                <p>
                  Create and manage job
                  requirements for ATS screening.
                </p>

              </div>

              <button
                className="primary-button"
                onClick={() =>
                  setShowJobForm(true)
                }
              >
                <Plus size={18} />
                Create Job
              </button>

            </div>

            {/* CREATE JOB FORM */}

            {showJobForm && (

              <div className="panel">

                <div className="panel-header">

                  <div>

                    <h3>
                      Create New Job
                    </h3>

                    <p>
                      Enter the job requirements below.
                    </p>

                  </div>

                  <button
                    className="icon-button"
                    onClick={() =>
                      setShowJobForm(false)
                    }
                  >
                    <X size={20} />
                  </button>

                </div>

                <form
                  onSubmit={createJob}
                  className="job-form"
                >

                  <label>

                    Job Title

                    <input
                      type="text"
                      placeholder="Example: Python Backend Developer"
                      value={jobForm.title}
                      onChange={(e) =>
                        setJobForm({
                          ...jobForm,
                          title: e.target.value,
                        })
                      }
                    />

                  </label>

                  <label>

                    Job Description

                    <textarea
                      placeholder="Describe the responsibilities and requirements..."
                      value={jobForm.description}
                      onChange={(e) =>
                        setJobForm({
                          ...jobForm,
                          description:
                            e.target.value,
                        })
                      }
                    />

                  </label>

                  <label>

                    Required Skills

                    <input
                      type="text"
                      placeholder="Python, FastAPI, SQL, Git"
                      value={
                        jobForm.required_skills
                      }
                      onChange={(e) =>
                        setJobForm({
                          ...jobForm,
                          required_skills:
                            e.target.value,
                        })
                      }
                    />

                  </label>

                  <label>

                    Preferred Skills

                    <input
                      type="text"
                      placeholder="Docker, AWS, Django"
                      value={
                        jobForm.preferred_skills
                      }
                      onChange={(e) =>
                        setJobForm({
                          ...jobForm,
                          preferred_skills:
                            e.target.value,
                        })
                      }
                    />

                  </label>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={creatingJob}
                  >
                    {creatingJob
                      ? "Creating..."
                      : "Create Job"}
                  </button>

                </form>

              </div>

            )}

            {/* JOB CARDS */}

            <div className="jobs-grid">

              {jobs.length === 0 ? (

                <div className="empty-page">

                  <BriefcaseBusiness size={45} />

                  <h2>
                    No Jobs Found
                  </h2>

                  <p>
                    Create your first job description.
                  </p>

                </div>

              ) : (

                jobs.map((job) => (

                  <div
                    className="job-card"
                    key={job.id}
                  >

                    <div className="job-card-header">

                      <div className="job-icon">
                        <BriefcaseBusiness size={22} />
                      </div>

                      <div>

                        <h3>
                          {job.title}
                        </h3>

                        <span>
                          Job ID: #{job.id}
                        </span>

                      </div>

                    </div>

                    <p className="job-description">
                      {job.description}
                    </p>

                    <div className="job-section">

                      <strong>
                        Required Skills
                      </strong>

                      <div className="skill-list">

                        {job.required_skills
                          ?.split(",")
                          .map((skill) => (

                            <span key={skill}>
                              {skill.trim()}
                            </span>

                          ))}

                      </div>

                    </div>

                    {job.preferred_skills && (

                      <div className="job-section">

                        <strong>
                          Preferred Skills
                        </strong>

                        <div className="skill-list">

                          {job.preferred_skills
                            .split(",")
                            .map((skill) => (

                              <span key={skill}>
                                {skill.trim()}
                              </span>

                            ))}

                        </div>

                      </div>

                    )}

                  </div>

                ))

              )}

            </div>

          </section>

        )}

        {/* ================================================= */}
        {/* RESUMES */}
        {/* ================================================= */}

        {activePage === "resumes" && (

          <section className="content">

            <div className="page-header">

              <div>

                <h2>
                  Resumes
                </h2>

                <p>
                  View all resumes uploaded
                  to the ATS system.
                </p>

              </div>

              <div className="candidate-count">

                <FileText size={18} />

                {resumes.length} Resumes

              </div>

            </div>

            {resumes.length === 0 ? (

              <div className="empty-page">

                <FileText size={45} />

                <h2>
                  No Resumes Found
                </h2>

                <p>
                  Upload a resume from the
                  Dashboard to see it here.
                </p>

              </div>

            ) : (

              <div className="candidates-grid">

                {resumes.map((resume) => (

                  <div
                    className="candidate-card"
                    key={resume.id}
                  >

                    <div className="candidate-avatar">

                      <FileText size={24} />

                    </div>

                    <div className="candidate-info">

                      <h3>
                        {resume.candidate_name ||
                          "Name Not Detected"}
                      </h3>

                      <div className="candidate-detail">

                        <Users size={16} />

                        <span>
                          Candidate #
                          {resume.candidate_id}
                        </span>

                      </div>

                      <div className="candidate-detail">

                        <Mail size={16} />

                        <span>
                          {resume.candidate_email ||
                            "Email Not Detected"}
                        </span>

                      </div>

                      <div className="candidate-detail">

                        <FileText size={16} />

                        <span>
                          Resume #{resume.id}
                        </span>

                      </div>

                      <div className="candidate-detail">

                        <span>
                          <strong>
                            File:
                          </strong>{" "}
                          {resume.file_path
                            ? resume.file_path
                                .split("\\")
                                .pop()
                            : "Unknown"}
                        </span>

                      </div>

                    </div>

                    <div className="candidate-id">
                      #{resume.id}
                    </div>

                  </div>

                ))}

              </div>

            )}

          </section>

        )}

        {/* ================================================= */}
        {/* CANDIDATES */}
        {/* ================================================= */}

        {activePage === "candidates" && (

          <section className="content">

            <div className="page-header">

              <div>

                <h2>
                  Candidates
                </h2>

                <p>
                  View candidates extracted
                  from uploaded resumes.
                </p>

              </div>

              <div className="candidate-count">

                <Users size={18} />

                {candidates.length} Candidates

              </div>

            </div>

            <div className="candidates-grid">

              {candidates.length === 0 ? (

                <div className="empty-page">

                  <Users size={45} />

                  <h2>
                    No Candidates Found
                  </h2>

                  <p>
                    Upload a resume to add a candidate.
                  </p>

                </div>

              ) : (

                candidates.map((candidate) => (

                  <div
                    className="candidate-card"
                    key={candidate.id}
                  >

                    <div className="candidate-avatar">

                      {candidate.name
                        ? candidate.name
                            .charAt(0)
                            .toUpperCase()
                        : "?"}

                    </div>

                    <div className="candidate-info">

                      <h3>
                        {candidate.name ||
                          "Name Not Detected"}
                      </h3>

                      <div className="candidate-detail">

                        <Mail size={16} />

                        <span>
                          {candidate.email ||
                            "Email Not Detected"}
                        </span>

                      </div>

                      <div className="candidate-detail">

                        <FileText size={16} />

                        <span>
                          Resume #
                          {candidate.resume_id ||
                            "N/A"}
                        </span>

                      </div>

                    </div>

                    <div className="candidate-id">

                      #{candidate.id}

                    </div>

                  </div>

                ))

              )}

            </div>

          </section>

        )}

        {/* ================================================= */}
        {/* SCREENING */}
        {/* ================================================= */}

        {activePage === "screening" && (

          <section className="content">

            <div className="page-header">

              <div>

                <h2>
                  AI Resume Screening
                </h2>

                <p>
                  Match candidates against
                  a selected job and rank them
                  using ATS scoring.
                </p>

              </div>

            </div>

            {/* SCREENING CONTROL */}

            <div className="panel screening-control">

              <div className="panel-header">

                <div>

                  <h3>
                    Select Job
                  </h3>

                  <p>
                    Choose a job description
                    to screen all candidates.
                  </p>

                </div>

                <BarChart3 size={22} />

              </div>

              <div className="screening-actions">

                <select
                  value={selectedJobId}
                  onChange={(e) => {

                    const jobId =
                      e.target.value;

                    setSelectedJobId(jobId);

                    loadPreviousResults(
                      jobId
                    );

                  }}
                >

                  <option value="">
                    Select a job
                  </option>

                  {jobs.map((job) => (

                    <option
                      key={job.id}
                      value={job.id}
                    >
                      #{job.id} - {job.title}
                    </option>

                  ))}

                </select>

                <button
                  className="primary-button"
                  onClick={runScreening}
                  disabled={
                    runningScreening ||
                    !selectedJobId
                  }
                >

                  <Play size={18} />

                  {runningScreening
                    ? "Screening..."
                    : "Run Screening"}

                </button>

              </div>

            </div>

            {/* SCREENING RESULTS */}

            {screeningResults.length > 0 && (

              <>

                {/* SUMMARY */}

                <div className="screening-summary">

                  <div className="summary-card">

                    <Trophy size={22} />

                    <div>

                      <span>
                        Top Candidate
                      </span>

                      <strong>
                        {screeningResults[0]
                          .candidate_name ||
                          "Name Not Detected"}
                      </strong>

                    </div>

                  </div>

                  <div className="summary-card">

                    <Users size={22} />

                    <div>

                      <span>
                        Candidates Screened
                      </span>

                      <strong>
                        {screeningResults.length}
                      </strong>

                    </div>

                  </div>

                  <div className="summary-card">

                    <BarChart3 size={22} />

                    <div>

                      <span>
                        Job
                      </span>

                      <strong>
                        {screeningJobTitle}
                      </strong>

                    </div>

                  </div>

                </div>

                {/* TABLE */}

                <div className="panel">

                  <div className="panel-header">

                    <div>

                      <h3>
                        Candidate Ranking
                      </h3>

                      <p>
                        Results sorted by ATS score
                      </p>

                    </div>

                  </div>

                  <div className="screening-table-wrapper">

                    <table className="screening-table">

                      <thead>

                        <tr>

                          <th>
                            Rank
                          </th>

                          <th>
                            Candidate
                          </th>

                          <th>
                            ATS Score
                          </th>

                          <th>
                            Skill Score
                          </th>

                          <th>
                            Similarity
                          </th>

                          <th>
                            Matched Skills
                          </th>

                          <th>
                            Missing Skills
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {screeningResults.map(
                          (result, index) => (

                            <tr
                              key={
                                result.candidate_id
                              }
                            >

                              <td>

                                <strong>
                                  #{index + 1}
                                </strong>

                              </td>

                              <td>

                                <div className="table-candidate">

                                  <strong>
                                    {result
                                      .candidate_name ||
                                      "Name Not Detected"}
                                  </strong>

                                  <span>
                                    {result
                                      .candidate_email ||
                                      "Email Not Detected"}
                                  </span>

                                </div>

                              </td>

                              <td>

                                <span
                                  className={`score-badge ${getScoreClass(
                                    result.score
                                  )}`}
                                >

                                  {result.score}%

                                </span>

                              </td>

                              <td>
                                {result.skill_score ??
                                  "-"}
                                %
                              </td>

                              <td>
                                {result.similarity_score ??
                                  "-"}
                                %
                              </td>

                              <td>

                                <div className="table-skills matched">

                                  {result
                                    .matched_skills
                                    ?.length ? (

                                    result.matched_skills.map(
                                      (skill) => (

                                        <span
                                          key={skill}
                                        >
                                          {skill}
                                        </span>

                                      )
                                    )

                                  ) : (

                                    "None"

                                  )}

                                </div>

                              </td>

                              <td>

                                <div className="table-skills missing">

                                  {result
                                    .missing_skills
                                    ?.length ? (

                                    result.missing_skills.map(
                                      (skill) => (

                                        <span
                                          key={skill}
                                        >
                                          {skill}
                                        </span>

                                      )
                                    )

                                  ) : (

                                    "None"

                                  )}

                                </div>

                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                </div>

              </>

            )}

            {/* EMPTY SCREENING */}

            {!screeningResults.length && (

              <div className="empty-page">

                <BarChart3 size={45} />

                <h2>
                  No Screening Results
                </h2>

                <p>
                  Select a job and click
                  "Run Screening" to rank
                  your candidates.
                </p>

              </div>

            )}

          </section>

        )}

      </main>

    </div>
  );
}

export default App;