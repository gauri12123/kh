import React from 'react';
import { Briefcase } from 'lucide-react';
import './JobDescriptionInput.css';

const JobDescriptionInput = ({ value, onChange }) => {
  const handleChange = (e) => {
    onChange(e.target.value);
  };

  const handleClear = () => {
    onChange('');
  };

  return (
    <div className="job-description-container">
      <div className="section-header">
        <h3 className="section-title">
          <Briefcase size={24} className="section-icon" />
          Job Description (Optional)
        </h3>
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="clear-btn"
          >
            Clear
          </button>
        )}
      </div>
      
      <div className="textarea-container">
        <textarea
          value={value}
          onChange={handleChange}
          placeholder="Paste the job description here to get better ATS matching and more accurate scoring...

Example:
We are looking for a Software Developer with experience in:
• JavaScript, React, Node.js
• RESTful APIs and database design
• Agile development methodologies
• 3+ years of experience in web development"
          className="job-description-textarea"
          rows={8}
        />
        
        <div className="textarea-footer">
          <span className="char-count">
            {value.length} characters
          </span>
          <span className="help-text">
            Adding a job description improves ATS score accuracy
          </span>
        </div>
      </div>
      
      {value && (
        <div className="job-description-preview">
          <h4>Preview:</h4>
          <p className="preview-text">
            {value.length > 200 
              ? `${value.substring(0, 200)}...` 
              : value
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default JobDescriptionInput;