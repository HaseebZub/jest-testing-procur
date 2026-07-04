// Quick Test Script - Run in Browser Console (F12)
const API_BASE = (window.__APP_API_URL__) || `${window.location.protocol}//${window.location.hostname}:5000/api`;

// 1. Clear all old tokens
console.log('🧹 Clearing old tokens...');
localStorage.clear();
console.log('✅ Cleared!');

// 2. Test backend is running
console.log('🔍 Testing backend connection...');
fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        email: 'john@techsolutions.com',
        password: 'john123'
    })
})
.then(res => res.json())
.then(data => {
    console.log('✅ Backend Response:', data);
    if (data.token) {
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('auth_token', data.token);
        console.log('✅ Token saved!');
        console.log('📍 Now reload the page and try creating RFQ');
    }
})
.catch(err => {
    console.error('❌ Backend Error:', err);
    console.log('⚠️ Make sure backend is running: npm run dev');
});
