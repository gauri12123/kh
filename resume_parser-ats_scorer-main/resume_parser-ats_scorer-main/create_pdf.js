const fs = require('fs');
const path = require('path');

// Create a simple PDF-like file (not a real PDF, but a text file with .pdf extension)
// This is just for testing purposes
try {
  const resumeText = fs.readFileSync(path.join(__dirname, 'sample_resume.txt'), 'utf8');
  fs.writeFileSync(path.join(__dirname, 'sample_resume.pdf'), resumeText);
  console.log('Sample PDF created for testing purposes.');
  console.log('Note: This is not a real PDF, just a text file with .pdf extension for testing.');
  console.log('For real usage, please upload a proper PDF file through the web interface.');
} catch (error) {
  console.error('Error creating sample PDF:', error);
}