/**
 * ACCESSIBILITY ENHANCEMENT GUIDE FOR DASHBOARDHOME.JSX
 * 
 * This file contains the recommended ARIA labels and semantic HTML
 * enhancements to apply to the DashboardHome component.
 */

// ============================================
// MAIN CONTAINER
// ============================================

// Wrap the entire dashboard in a <main> tag with role and aria-label
<main role="main" aria-label="Procurement Dashboard">
    <div className="dashboard-home-container">
        {/* content */}
    </div>
</main>

// ============================================
// SECTION HEADERS
// ============================================

// Add proper heading hierarchy and aria-labels
<section aria-labelledby="executive-overview-heading">
    <h2 id="executive-overview-heading" className="section-title">
        Executive Overview
    </h2>
    {/* KPI cards */}
</section>

<section aria-labelledby="risk-tracking-heading">
    <h2 id="risk-tracking-heading" className="section-title">
        <AlertTriangle size={24} className="risk-icon-pulse" aria-hidden="true" />
        Risk Tracking & Alerts
    </h2>
    {/* risk cards */}
</section>

// ============================================
// KPI CARDS - ENHANCED
// ============================================

const EnhancedKPICard = ({ data }) => {
    const Icon = data.icon;
    const isPositive = data.trend === 'up';

    return (
        <article
            className="dashboard-kpi-card"
            role="article"
            aria-label={`${data.title}: ${data.value}, ${data.change} ${data.period}`}
            tabIndex="0"
        >
            <div className="kpi-header">
                <div className="kpi-icon-wrapper" aria-hidden="true">
                    <Icon size={24} />
                </div>
                <div className={`kpi-trend ${data.trend}`} aria-label={`Trend: ${data.change}`}>
                    {isPositive ? (
                        <ArrowUpRight size={16} aria-hidden="true" />
                    ) : (
                        <ArrowDownRight size={16} aria-hidden="true" />
                    )}
                    <span>{data.change}</span>
                </div>
            </div>

            <div className="kpi-content">
                <h3 className="kpi-title">{data.title}</h3>
                <div className="kpi-value" aria-live="polite">
                    {data.value}
                </div>
                <p className="kpi-period">{data.period}</p>
            </div>

            {/* Sparkline with accessible description */}
            <div className="kpi-sparkline" role="img" aria-label={`Trend chart showing ${data.trend} trend`}>
                <ResponsiveContainer width="100%" height={40}>
                    <LineChart data={data.sparklineData.map((v, i) => ({ value: v }))}>
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke={getColorByName(data.color)}
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </article>
    );
};

// ============================================
// RISK TRACKING CARDS
// ============================================

const RiskTrackingCard = ({ title, value, subtitle, icon: Icon, color, onClick }) => {
    return (
        <button
            className="risk-tracking-card"
            onClick={onClick}
            aria-label={`${title}: ${value} - ${subtitle}. Click for details.`}
            type="button"
        >
            <div className="risk-card-icon" style={{ color }} aria-hidden="true">
                <Icon size={28} />
            </div>
            <div className="risk-card-content">
                <h3 className="risk-card-title">{title}</h3>
                <div className="risk-card-value" aria-live="polite">
                    {value}
                </div>
                <p className="risk-card-subtitle">{subtitle}</p>
            </div>
            <ChevronRight size={20} className="risk-card-arrow" aria-hidden="true" />
        </button>
    );
};

// ============================================
// WORKFLOW PIPELINE
// ============================================

const WorkflowPipeline = ({ title, stages }) => {
    return (
        <div className="workflow-pipeline" role="region" aria-label={`${title} workflow`}>
            <h3 className="workflow-title">{title}</h3>
            <div className="workflow-stages">
                {stages.map((stage, index) => (
                    <div
                        key={index}
                        className="workflow-stage"
                        role="group"
                        aria-label={`${stage.label}: ${stage.count} items`}
                    >
                        <div className="stage-label">{stage.label}</div>
                        <div className="stage-count" aria-live="polite">
                            {stage.count}
                        </div>
                        <div className="stage-bar" role="progressbar" aria-valuenow={stage.percentage} aria-valuemin="0" aria-valuemax="100">
                            <div
                                className="stage-fill"
                                style={{
                                    width: `${stage.percentage}%`,
                                    background: stage.color
                                }}
                                aria-hidden="true"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ============================================
// ALERTS LIST
// ============================================

const AlertItem = ({ alert }) => {
    const severityIcons = {
        critical: XCircle,
        high: AlertTriangle,
        medium: AlertCircle,
        low: Info
    };

    const Icon = severityIcons[alert.severity];

    return (
        <div
            className={`alert-item severity-${alert.severity}`}
            role="alert"
            aria-live="polite"
        >
            <Icon size={20} className="alert-icon" aria-hidden="true" />
            <div className="alert-content">
                <h4 className="alert-title">{alert.title}</h4>
                <p className="alert-description">{alert.description}</p>
                <time className="alert-time" dateTime={alert.timestamp}>
                    {alert.time}
                </time>
            </div>
            <button
                className="alert-action"
                aria-label={`View details for ${alert.title}`}
                type="button"
            >
                View
            </button>
        </div>
    );
};

// ============================================
// CHARTS - ACCESSIBLE
// ============================================

// Financial Intelligence Chart
<div className="chart-container" role="img" aria-label="Monthly spend trend chart">
    <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={monthlySpendData}>
            <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="month" stroke="var(--chart-text)" />
            <YAxis stroke="var(--chart-text)" />
            <Tooltip
                contentStyle={{
                    background: 'var(--chart-tooltip-bg)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px'
                }}
            />
            <Area
                type="monotone"
                dataKey="spend"
                stroke="#10B981"
                fillOpacity={1}
                fill="url(#spendGradient)"
                aria-label="Monthly spend amount"
            />
        </AreaChart>
    </ResponsiveContainer>
    <span className="sr-only">
        Chart showing monthly spend from {monthlySpendData[0].month} to {monthlySpendData[monthlySpendData.length - 1].month}
    </span>
</div>

// ============================================
// VENDOR SCORE CARDS
// ============================================

const VendorScoreCard = ({ vendor }) => {
    return (
        <article
            className="vendor-score-card"
            aria-label={`${vendor.name}: Score ${vendor.score}/100, ${vendor.status}`}
        >
            <div className="vendor-header">
                <h4 className="vendor-name">{vendor.name}</h4>
                <span className={`vendor-status status-${vendor.status.toLowerCase()}`}>
                    {vendor.status}
                </span>
            </div>

            <div className="vendor-score">
                <div
                    className="score-circle"
                    role="img"
                    aria-label={`Performance score: ${vendor.score} out of 100`}
                >
                    <svg viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-primary)" strokeWidth="8" />
                        <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke={vendor.scoreColor}
                            strokeWidth="8"
                            strokeDasharray={`${vendor.score * 2.83} 283`}
                            transform="rotate(-90 50 50)"
                        />
                    </svg>
                    <span className="score-text" aria-hidden="true">{vendor.score}</span>
                </div>
            </div>

            <div className="vendor-metrics">
                <div className="metric">
                    <span className="metric-label">On-time Delivery</span>
                    <span className="metric-value">{vendor.onTimeDelivery}%</span>
                </div>
                <div className="metric">
                    <span className="metric-label">Quality Score</span>
                    <span className="metric-value">{vendor.qualityScore}%</span>
                </div>
            </div>
        </article>
    );
};

// ============================================
// NOTIFICATION TOAST (ARIA LIVE REGION)
// ============================================

// Add to the top of the component
<div
    role="status"
    aria-live="polite"
    aria-atomic="true"
    className="sr-only"
    id="notification-announcer"
>
    {/* Screen reader announcements go here */}
</div>

// ============================================
// LOADING STATES
// ============================================

const LoadingSkeleton = () => {
    return (
        <div className="loading-skeleton" role="status" aria-label="Loading content">
            <span className="sr-only">Loading...</span>
            <div className="skeleton-card"></div>
            <div className="skeleton-card"></div>
            <div className="skeleton-card"></div>
        </div>
    );
};

// ============================================
// ERROR STATES
// ============================================

const ErrorState = ({ message, onRetry }) => {
    return (
        <div className="error-state" role="alert">
            <XCircle size={48} className="error-icon" aria-hidden="true" />
            <h3>Something went wrong</h3>
            <p>{message}</p>
            <button onClick={onRetry} className="btn-primary">
                Try Again
            </button>
        </div>
    );
};

// ============================================
// IMPLEMENTATION NOTES
// ============================================

/**
 * KEY ACCESSIBILITY IMPROVEMENTS:
 * 
 * 1. Semantic HTML:
 *    - Use <main>, <section>, <article>, <nav> for structure
 *    - Proper heading hierarchy (h1 > h2 > h3)
 *    - <button> for clickable elements, not <div>
 * 
 * 2. ARIA Labels:
 *    - aria-label for descriptive labels
 *    - aria-labelledby to associate headings
 *    - aria-live for dynamic content
 *    - aria-hidden for decorative icons
 * 
 * 3. Keyboard Navigation:
 *    - tabIndex="0" for focusable cards
 *    - Proper button elements
 *    - Focus indicators via CSS
 * 
 * 4. Screen Readers:
 *    - .sr-only class for screen-reader-only text
 *    - Descriptive aria-labels for charts
 *    - role="img" for data visualizations
 * 
 * 5. Dynamic Content:
 *    - aria-live="polite" for KPI values
 *    - role="alert" for critical notifications
 *    - role="status" for loading states
 * 
 * 6. Touch Targets:
 *    - All buttons minimum 44x44px
 *    - Adequate spacing between interactive elements
 */
