
import { useState, useEffect } from "react";
import { fetchResumes, fetchSkillGap } from "../api";

function SkillGap() {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState("");
  const [analysis, setAnalysis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResumes() {
      try {
        setLoading(true);
        setError("");

        const data = await fetchResumes();
        setResumes(data);

        if (data.length > 0) {
          setSelectedResume(data[0].resume_id);
        }
      } catch (err) {
        setError(err.message || "Unable to load resumes.");
        setLoading(false);
      }
    }

    loadResumes();
  }, []);

  useEffect(() => {
    if (!selectedResume) return;

    async function loadAnalysis() {
      try {
        setLoading(true);
        setError("");

        const data = await fetchSkillGap(selectedResume);
        setAnalysis(data);
      } catch (err) {
        setError(err.message || "Unable to load skill-gap analysis.");
        setAnalysis([]);
      } finally {
        setLoading(false);
      }
    }

    loadAnalysis();
  }, [selectedResume]);

  const currentAnalysis = analysis[0];

  const matchedSkills = currentAnalysis?.matched_skills
    ? currentAnalysis.matched_skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];

  const missingSkills = currentAnalysis?.missing_skills
    ? currentAnalysis.missing_skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];

  return (
    <div className="skill-gap-page">

      <div className="page-header">
        <h1>📊 Skill Gap</h1>
        <p>
          Understand your current skills and identify skills you need to improve.
        </p>
      </div>

      <div className="dashboard-card">
        <h2>Select Resume</h2>
        <select
          value={selectedResume}
          onChange={(e) => setSelectedResume(e.target.value)}
          disabled={resumes.length === 0}
        >
          {resumes.map((resume) => (
            <option key={resume.resume_id} value={resume.resume_id}>
              {resume.name} ({resume.resume_id}) - {resume.target_role}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading skill-gap analysis...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && !currentAnalysis && (
        <div className="dashboard-card">
          <h2>No Skill-Gap Analysis Available</h2>
          <p>
            No analysis record was found for this resume. Please select another
            resume with an available analysis.
          </p>
        </div>
      )}

      {!loading && !error && currentAnalysis && (
        <>
          <div className="stats-container">
            <div className="stat-card">
              <h3>Skills Matched</h3>
              <h2>{matchedSkills.length}</h2>
              <p>Matched skills</p>
            </div>

            <div className="stat-card">
              <h3>Skills to Improve</h3>
              <h2>{missingSkills.length}</h2>
              <p>Missing skills</p>
            </div>

            <div className="stat-card">
              <h3>Job Match</h3>
              <h2>{currentAnalysis.match_percentage}%</h2>
              <p>Match percentage</p>
            </div>

            <div className="stat-card">
              <h3>Resume ID</h3>
              <h2>{currentAnalysis.resume_id}</h2>
              <p>Selected resume</p>
            </div>
          </div>

          <div className="dashboard-card">
            <h2>💪 Matched Skills</h2>

            {matchedSkills.length > 0 ? (
              <div className="required-skills">
                {matchedSkills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>
            ) : (
              <p>No matched skills listed.</p>
            )}
          </div>

          <div className="dashboard-card">
            <h2>⚠️ Skills to Improve</h2>

            {missingSkills.length > 0 ? (
              <div className="required-skills">
                {missingSkills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>
            ) : (
              <p>No missing skills listed.</p>
            )}
          </div>

          <div className="ai-suggestion">
            <h2>💡 AI Skill Recommendation</h2>
            <p>
              {currentAnalysis.recommendation ||
                "No recommendation available for this resume."}
            </p>
            <p>
              Analysis Job ID: {currentAnalysis.job_id}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default SkillGap;
