import { useState, useEffect } from "react";
import { fetchJobs, fetchSkillGap } from "../api";
function Dashboard() {
  const [jobs, setJobs] = useState([]);
const [analysis, setAnalysis] = useState([]);

useEffect(() => {
  fetchJobs({ limit: 100 })
    .then(setJobs)
    .catch((error) => console.error("Jobs loading error:", error));

  fetchSkillGap("R004")
    .then(setAnalysis)
    .catch((error) => console.error("Skill gap loading error:", error));
}, []);

const currentAnalysis = analysis[0];

const matchedSkills = currentAnalysis?.matched_skills
  ? currentAnalysis.matched_skills.split(",").map((skill) => skill.trim())
  : [];

const missingSkills = currentAnalysis?.missing_skills
  ? currentAnalysis.missing_skills.split(",").map((skill) => skill.trim())
  : [];
  return (
    <div className="dashboard">

      <div className="welcome-section">
        <h1>Welcome back! 👋</h1>
        <p>Manage your resume and find the right job with AI.</p>
      </div>

      <div className="stats-container">

        <div className="stat-card">
          <h3>Resume Score</h3>
          <h2>82/100</h2>
          <p>Good</p>
        </div>

        <div className="stat-card">
          <h3>Jobs Found</h3>
          <h2>{jobs.length}</h2>
<p>Jobs from database</p>
        </div>

        <div className="stat-card">
          <h3>Job Match</h3>
          <h2>{currentAnalysis ? `${currentAnalysis.match_percentage}%` : "—"}</h2>
<p>Resume match</p>
        </div>

        <div className="stat-card">
          <h3>Skills Matched</h3>
          <h2>{currentAnalysis ? matchedSkills.length : "—"}</h2>
<p>Matched skills</p>
        </div>

      </div>

      <div className="dashboard-card">
        <h2>🤖 Resume Analysis</h2>

        <div className="analysis-content">
          <div>
            <h1>82%</h1>
            <p>Resume Score</p>
          </div>

          <div>
            <h3>Strong Skills</h3>
           <p>{matchedSkills.join(" • ") || "No data available"}</p>
          </div>

          <div>
            <h3>Missing Skills</h3>
            <p>{missingSkills.join(" • ") || "No data available"}</p>
          </div>
        </div>

        <button>View Full Analysis →</button>
      </div>

      <div className="dashboard-card">
        <h2>📊 Skill Gap</h2>

        <div className="skill">
          <span>Python</span>
          <div className="progress">
            <div style={{ width: "90%" }}></div>
          </div>
          <span>90%</span>
        </div>

        <div className="skill">
          <span>SQL</span>
          <div className="progress">
            <div style={{ width: "85%" }}></div>
          </div>
          <span>85%</span>
        </div>

        <div className="skill">
          <span>Power BI</span>
          <div className="progress">
            <div style={{ width: "75%" }}></div>
          </div>
          <span>75%</span>
        </div>

        <div className="skill">
          <span>Tableau</span>
          <div className="progress">
            <div style={{ width: "40%" }}></div>
          </div>
          <span>40%</span>
        </div>
      </div>

      <div className="dashboard-card">
        <h2>💼 Recommended Jobs</h2>

               {jobs.slice(0, 2).map((job) => (
          <div className="job-item" key={job.job_id}>
            <div>
              <h3>{job.job_title}</h3>
              <p>{job.company} • {job.location}</p>
              <small>{job.experience}</small>
            </div>

            <strong>
              {job.salary_lpa ? `${job.salary_lpa} LPA` : "Salary unavailable"}
            </strong>

            <button disabled>Apply unavailable</button>
          </div>
        ))}
      </div>

      <div className="ai-suggestion">
        <h2>💡 AI Career Suggestion</h2>
        <p>
          Improve Tableau and Statistics to increase your Data Analyst
          job match score.
        </p>
      </div>

    </div>
  );
}

export default Dashboard;