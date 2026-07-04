// Paste this in browser console (F12) to debug vendor RFQ issue
const API_BASE = (window.__APP_API_URL__) || `${window.location.protocol}//${window.location.hostname}:5000/api`;

// 1. Check current user's token and tenant
const token = localStorage.getItem('authToken') || localStorage.getItem('auth_token');
console.log('🔑 Token:', token?.substring(0, 30) + '...');

// Decode JWT to see tenant
if (token) {
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('👤 User Info:', payload);
    console.log('🏢 Tenant ID:', payload.tenantId);
}

// 2. Fetch RFQs and see what's returned
fetch(`${API_BASE}/rfqs`, {
    headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(data => {
    console.log('📋 RFQs Response:', data);
    console.log('📊 Total RFQs:', data.length);
    if (data.length > 0) {
        console.log('✅ First RFQ:', data[0]);
    } else {
        console.log('❌ No RFQs found for this tenant!');
    }
})
.catch(err => console.error('❌ Error:', err));

// 3. Check all users in database (requires admin access)
fetch(`${API_BASE}/users`, {
    headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(users => {
    console.log('👥 Users:', users);
})
.catch(err => console.log('ℹ️ Cannot fetch users (need admin)'));
