// Gemini API Test Script
const GEMINI_API_KEY = 'AIzaSyBQhjaWKyE4Y3UvfxJVap6hVycBXtLbeHE';

async function listAvailableModels() {
    console.log('🔍 Fetching available Gemini models...\n');
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${GEMINI_API_KEY}`);
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('❌ API Error:', response.status, response.statusText);
            console.error('Error Details:', JSON.stringify(errorData, null, 2));
            return null;
        }

        const data = await response.json();
        console.log('✅ Available Models:\n');
        
        const supportedModels = data.models.filter(model => 
            model.supportedGenerationMethods?.includes('generateContent')
        );
        
        supportedModels.forEach(model => {
            console.log(`📌 ${model.name}`);
            console.log(`   Display Name: ${model.displayName}`);
            console.log(`   Description: ${model.description}`);
            console.log('');
        });
        
        return supportedModels[0]?.name;
        
    } catch (error) {
        console.error('❌ Failed to list models:', error.message);
        return null;
    }
}

async function testGeminiAPI(modelName) {
    console.log(`\n🚀 Testing Gemini API with model: ${modelName}\n`);
    
    const testPrompt = 'Hello! Can you respond with a brief introduction about yourself?';
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/${modelName}:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: testPrompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('❌ API Error:', response.status, response.statusText);
            console.error('Error Details:', JSON.stringify(errorData, null, 2));
            return;
        }

        const data = await response.json();
        
        console.log('✅ API Response Successful!\n');
        console.log('📝 Prompt:', testPrompt);
        console.log('\n💬 Response:');
        console.log(data.candidates[0].content.parts[0].text);
        console.log('\n✨ API Key is working correctly!');
        
    } catch (error) {
        console.error('❌ Test Failed:', error.message);
    }
}

// Run the test
(async () => {
    const modelName = await listAvailableModels();
    if (modelName) {
        await testGeminiAPI(modelName);
    }
})();
