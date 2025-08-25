import React from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Target, 
  Award, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  FileText
} from 'lucide-react';
import './AnalysisResults.css';

const AnalysisResults = ({ results }) => {
  if (!results || !results.data) {
    return null;
  }

  const { data } = results;
  const { contactInfo, skills, predictedRole, atsScore, analysis } = data;

  const getScoreColor = (score) => {
    if (score >= 80) return '#28a745';
    if (score >= 60) return '#ffc107';
    return '#dc3545';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return <CheckCircle size={24} />;
    if (score >= 60) return <AlertCircle size={24} />;
    return <AlertCircle size={24} />;
  };

  return (
    <div className="analysis-results">
      <div className="results-header">
        <h2 className="results-title">
          <FileText size={28} />
          Analysis Results
        </h2>
        <p className="results-subtitle">
          Here's what we found in your resume
        </p>
      </div>

      <div className="results-grid">
        {/* ATS Score Card */}
        <div className="result-card ats-score-card">
          <div className="card-header">
            <h3>
              <TrendingUp size={24} />
              ATS Score
            </h3>
          </div>
          <div className="ats-score-content">
            <div 
              className="score-circle"
              style={{ '--score-color': getScoreColor(atsScore) }}
            >
              <span className="score-number">{atsScore}%</span>
              <div className="score-icon">
                {getScoreIcon(atsScore)}
              </div>
            </div>
            <div className="score-feedback">
              <p className="feedback-text">{analysis.feedback}</p>
              <div className="score-bar">
                <div 
                  className="score-fill"
                  style={{ 
                    width: `${atsScore}%`,
                    backgroundColor: getScoreColor(atsScore)
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Card */}
        <div className="result-card">
          <div className="card-header">
            <h3>
              <User size={24} />
              Contact Information
            </h3>
          </div>
          <div className="contact-info">
            <div className="contact-item">
              <User size={20} className="contact-icon" />
              <div>
                <span className="contact-label">Name:</span>
                <span className="contact-value">{contactInfo.name}</span>
              </div>
            </div>
            <div className="contact-item">
              <Mail size={20} className="contact-icon" />
              <div>
                <span className="contact-label">Email:</span>
                <span className="contact-value">{contactInfo.email}</span>
              </div>
            </div>
            <div className="contact-item">
              <Phone size={20} className="contact-icon" />
              <div>
                <span className="contact-label">Phone:</span>
                <span className="contact-value">{contactInfo.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Predicted Role Card */}
        <div className="result-card">
          <div className="card-header">
            <h3>
              <Target size={24} />
              Predicted Role
            </h3>
          </div>
          <div className="predicted-role">
            <div className="role-badge">
              <Award size={20} />
              {predictedRole}
            </div>
            <p className="role-description">
              Based on the skills and experience mentioned in your resume
            </p>
          </div>
        </div>

        {/* Skills Card */}
        <div className="result-card skills-card">
          <div className="card-header">
            <h3>
              <CheckCircle size={24} />
              Skills Found ({skills.length})
            </h3>
          </div>
          <div className="skills-container">
            {skills.length > 0 ? (
              <div className="skills-grid">
                {skills.map((skill, index) => (
                  <span key={index} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="no-skills">No specific skills detected</p>
            )}
          </div>
        </div>

        {/* Analysis Summary Card */}
        <div className="result-card analysis-card">
          <div className="card-header">
            <h3>
              <AlertCircle size={24} />
              Analysis Summary
            </h3>
          </div>
          <div className="analysis-summary">
            <div className="summary-stats">
              <div className="stat">
                <span className="stat-label">Text Length:</span>
                <span className="stat-value">{analysis.textLength.toLocaleString()} chars</span>
              </div>
              <div className="stat">
                <span className="stat-label">Skills Count:</span>
                <span className="stat-value">{analysis.skillCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions Card */}
        <div className="result-card suggestions-card">
          <div className="card-header">
            <h3>
              <TrendingUp size={24} />
              Improvement Suggestions
            </h3>
          </div>
          <div className="suggestions-content">
            {analysis.suggestions && analysis.suggestions.length > 0 ? (
              <ul className="suggestions-list">
                {analysis.suggestions.map((suggestion, index) => (
                  <li key={index} className="suggestion-item">
                    <AlertCircle size={16} className="suggestion-icon" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-suggestions">
                <CheckCircle size={24} className="success-icon" />
                <p>Great job! Your resume looks well-structured.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;