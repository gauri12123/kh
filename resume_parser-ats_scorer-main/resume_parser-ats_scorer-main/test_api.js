const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:3000';

async function testAPI() {
    console.log('🧪 Testing Resume Analyzer API...\n');

    try {
        // Test 1: Health Check
        console.log('1. Testing health endpoint...');
        const healthResponse = await axios.get(`${API_BASE}/health`);
        console.log('✅ Health check:', healthResponse.data);
        console.log('');

        // Test 2: API Info
        console.log('2. Testing API info endpoint...');
        const infoResponse = await axios.get(`${API_BASE}/`);
        console.log('✅ API Info:', infoResponse.data);
        console.log('');

        // Test 3: Create a sample PDF for testing (if none exists)
        const testPdfPath = path.join(__dirname, 'sample_resume.pdf');
        if (!fs.existsSync(testPdfPath)) {
            console.log('⚠️  No sample PDF found. Please upload a PDF file manually through the web interface at http://localhost:3000');
            console.log('');
        } else {
            // Test 4: Full Analysis with sample PDF
            console.log('3. Testing full analysis with sample PDF...');
            const formData = new FormData();
            formData.append('resume', fs.createReadStream(testPdfPath));
            formData.append('jobDescription', 'Software Developer position requiring JavaScript, Node.js, and React experience.');

            const analysisResponse = await axios.post(`${API_BASE}/api/full-analysis`, formData, {
                headers: formData.getHeaders()
            });
            console.log('✅ Full Analysis Result:', JSON.stringify(analysisResponse.data, null, 2));
        }

        console.log('\n🎉 API is working correctly!');
        console.log('🌐 Web interface available at: http://localhost:3000');
        console.log('📚 API endpoints ready for use');

    } catch (error) {
        console.error('❌ API Test Failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

// Only run if axios is available
if (require.resolve('axios')) {
    testAPI();
} else {
    console.log('⚠️  axios not installed. Install with: npm install axios');
    console.log('🌐 You can still test the API manually at: http://localhost:3000');
}