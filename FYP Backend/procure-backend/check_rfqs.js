const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'procure_db',
    password: 'meebisql',
    port: 5432
});

async function checkRFQs() {
    try {
        console.log('🔍 Checking database for RFQs...\n');
        
        // Check all RFQs with full details
        const rfqResult = await pool.query(`
            SELECT id, tenant_id, title, description, category, 
                   issue_date, due_date, priority, items, 
                   delivery_requirements, terms_and_conditions, 
                   attachments, status, created_by 
            FROM rfqs 
            ORDER BY id;
        `);
        
        console.log('📊 Total RFQs in database:', rfqResult.rows.length);
        
        if (rfqResult.rows.length > 0) {
            console.log('\n📝 RFQ Details:');
            rfqResult.rows.forEach((rfq, index) => {
                console.log(`\n--- RFQ #${rfq.id} ---`);
                console.log('Title:', rfq.title);
                console.log('Category:', rfq.category);
                console.log('Description:', rfq.description);
                console.log('Delivery Requirements:', rfq.delivery_requirements);
                console.log('Terms & Conditions:', rfq.terms_and_conditions);
                console.log('Items:', typeof rfq.items === 'string' ? rfq.items : JSON.stringify(rfq.items));
                console.log('Attachments:', typeof rfq.attachments === 'string' ? rfq.attachments : JSON.stringify(rfq.attachments));
                console.log('Issue Date:', rfq.issue_date);
                console.log('Due Date:', rfq.due_date);
                console.log('Priority:', rfq.priority);
                console.log('Status:', rfq.status);
            });
        } else {
            console.log('⚠️  No RFQs found in database!\n');
        }
        
        // Check all users
        console.log('\n👥 Users in database:');
        const userResult = await pool.query('SELECT id, tenant_id, name, email, role FROM users ORDER BY id;');
        console.table(userResult.rows);
        
        // Check vendors
        console.log('\n🏢 Vendors in database:');
        const vendorResult = await pool.query('SELECT id, tenant_id, company_name, email FROM vendors ORDER BY id;');
        console.table(vendorResult.rows);
        
        pool.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
        pool.end();
    }
}

checkRFQs();
