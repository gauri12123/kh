const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept application/pdf or any file with .pdf extension (for testing)
    if (file.mimetype === 'application/pdf' || 
        file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Resume analysis utilities
class ResumeAnalyzer {
  constructor() {
    this.knownSkills = [
      'HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'MySQL',
      'REST APIs', 'Postman', 'Figma', 'phpMyAdmin', 'Python', 'C++', 'Java',
      'React', 'Git', 'GitHub', 'Docker', 'XAMPP', 'Angular', 'Vue.js',
      'TypeScript', 'PHP', 'Laravel', 'Django', 'Flask', 'PostgreSQL',
      'Redis', 'AWS', 'Azure', 'GCP', 'Kubernetes', 'Jenkins', 'CI/CD'
    ];

    this.roleKeywords = {
      'Software Developer': [
        'python', 'javascript', 'java', 'programming', 'coding', 'software development',
        'web development', 'react', 'node.js', 'html', 'css', 'git', 'github',
        'api', 'database', 'sql', 'frontend', 'backend', 'fullstack'
      ],
      'Data Scientist': [
        'machine learning', 'data science', 'python', 'pandas', 'numpy', 'tensorflow',
        'pytorch', 'scikit-learn', 'data analysis', 'statistics', 'ml', 'ai',
        'artificial intelligence', 'deep learning', 'neural networks'
      ],
      'Web Designer': [
        'web design', 'ui/ux', 'photoshop', 'illustrator', 'figma', 'adobe',
        'graphic design', 'css', 'html', 'responsive design', 'wireframes',
        'prototyping', 'user interface', 'user experience'
      ],
      'Business Analyst': [
        'business analysis', 'requirements', 'stakeholder', 'process improvement',
        'business intelligence', 'analytics', 'reporting', 'excel', 'powerbi',
        'tableau', 'project management', 'agile', 'scrum'
      ],
      'Marketing Specialist': [
        'marketing', 'digital marketing', 'social media', 'seo', 'content marketing',
        'advertising', 'campaigns', 'brand', 'promotion', 'market research',
        'google analytics', 'facebook ads', 'email marketing'
      ],
      'Sales Representative': [
        'sales', 'business development', 'client relations', 'crm', 'lead generation',
        'negotiation', 'revenue', 'targets', 'customer service', 'account management',
        'b2b', 'b2c', 'sales funnel'
      ]
    };
  }

  extractTextFromPDF(buffer) {
    // First try to parse as a regular text file (for testing purposes)
    try {
      const text = buffer.toString('utf8');
      if (text && text.length > 0 && text.includes('EXPERIENCE') || text.includes('EDUCATION') || text.includes('SKILLS')) {
        console.log('Parsed as text file successfully');
        return Promise.resolve(text);
      }
    } catch (err) {
      console.log('Not a text file, trying as PDF...');
    }

    // If not a text file, try to parse as PDF
    return pdfParse(buffer).then(data => {
      let text = data.text || '';
      // Clean up LaTeX-style tags
      text = text.replace(/\\csuse\s?\{[^}]+\}/g, '');
      text = text.replace(/[^\x00-\x7F]/g, ''); // Remove non-ASCII characters
      return text;
    }).catch(error => {
      console.error('PDF parsing error:', error);
      throw new Error('Failed to parse PDF: ' + error.message);
    });
  }

  extractContactInfo(text) {
    // Extract email
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : 'Not Found';

    // Extract phone number (10-digit)
    const phoneMatch = text.match(/\b\d{10}\b/);
    const phone = phoneMatch ? phoneMatch[0] : 'Not Found';

    // Extract name - first non-empty line with at least 2 words
    let name = 'Not Found';
    const lines = text.split('\n');
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.split(' ').length >= 2 && /[a-zA-Z]/.test(trimmedLine)) {
        name = trimmedLine;
        break;
      }
    }

    return { name, email, phone };
  }

  extractSkills(text) {
    const foundSkills = [];
    const textLower = text.toLowerCase();
    
    for (const skill of this.knownSkills) {
      const skillRegex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (skillRegex.test(text)) {
        foundSkills.push(skill);
      }
    }

    return [...new Set(foundSkills)];
  }

  classifyRole(text) {
    const textLower = text.toLowerCase();
    const roleScores = {};

    for (const [role, keywords] of Object.entries(this.roleKeywords)) {
      const score = keywords.reduce((count, keyword) => {
        return count + (textLower.includes(keyword) ? 1 : 0);
      }, 0);
      roleScores[role] = score;
    }

    const maxScore = Math.max(...Object.values(roleScores));
    if (maxScore > 0) {
      return Object.keys(roleScores).find(role => roleScores[role] === maxScore);
    }
    
    return 'General';
  }

  calculateATSScore(resumeText, jobDescription = '') {
    // Basic ATS scoring algorithm
    let score = 50; // Base score

    // Check for contact information
    const contactInfo = this.extractContactInfo(resumeText);
    if (contactInfo.email !== 'Not Found') score += 10;
    if (contactInfo.phone !== 'Not Found') score += 10;

    // Check for skills
    const skills = this.extractSkills(resumeText);
    score += Math.min(skills.length * 2, 20); // Max 20 points for skills

    // Check for common resume sections
    const sections = ['experience', 'education', 'skills', 'projects'];
    const textLower = resumeText.toLowerCase();
    sections.forEach(section => {
      if (textLower.includes(section)) score += 2.5;
    });

    // If job description is provided, calculate relevance
    if (jobDescription) {
      const jobKeywords = jobDescription.toLowerCase().split(/\s+/);
      const resumeWords = resumeText.toLowerCase().split(/\s+/);
      const commonWords = jobKeywords.filter(word => 
        word.length > 3 && resumeWords.includes(word)
      );
      score += Math.min(commonWords.length, 10); // Max 10 points for keyword matching
    }

    return Math.min(Math.round(score), 100);
  }
}

const analyzer = new ResumeAnalyzer();

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Resume Analyzer API',
    version: '1.0.0',
    endpoints: {
      'POST /api/analyze': 'Analyze resume and get basic information',
      'POST /api/classify': 'Classify resume role',
      'POST /api/ats-score': 'Calculate ATS score',
      'POST /api/full-analysis': 'Complete resume analysis'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Basic resume analysis endpoint
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No resume file uploaded' });
    }

    console.log('Analyzing file:', req.file.originalname);
    const text = await analyzer.extractTextFromPDF(req.file.buffer);
    const contactInfo = analyzer.extractContactInfo(text);
    const skills = analyzer.extractSkills(text);

    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        contactInfo,
        skills,
        textLength: text.length,
        extractedText: text.substring(0, 500) + (text.length > 500 ? '...' : '') // First 500 characters
      }
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ success: false, error: 'Failed to analyze resume', details: error.message });
  }
});

// Resume role classification endpoint
app.post('/api/classify', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    const text = await analyzer.extractTextFromPDF(req.file.buffer);
    const predictedRole = analyzer.classifyRole(text);

    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        predictedRole,
        confidence: 'Medium' // Placeholder - could implement actual confidence scoring
      }
    });
  } catch (error) {
    console.error('Classification error:', error);
    res.status(500).json({ error: 'Failed to classify resume', details: error.message });
  }
});

// ATS score calculation endpoint
app.post('/api/ats-score', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    const text = await analyzer.extractTextFromPDF(req.file.buffer);
    const jobDescription = req.body.jobDescription || '';
    const atsScore = analyzer.calculateATSScore(text, jobDescription);

    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        atsScore,
        feedback: atsScore >= 80 ? 'Excellent' : 
                 atsScore >= 60 ? 'Good' : 
                 atsScore >= 40 ? 'Fair' : 'Needs Improvement'
      }
    });
  } catch (error) {
    console.error('ATS scoring error:', error);
    res.status(500).json({ error: 'Failed to calculate ATS score', details: error.message });
  }
});

// Complete analysis endpoint
app.post('/api/full-analysis', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No resume file uploaded' });
    }

    console.log('Performing full analysis on file:', req.file.originalname);
    const text = await analyzer.extractTextFromPDF(req.file.buffer);
    console.log('PDF text extracted, length:', text.length);
    
    const contactInfo = analyzer.extractContactInfo(text);
    const skills = analyzer.extractSkills(text);
    const predictedRole = analyzer.classifyRole(text);
    const jobDescription = req.body.jobDescription || '';
    const atsScore = analyzer.calculateATSScore(text, jobDescription);

    console.log('Analysis complete. Role:', predictedRole, 'Score:', atsScore);

    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        contactInfo,
        skills,
        predictedRole,
        atsScore,
        analysis: {
          textLength: text.length,
          skillCount: skills.length,
          feedback: atsScore >= 80 ? 'Excellent' : 
                   atsScore >= 60 ? 'Good' : 
                   atsScore >= 40 ? 'Fair' : 'Needs Improvement',
          suggestions: [
            skills.length < 5 ? 'Add more relevant skills to your resume' : null,
            contactInfo.email === 'Not Found' ? 'Include a professional email address' : null,
            contactInfo.phone === 'Not Found' ? 'Include a phone number' : null,
            atsScore < 60 ? 'Consider adding more keywords relevant to your target role' : null
          ].filter(Boolean)
        }
      }
    });
  } catch (error) {
    console.error('Full analysis error:', error);
    res.status(500).json({ success: false, error: 'Failed to perform full analysis', details: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
    }
    return res.status(400).json({ error: `Multer error: ${error.message}` });
  }
  
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error', details: error.message });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Resume Analyzer API running on port ${PORT}`);
  console.log(`📖 API Documentation available at http://localhost:${PORT}`);
});

module.exports = app;