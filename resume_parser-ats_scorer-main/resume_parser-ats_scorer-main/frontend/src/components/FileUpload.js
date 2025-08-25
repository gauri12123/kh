import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import './FileUpload.css';

const FileUpload = ({ onFileSelect, selectedFile }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const removeFile = (e) => {
    e.stopPropagation();
    onFileSelect(null);
  };

  return (
    <div className="file-upload-container">
      <h3 className="section-title">📄 Upload Resume</h3>
      
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''} ${selectedFile ? 'has-file' : ''}`}
      >
        <input {...getInputProps()} />
        
        {selectedFile ? (
          <div className="file-selected">
            <div className="file-info">
              <FileText size={48} className="file-icon" />
              <div className="file-details">
                <p className="file-name">{selectedFile.name}</p>
                <p className="file-size">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="remove-file-btn"
              title="Remove file"
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <div className="upload-prompt">
            <Upload size={48} className="upload-icon" />
            <div className="upload-text">
              <p className="primary-text">
                {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume here'}
              </p>
              <p className="secondary-text">or click to browse files</p>
              <p className="file-requirements">PDF files only • Max 5MB</p>
            </div>
          </div>
        )}
      </div>
      
      {selectedFile && (
        <div className="file-success">
          ✅ Resume uploaded successfully! Ready for analysis.
        </div>
      )}
    </div>
  );
};

export default FileUpload;