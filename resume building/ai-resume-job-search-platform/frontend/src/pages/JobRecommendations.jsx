
import { useState, useEffect, useCallback } from "react";
import { fetchJobs, fetchSkills } from "../api";

function JobRecommendations() {
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [skill, setSkill] = useState("");
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { limit: 100 };

      if (keyword.trim()) params.keyword = keyword.trim();
      if (location) params.location = location;
      if (skill) params.skill = skill;

      const data = await fetchJobs(params);
      setJobs(data);
    } catch (err) {
      setError(err.message || "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [keyword, location, skill]);

  useEffect(() => {
    loadJobs();

    fetchSkills()
      .then(setSkills)
      .catch(() => setSkills([]));
  }, [loadJobs]);

  const toggleSave = (jobId) => {
    setSavedJobs((previous) => {
      const updated = new Set(previous);

      if (updated.has(jobId)) {
        updated.delete(jobId);
      } else {
        updated.add(jobId);
      }

      return updated;
    });
  };

  return (
    <div className="job-recommendations-page">

      <div className="page-header">
        <h1>💼 Job Recommendations</h1>
        <p>Find jobs that match your skills and resume.</p>
      </div>

      {/* Search and Filters */}
      <div className="job-search-card">

        <input
          type="text"
          placeholder="🔍 Search job title or company"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="">All Locations</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Bengaluru">Bengaluru</option>
          <option value="Mysore">Mysore</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Chennai">Chennai</option>
          <option value="Mumbai">Mumbai</option>
        </select>

        <select
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
        >
          <option value="">All Skills</option>
          {skills.map((item) => (
            <option key={item.skill_id} value={item.skill}>
              {item.skill}
            </option>
          ))}
        </select>

        <button onClick={loadJobs}>
          Search Jobs
        </button>

      </div>

      {/* Job Summary */}
      <div className="stats-container">

        <div className="stat-card">
          <h3>Jobs Found</h3>
          <h2>{jobs.length}</h2>
          <p>Database results</p>
        </div>

        <div className="stat-card">
          <h3>High Matches</h3>
          <h2>—</h2>
          <p>Match score unavailable</p>
        </div>

        <div className="stat-card">
          <h3>Saved Jobs</h3>
          <h2>{savedJobs.size}</h2>
          <p>Saved in this session</p>
        </div>

        <div className="stat-card">
          <h3>Top Match</h3>
          <h2>—</h2>
          <p>Match score unavailable</p>
        </div>

      </div>

      {/* Job Listings */}
      <div className="jobs-list">

        {loading && <p>Loading jobs...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && jobs.length === 0 && (
          <p>No jobs found. Try different search filters.</p>
        )}

        {!loading && !error && jobs.map((job) => {
          const requiredSkills = job.required_skills
            ? job.required_skills.split(",").map((item) => item.trim())
            : [];

          return (
            <div className="job-card" key={job.job_id}>

              <div className="job-card-header">
                <div>
                  <h2>{job.job_title}</h2>
                  <p>{job.company}</p>
                </div>

                <span className="match-badge">
                  Match score unavailable
                </span>
              </div>

              <div className="job-details">
                <span>📍 {job.location || "Location not specified"}</span>
                <span>💼 {job.experience || "Experience not specified"}</span>
                <span>
                  Salary: {job.salary_lpa ? `${job.salary_lpa} LPA` : "Not specified"}
                </span>
              </div>

              <p className="job-description">
                Required skills and experience for this position.
              </p>

              <div className="required-skills">
                {requiredSkills.map((item, index) => (
                  <span key={`${job.job_id}-${index}`}>
                    {item}
                  </span>
                ))}
              </div>

              <div className="job-actions">
                <button
                  className="save-button"
                  onClick={() => toggleSave(job.job_id)}
                >
                  {savedJobs.has(job.job_id) ? "★ Saved" : "☆ Save Job"}
                </button>

                <button
                  className="apply-button"
                  disabled
                  title="Application link is not available in the database"
                >
                  Apply link unavailable
                </button>
              </div>

            </div>
          );
        })}

      </div>

      {/* Recommendation Information */}
      <div className="ai-suggestion">
        <h2>💡 Job Search Information</h2>
        <p>
          Job listings are retrieved directly from your database.
          Job match scores and application links are not currently
          available in the backend.
        </p>
      </div>

    </div>
  );
}

export default JobRecommendations;
