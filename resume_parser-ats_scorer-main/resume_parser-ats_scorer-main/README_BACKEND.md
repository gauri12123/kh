# Resume Analyzer Backend (Express.js)

A modern Express.js backend API for resume analysis and ATS scoring, replacing the previous Streamlit implementation.

## 🚀 Features

- **Resume Upload & Analysis**: Upload PDF resumes and extract key information
- **Role Classification**: Automatically predict job roles based on resume content
- **ATS Scoring**: Calculate Applicant Tracking System compatibility scores
- **Contact Extraction**: Extract name, email, and phone number from resumes
- **Skills Detection**: Identify technical and professional skills
- **Job Matching**: Compare resumes against job descriptions for better scoring

## 📋 API Endpoints

### Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information and available endpoints |
| GET | `/health` | Health check endpoint |
| POST | `/api/analyze` | Basic resume analysis (contact info, skills) |
| POST | `/api/classify` | Resume role classification |
| POST | `/api/ats-score` | ATS score calculation |
| POST | `/api/full-analysis` | Complete resume analysis |

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit .env file with your configurations
   ```

3. **Start the Server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

4. **Access the Application**
   - API: http://localhost:3000
   - Web Interface: http://localhost:3000 (serves the HTML frontend)

## 📝 API Usage Examples

### 1. Full Resume Analysis
```bash
curl -X POST http://localhost:3000/api/full-analysis \
  -F "resume=@path/to/resume.pdf" \
  -F "jobDescription=Software Developer position requiring Python, JavaScript..."
```

### 2. Resume Classification Only
```bash
curl -X POST http://localhost:3000/api/classify \
  -F "resume=@path/to/resume.pdf"
```

### 3. ATS Score Calculation
```bash
curl -X POST http://localhost:3000/api/ats-score \
  -F "resume=@path/to/resume.pdf" \
  -F "jobDescription=Job requirements here..."
```

## 📊 Response Format

### Full Analysis Response
```json
{
  "success": true,
  "data": {
    "filename": "resume.pdf",
    "contactInfo": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890"
    },
    "skills": ["JavaScript", "Python", "React", "Node.js"],
    "predictedRole": "Software Developer",
    "atsScore": 85,
    "analysis": {
      "textLength": 2500,
      "skillCount": 12,
      "feedback": "Excellent",
      "suggestions": [
        "Great job! Your resume looks well-structured."
      ]
    }
  }
}
```

## 🔧 Configuration

### Environment Variables (.env)
```env
PORT=3000
NODE_ENV=development
MAX_FILE_SIZE=5242880
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### File Upload Limits
- Maximum file size: 5MB
- Supported formats: PDF only
- Rate limiting: 100 requests per 15 minutes per IP

## 🏗️ Architecture

### Core Components
- **ResumeAnalyzer Class**: Main analysis engine
- **PDF Parser**: Extracts text from PDF files using pdf-parse
- **Skill Matcher**: Identifies skills from predefined skill sets
- **Role Classifier**: Predicts job roles based on keyword analysis
- **ATS Scorer**: Calculates compatibility scores

### Security Features
- Helmet.js for security headers
- CORS protection
- Rate limiting
- File type validation
- File size limits

## 🧪 Testing

### Manual Testing with Web Interface
1. Start the server: `npm start`
2. Open http://localhost:3000 in your browser
3. Upload a PDF resume
4. Optionally add a job description
5. Click "Analyze Resume"

### API Testing with curl
```bash
# Health check
curl http://localhost:3000/health

# Upload and analyze resume
curl -X POST http://localhost:3000/api/full-analysis \
  -F "resume=@sample_resume.pdf"
```

## 📈 Performance

- **File Processing**: Handles PDF files up to 5MB
- **Response Time**: Typically < 2 seconds for analysis
- **Concurrent Requests**: Supports multiple simultaneous uploads
- **Memory Usage**: Efficient memory management with streaming

## 🔄 Migration from Streamlit

This Express.js backend replaces the previous Streamlit implementation with:

### Advantages
- ✅ Better performance and scalability
- ✅ RESTful API design
- ✅ No UI framework dependencies
- ✅ Easy integration with any frontend
- ✅ Better error handling
- ✅ Production-ready security features

### Removed Dependencies
- ❌ Streamlit
- ❌ Streamlit-specific UI components
- ❌ Python-based web server limitations

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
```bash
# Install production dependencies
npm ci --only=production

# Start production server
NODE_ENV=production npm start
```

### Docker Deployment (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the API endpoints at http://localhost:3000
2. Review the console logs for error details
3. Ensure PDF files are valid and under 5MB
4. Verify all dependencies are installed correctly

---

**Note**: This backend is designed to be framework-agnostic and can be integrated with any frontend technology (React, Vue, Angular, vanilla HTML, etc.).