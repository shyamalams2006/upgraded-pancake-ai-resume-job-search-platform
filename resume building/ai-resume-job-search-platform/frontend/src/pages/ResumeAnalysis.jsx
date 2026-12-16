
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchJobs, compareResumeWithJob } from '../api';

function ResumeAnalysis() {
  const location = useLocation();
  const navigate = useNavigate();

  const analysis = location.state?.analysis;
  const fileName = location.state?.fileName;

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');

  const extractedSkills = analysis?.extracted_skills || [];

  // Generate skill-based job recommendations
  const recommendedJobs = jobs
    .map((job) => {
      const requiredSkills = job.required_skills
        ? job.required_skills.split(',').map((item) => item.trim()).filter(Boolean)
        : [];

      const resumeSkillLookup = new Set(
        extractedSkills.map((skill) => skill.trim().toLowerCase())
      );

      const matchingSkills = requiredSkills.filter((skill) =>
        resumeSkillLookup.has(skill.toLowerCase())
      );

      return {
        ...job,
        matchingSkills,
        matchCount: matchingSkills.length,
      };
    })
    .filter((job) => job.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const result = await fetchJobs({ limit: 100 });
        setJobs(result || []);
      } catch (err) {
        setError(err.message || 'Unable to load jobs.');
      } finally {
        setLoadingJobs(false);
      }
    };

    loadJobs();
  }, []);

  const handleCompare = async () => {
    if (!selectedJob || extractedSkills.length === 0) {
      setError('Please upload a resume and select a job.');
      return;
    }

    setComparing(true);
    setError('');
    setComparison(null);

    try {
      const result = await compareResumeWithJob(
        selectedJob,
        extractedSkills
      );

      setComparison(result);
    } catch (err) {
      setError(err.message || 'Unable to compare resume with job.');
    } finally {
      setComparing(false);
    }
  };

  if (!analysis) {
    return (
      <div className="resume-analysis-page">
        <div className="page-header">
          <h1>Resume Analysis</h1>
          <p>Get an AI-powered overview of your resume.</p>
        </div>

        <div className="analysis-card">
          <h2>No Resume Uploaded</h2>
          <p>
            Please upload your resume first to view your extracted
            skills and compare them with job requirements.
          </p>

          <button
            className="analyze-button"
            onClick={() => navigate('/resume')}
          >
            Upload Resume
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="resume-analysis-page">

      <div className="page-header">
        <h1>Resume Analysis</h1>
        <p>
          Analyze your resume, identify skill gaps and discover
          relevant job opportunities.
        </p>
      </div>

      {/* Resume Overview */}
      <div className="analysis-score-card">
        <div>
          <h2>Resume Overview</h2>
          <p>{fileName || analysis.filename}</p>
          <p>
            {analysis.skill_count} skills identified from your resume.
          </p>
        </div>

        <div className="score-circle">
          <strong>
            {comparison ? comparison.match_percentage : '--'}
          </strong>
          <span>{comparison ? '/100' : 'Match'}</span>
        </div>
      </div>

      {/* Extracted Skills */}
      <div className="analysis-card">
        <h2>Extracted Resume Skills</h2>

        {extractedSkills.length > 0 ? (
          <div className="skill-tags">
            {extractedSkills.map((skill, index) => (
              <span key={index}>{skill}</span>
            ))}
          </div>
        ) : (
          <p>No skills were identified in this resume.</p>
        )}
      </div>

      {/* Skill Gap Analysis */}
      <div className="analysis-card" style={{ marginTop: '25px' }}>
        <h2>Skill Gap Analysis</h2>

        <p>Select the target job you are applying for.</p>

        <select
          value={selectedJob}
          onChange={(event) => {
            setSelectedJob(event.target.value);
            setComparison(null);
            setError('');
          }}
          disabled={loadingJobs}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '15px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
          }}
        >
          <option value="">
            {loadingJobs ? 'Loading jobs...' : 'Select a target job'}
          </option>

          {jobs.map((job) => (
            <option key={job.job_id} value={job.job_id}>
              {job.job_title} - {job.company} ({job.job_id})
            </option>
          ))}
        </select>

        <button
          className="analyze-button"
          onClick={handleCompare}
          disabled={
            !selectedJob ||
            comparing ||
            extractedSkills.length === 0
          }
        >
          {comparing ? 'Comparing...' : 'Analyze Skill Gap'}
        </button>

        {error && (
          <p className="error-message">{error}</p>
        )}
      </div>

      {/* Comparison Results */}
      {comparison && (
        <>
          <div className="analysis-grid" style={{ marginTop: '25px' }}>

            <div className="analysis-card">
              <h2>Matched Skills</h2>

              <div className="skill-tags">
                {comparison.matched_skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>

              {comparison.matched_skills.length === 0 && (
                <p>No matching skills found.</p>
              )}
            </div>

            <div className="analysis-card">
              <h2>Missing Skills</h2>

              <div className="skill-tags">
                {comparison.missing_skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>

              {comparison.missing_skills.length === 0 && (
                <p>No missing skills found.</p>
              )}
            </div>

          </div>

          <div className="analysis-card" style={{ marginTop: '25px' }}>
            <h2>Job Comparison Results</h2>

            <div className="analysis-item">
              <span>Job Title</span>
              <strong>{comparison.job_title}</strong>
            </div>

            <div className="analysis-item">
              <span>Company</span>
              <strong>{comparison.company}</strong>
            </div>

            <div className="analysis-item">
              <span>Required Skills</span>
              <strong>{comparison.required_skills.length}</strong>
            </div>

            <div className="analysis-item">
              <span>Matched Skills</span>
              <strong>{comparison.matched_skills.length}</strong>
            </div>

            <div className="analysis-item">
              <span>Missing Skills</span>
              <strong>{comparison.missing_skills.length}</strong>
            </div>

            <div className="analysis-item">
              <span>Match Percentage</span>
              <strong>{comparison.match_percentage}%</strong>
            </div>
          </div>

          <div className="ai-suggestion" style={{ marginTop: '25px' }}>
            <h2>Recommendations</h2>
            <p>{comparison.recommendation}</p>
          </div>
        </>
      )}

      {/* Skill-Based Job Recommendations */}
      <div className="analysis-card" style={{ marginTop: '25px' }}>
        <h2>Job Recommendations</h2>

        <p>
          Jobs recommended based on the skills extracted from your resume.
        </p>

        {loadingJobs ? (
          <p>Finding relevant jobs...</p>
        ) : extractedSkills.length === 0 ? (
          <p>
            No extracted skills are available to generate recommendations.
          </p>
        ) : recommendedJobs.length === 0 ? (
          <p>
            No matching jobs found for your extracted skills.
            Try adding more relevant skills to your resume.
          </p>
        ) : (
          <div className="jobs-list">
            {recommendedJobs.map((job) => (
              <div className="job-card" key={job.job_id}>

                <div className="job-card-header">
                  <div>
                    <h2>{job.job_title}</h2>
                    <p>{job.company}</p>
                  </div>
                </div>

                <div className="job-details">
                  <span>
                    {job.location || 'Location not specified'}
                  </span>

                  <span>
                    {job.experience || 'Experience not specified'}
                  </span>

                  <span>
                    Salary: {job.salary_lpa
                      ? `${job.salary_lpa} LPA`
                      : 'Not specified'}
                  </span>
                </div>

                <div className="analysis-item">
                  <span>Matching Skills</span>
                  <strong>{job.matchCount}</strong>
                </div>

                <div className="required-skills">
                  {job.matchingSkills.map((skill, index) => (
                    <span key={`${job.job_id}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default ResumeAnalysis;
