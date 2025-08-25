import React, { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FileUpload from './components/FileUpload';
import JobDescriptionInput from './components/JobDescriptionInput';
import AnalysisResults from './components/AnalysisResults';
import LoadingSpinner from './components/LoadingSpinner';
import { analyzeResume } from './services/api';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setAnalysisResults(null); // Clear previous results
  };

  const handleJobDescriptionChange = (description) => {
    setJobDescription(description);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast.error('Please select a PDF file first');
      return;
    }

    setIsLoading(true);
    try {
      const results = await analyzeResume(selectedFile, jobDescription);
      setAnalysisResults(results);
      toast.success('Resume analyzed successfully!');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error.message || 'Failed to analyze resume');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setJobDescription('');
    setAnalysisResults(null);
  };

  return (
    <div className="App">
      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <h1 className="title">🧠 Resume Analyzer</h1>
            <p className="subtitle">
              Upload your resume and get instant AI-powered analysis with ATS scoring
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          <div className="upload-section">
            <FileUpload 
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
            />
            
            <JobDescriptionInput
              value={jobDescription}
              onChange={handleJobDescriptionChange}
            />

            <div className="action-buttons">
              <button 
                className="analyze-btn"
                onClick={handleAnalyze}
                disabled={!selectedFile || isLoading}
              >
                {isLoading ? 'Analyzing...' : '🔍 Analyze Resume'}
              </button>
              
              {(selectedFile || analysisResults) && (
                <button 
                  className="reset-btn"
                  onClick={handleReset}
                  disabled={isLoading}
                >
                  🔄 Reset
                </button>
              )}
            </div>
          </div>

          {/* Loading Spinner */}
          {isLoading && <LoadingSpinner />}

          {/* Results */}
          {analysisResults && !isLoading && (
            <AnalysisResults results={analysisResults} />
          )}
        </main>

        {/* Footer */}
        <footer className="footer">
          <p>Powered by AI • Built with React & Node.js</p>
        </footer>
      </div>

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
}

export default App;