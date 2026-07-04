// Test RFQ API endpoint
const testToken = 'PASTE_YOUR_TOKEN_HERE'; // Browser console se token copy karo

fetch('http://localhost:5000/api/rfqs', {
    headers: {
        'Authorization': `Bearer ${testToken}`
    }
})
.then(res => {
    console.log('Response status:', res.status);
    return res.json();
})
.then(data => {
    console.log('✅ RFQs fetched:', data.length);
    console.table(data);
})
.catch(err => {
    console.error('❌ Error:', err);
});
