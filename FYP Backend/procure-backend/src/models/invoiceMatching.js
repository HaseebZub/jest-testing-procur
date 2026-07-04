/**
 * =====================================================
 * SEQUELIZE MODELS FOR INVOICE MATCHING
 * =====================================================
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    // 1. Invoice Model
    const Invoice = sequelize.define('Invoice', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tenant_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'tenants',
                key: 'id'
            }
        },
        invoice_number: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        vendor_name: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        customer_name: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        invoice_date: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        due_date: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        subtotal: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true
        },
        tax_amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true
        },
        total_amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: true
        },
        currency: {
            type: DataTypes.STRING(3),
            defaultValue: 'PKR'
        },
        line_items: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        clauses: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        payment_terms: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        delivery_terms: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        warranty_terms: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        file_path: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        file_name: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        file_type: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        file_size: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        ocr_raw_text: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        ocr_extracted_data: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        ocr_confidence: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true
        },
        extraction_method: {
            type: DataTypes.STRING(20),
            defaultValue: 'gemini',
            validate: {
                isIn: [['gemini', 'tesseract', 'manual']]
            }
        },
        uploaded_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        uploaded_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'uploaded',
            validate: {
                isIn: [['uploaded', 'extracted', 'compared', 'approved', 'rejected']]
            }
        }
    }, {
        tableName: 'invoices',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    // 2. Invoice Comparison Model
    const InvoiceComparison = sequelize.define('InvoiceComparison', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tenant_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'tenants',
                key: 'id'
            }
        },
        invoice_a_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'invoices',
                key: 'id'
            }
        },
        invoice_b_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'invoices',
                key: 'id'
            }
        },
        match_score: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false
        },
        matching_fields: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        conflicting_fields: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        missing_fields: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        line_items_comparison: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        clauses_comparison: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        comparison_status: {
            type: DataTypes.STRING(30),
            defaultValue: 'pending',
            validate: {
                isIn: [['pending', 'matched', 'partially_matched', 'mismatched', 'approved', 'flagged']]
            }
        },
        ai_recommendation: {
            type: DataTypes.STRING(20),
            allowNull: true,
            validate: {
                isIn: [['approve', 'review', 'reject']]
            }
        },
        ai_confidence: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true
        },
        ai_reasoning: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        fraud_indicators: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        fraud_risk_score: {
            type: DataTypes.DECIMAL(5, 2),
            defaultValue: 0
        },
        reviewed_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        reviewed_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        review_action: {
            type: DataTypes.STRING(20),
            allowNull: true,
            validate: {
                isIn: [['approved', 'flagged', 'rejected']]
            }
        },
        review_comments: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        compared_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        compared_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'invoice_comparisons',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    // 3. Invoice Audit Log Model
    const InvoiceAuditLog = sequelize.define('InvoiceAuditLog', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tenant_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'tenants',
                key: 'id'
            }
        },
        invoice_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'invoices',
                key: 'id'
            }
        },
        comparison_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'invoice_comparisons',
                key: 'id'
            }
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        user_role: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        action: {
            type: DataTypes.STRING(50),
            allowNull: false,
            validate: {
                isIn: [[
                    'invoice_uploaded',
                    'data_extracted',
                    'comparison_performed',
                    'comparison_approved',
                    'comparison_flagged',
                    'comparison_rejected',
                    'comment_added',
                    'fraud_detected'
                ]]
            }
        },
        old_value: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        new_value: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        ip_address: {
            type: DataTypes.STRING(45),
            allowNull: true
        },
        user_agent: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'invoice_audit_logs',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    // 4. Invoice Notification Model
    const InvoiceNotification = sequelize.define('InvoiceNotification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tenant_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'tenants',
                key: 'id'
            }
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        user_role: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            validate: {
                isIn: [[
                    'invoices_uploaded',
                    'comparison_completed',
                    'high_discrepancy_detected',
                    'fraud_risk_detected',
                    'comparison_approved',
                    'comparison_flagged',
                    'action_required'
                ]]
            }
        },
        comparison_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'invoice_comparisons',
                key: 'id'
            }
        },
        invoice_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'invoices',
                key: 'id'
            }
        },
        title: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        severity: {
            type: DataTypes.STRING(20),
            defaultValue: 'info',
            validate: {
                isIn: [['info', 'warning', 'error', 'critical']]
            }
        },
        is_read: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        read_at: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        tableName: 'invoice_notifications',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    // Define Associations
    InvoiceComparison.belongsTo(Invoice, { as: 'invoiceA', foreignKey: 'invoice_a_id' });
    InvoiceComparison.belongsTo(Invoice, { as: 'invoiceB', foreignKey: 'invoice_b_id' });

    Invoice.hasMany(InvoiceComparison, { as: 'comparisonsAsA', foreignKey: 'invoice_a_id' });
    Invoice.hasMany(InvoiceComparison, { as: 'comparisonsAsB', foreignKey: 'invoice_b_id' });

    return {
        Invoice,
        InvoiceComparison,
        InvoiceAuditLog,
        InvoiceNotification
    };
};
