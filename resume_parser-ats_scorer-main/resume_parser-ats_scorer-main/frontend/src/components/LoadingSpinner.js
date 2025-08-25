import React from 'react';
import { Loader2 } from 'lucide-react';
import './LoadingSpinner.css';

const LoadingSpinner = () => {
  return (
    <div className="loading-container">
      <div className="loading-content">
        <Loader2 size={48} className="spinner" />
        <h3 className="loading-title">Analyzing Your Resume</h3>
        <p className="loading-text">
          Our AI is processing your resume and calculating ATS scores...
        </p>
        <div className="loading-steps">
          <div className="step">📄 Extracting text from PDF</div>
          <div className="step">🔍 Analyzing content structure</div>
          <div className="step">🎯 Calculating ATS compatibility</div>
          <div className="step">🤖 Generating insights</div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;