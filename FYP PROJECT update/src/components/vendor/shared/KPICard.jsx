import React from 'react';

/**
 * KPI Card component for dashboard metrics
 * Maintains glassmorphic design system
 */
export function KPICard({ title, value, icon: Icon, trend, trendValue, className = '' }) {
    return (
        <div className={`vendor-kpi-card glass-card ${className}`}>
            <div className="vendor-kpi-header">
                {Icon && (
                    <div className="vendor-kpi-icon">
                        <Icon size={24} />
                    </div>
                )}
                <h3 className="vendor-kpi-title">{title}</h3>
            </div>
            <div className="vendor-kpi-value">{value}</div>
            {trend && (
                <div className={`vendor-kpi-trend ${trend === 'up' ? 'trend-up' : 'trend-down'}`}>
                    {trend === 'up' ? '↑' : '↓'} {trendValue}
                </div>
            )}
        </div>
    );
}

export default KPICard;
