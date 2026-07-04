const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'procure_db',
    password: 'meebisql',
    port: 5432
});

async function checkBids() {
    try {
        const result = await pool.query(`
            SELECT 
                b.id,
                b.rfq_id,
                b.vendor_id,
                b.items,
                b.amount,
                b.tax_amount,
                b.additional_fees,
                b.total_amount,
                b.delivery_time,
                b.payment_terms,
                b.notes,
                b.attachments,
                b.status,
                b.submitted_at,
                v.company_name as vendor_name,
                r.title as rfq_title
            FROM bids b
            LEFT JOIN vendors v ON b.vendor_id = v.id
            LEFT JOIN rfqs r ON b.rfq_id = r.id
            ORDER BY b.submitted_at DESC
            LIMIT 5
        `);

        console.log('\n📊 Recent Bids in Database:');
        console.log('═'.repeat(80));
        console.log(`Total Bids Found: ${result.rows.length}\n`);

        if (result.rows.length === 0) {
            console.log('❌ No bids found in database');
        } else {
            result.rows.forEach((bid, index) => {
                console.log(`\n🔹 Bid #${index + 1}`);
                console.log('─'.repeat(80));
                console.log(`🆔 Bid ID: ${bid.id}`);
                console.log(`📋 RFQ: ${bid.rfq_title} (ID: ${bid.rfq_id})`);
                console.log(`🏢 Vendor: ${bid.vendor_name} (ID: ${bid.vendor_id})`);
                console.log(`💰 Amount Breakdown:`);
                console.log(`   - Subtotal: Rs. ${bid.amount}`);
                console.log(`   - Tax: Rs. ${bid.tax_amount}`);
                console.log(`   - Additional Fees: Rs. ${bid.additional_fees}`);
                console.log(`   - Total: Rs. ${bid.total_amount}`);
                console.log(`🚚 Delivery Time: ${bid.delivery_time} days`);
                console.log(`💳 Payment Terms: ${bid.payment_terms}`);
                console.log(`📝 Notes: ${bid.notes || 'None'}`);
                console.log(`📦 Items Count: ${bid.items ? JSON.parse(bid.items).length : 0}`);
                console.log(`📎 Attachments: ${bid.attachments ? JSON.parse(bid.attachments).length : 0} file(s)`);
                console.log(`🔖 Status: ${bid.status}`);
                console.log(`📅 Submitted: ${bid.submitted_at}`);
            });
        }

        await pool.end();
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkBids();
