import React, { useEffect, useState } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import {
    LayoutDashboard,
    Calendar,
    CheckSquare,
    BarChart3,
    FileText,
    Settings,
    Share2,
    MoreHorizontal,
    Download,
    RefreshCw,
    Edit2,
    Gift,
    Stethoscope,
    Pin,
    Trash2,
    Plus,
    Clock,
    Slack,
    BookOpen,
    Bell
} from 'lucide-react';
import '../../styles/dashboard-glassmorphic-new.css';

// Weekly progress data for procurement metrics
const weeklyData = [
    { day: 'M', vendor: 30, audit: 20 },
    { day: 'T', vendor: 45, audit: 35 },
    { day: 'W', vendor: 35, audit: 50 },
    { day: 'T', vendor: 60, audit: 40 },
    { day: 'F', vendor: 50, audit: 55 },
    { day: 'S', vendor: 70, audit: 45 },
    { day: 'S', vendor: 55, audit: 30 },
];

export default function VendorDashboardNew() {
    const [goals, setGoals] = useState([
        { id: 1, text: 'Review 3 vendor contracts', checked: true },
        { id: 2, text: 'Complete audit report', checked: false },
        { id: 3, text: 'Update procurement policy', checked: false },
        { id: 4, text: 'Schedule team meeting', checked: false },
    ]);

    const toggleGoal = (id) => {
        setGoals(goals.map(goal =>
            goal.id === id ? { ...goal, checked: !goal.checked } : goal
        ));
    };

    // Scroll reveal animation on mount
    useEffect(() => {
        const cards = document.querySelectorAll('.glass-card');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('reveal');
                    }
                });
            },
            { threshold: 0.1 }
        );

        cards.forEach((card) => observer.observe(card));
        return () => observer.disconnect();
    }, []);

    return (
        <div className="dashboard-glassmorphic-new">
            {/* Sidebar */}
            <aside className="dashboard-sidebar-new">
                {/* Logo */}
                <div className="sidebar-logo-new">
                    <div className="sidebar-logo-icon-new">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                        </svg>
                    </div>
                    <div className="sidebar-logo-text-new">ProcureSense</div>
                </div>

                {/* Menu */}
                <nav className="sidebar-menu-new">
                    <div className="sidebar-menu-item-new active">
                        <LayoutDashboard className="sidebar-menu-icon-new" size={20} />
                        <span>Dashboard</span>
                    </div>
                    <div className="sidebar-menu-item-new">
                        <Calendar className="sidebar-menu-icon-new" size={20} />
                        <span>Calendar</span>
                    </div>
                    <div className="sidebar-menu-item-new">
                        <CheckSquare className="sidebar-menu-icon-new" size={20} />
                        <span>My Tasks</span>
                    </div>
                    <div className="sidebar-menu-item-new">
                        <BarChart3 className="sidebar-menu-icon-new" size={20} />
                        <span>Statistics</span>
                    </div>
                    <div className="sidebar-menu-item-new">
                        <FileText className="sidebar-menu-icon-new" size={20} />
                        <span>Documents</span>
                    </div>
                </nav>

                {/* Integrations */}
                <div className="sidebar-section-new">
                    <div className="sidebar-section-title-new">INTEGRATIONS</div>
                    <div className="sidebar-integration-item-new">
                        <Slack className="sidebar-integration-icon-new" size={18} />
                        <span>Slack</span>
                    </div>
                    <div className="sidebar-integration-item-new">
                        <BookOpen className="sidebar-integration-icon-new" size={18} />
                        <span>Notion</span>
                    </div>
                    <div className="sidebar-add-plugin-new">
                        <Plus size={14} />
                        <span>Add new plugin</span>
                    </div>
                </div>

                {/* Teams */}
                <div className="sidebar-section-new">
                    <div className="sidebar-section-title-new">TEAMS</div>
                    <div className="sidebar-teams-new">
                        <div className="sidebar-team-circle-new sidebar-team-seo-new">PO</div>
                        <div className="sidebar-team-circle-new sidebar-team-marketing-new">VN</div>
                    </div>
                </div>

                {/* Settings */}
                <div className="sidebar-settings-new">
                    <Settings size={20} />
                    <span>Settings</span>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main-new">
                {/* Header with Create Button */}
                <header className="dashboard-header-new">
                    <h1 className="dashboard-greeting-new">Hi, Procurement Officer!</h1>
                    <div className="dashboard-header-actions">
                        <button className="create-btn-new">
                            <Plus size={16} />
                            Create
                        </button>
                        <button className="icon-btn-new">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                                <circle cx="11" cy="11" r="8" />
                                <path d="M21 21l-4.35-4.35" />
                            </svg>
                        </button>
                        <button className="icon-btn-new">
                            <Bell size={18} />
                        </button>
                        <div className="user-avatar-new">
                            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                            </svg>
                        </div>
                    </div>
                </header>

                {/* Top Row - Main Stats */}
                <div className="card-grid-top-new">
                    {/* Overall Information Card */}
                    <div className="glass-card overall-info-card-new">
                        <div className="overall-info-header-new">
                            <h2 className="overall-info-title-new">Overall Information</h2>
                            <div className="overall-info-actions-new">
                                <button className="icon-btn-new-small">
                                    <Share2 size={16} />
                                </button>
                                <button className="icon-btn-new-small">
                                    <MoreHorizontal size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="overall-info-stats-new">
                            <div className="stat-large-new">
                                <div className="stat-number-new">43</div>
                                <div className="stat-label-new">Tasks done<br />for all time</div>
                            </div>
                            <div className="stat-large-new">
                                <div className="stat-number-new">2</div>
                                <div className="stat-label-new">Projects are<br />stopped</div>
                            </div>
                        </div>

                        <div className="overall-info-metrics-new">
                            <div className="metric-box-new">
                                <div className="metric-icon-new">
                                    <Clock size={20} />
                                </div>
                                <div className="metric-number-new">28</div>
                                <div className="metric-label-new">Projects</div>
                            </div>
                            <div className="metric-box-new">
                                <div className="metric-icon-new">
                                    <RefreshCw size={20} />
                                </div>
                                <div className="metric-number-new">14</div>
                                <div className="metric-label-new">In Progress</div>
                            </div>
                            <div className="metric-box-new">
                                <div className="metric-icon-new">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M9 12l2 2 4-4" />
                                    </svg>
                                </div>
                                <div className="metric-number-new">11</div>
                                <div className="metric-label-new">Completed</div>
                            </div>
                        </div>
                    </div>

                    {/* Weekly Progress Card */}
                    <div className="glass-card weekly-progress-card-new">
                        <div className="card-header-new">
                            <h3 className="card-title-new">Weekly progress</h3>
                            <button className="icon-btn-new-small">
                                <RefreshCw size={14} />
                            </button>
                        </div>
                        <div className="chart-legend-new">
                            <div className="legend-item-new">
                                <div className="legend-dot-new legend-dot-vendor-new"></div>
                                <span>Vendor</span>
                            </div>
                            <div className="legend-item-new">
                                <div className="legend-dot-new legend-dot-audit-new"></div>
                                <span>Audit</span>
                            </div>
                        </div>
                        <div className="chart-container-new">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={weeklyData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis
                                        dataKey="day"
                                        stroke="rgba(255,255,255,0.3)"
                                        tick={{ fill: '#999', fontSize: 12 }}
                                    />
                                    <YAxis
                                        stroke="rgba(255,255,255,0.3)"
                                        tick={{ fill: '#999', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'rgba(0,0,0,0.9)',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            borderRadius: '8px',
                                            color: '#fff'
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="vendor"
                                        stroke="#ffffff"
                                        strokeWidth={2}
                                        dot={{ fill: '#ffffff', r: 4 }}
                                        animationDuration={1500}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="audit"
                                        stroke="#666666"
                                        strokeWidth={2}
                                        dot={{ fill: '#666666', r: 4 }}
                                        animationDuration={1500}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Month Progress Card */}
                    <div className="glass-card month-progress-card-new">
                        <div className="card-header-new">
                            <h3 className="card-title-new">Month progress</h3>
                            <button className="icon-btn-new-small">
                                <RefreshCw size={14} />
                            </button>
                        </div>
                        <div className="progress-label-new">+20% compared to last month</div>
                        <div className="progress-ring-container-new">
                            <svg className="progress-ring-new" width="140" height="140">
                                <circle
                                    cx="70"
                                    cy="70"
                                    r="60"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.1)"
                                    strokeWidth="12"
                                />
                                <circle
                                    className="progress-ring-circle-new"
                                    cx="70"
                                    cy="70"
                                    r="60"
                                    fill="none"
                                    stroke="#ffffff"
                                    strokeWidth="12"
                                    strokeDasharray="377"
                                    strokeDashoffset="75"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="progress-ring-text-new">120%</div>
                        </div>
                        <div className="progress-legend-new">
                            <div className="progress-legend-item-new">
                                <div className="progress-legend-dot-new"></div>
                                <span>Vendor</span>
                            </div>
                            <div className="progress-legend-item-new">
                                <div className="progress-legend-dot-new"></div>
                                <span>Audit</span>
                            </div>
                            <div className="progress-legend-item-new">
                                <div className="progress-legend-dot-new"></div>
                                <span>Projects</span>
                            </div>
                        </div>
                        <button className="download-btn-new">
                            <Share2 size={16} />
                            <Download size={16} />
                            Download Report
                        </button>
                    </div>
                </div>

                {/* Middle Section - Tasks */}
                <div className="card-grid-middle-new">
                    {/* Month Goals */}
                    <div className="glass-card month-goals-card-new">
                        <div className="goals-header-new">
                            <h3 className="card-title-new">Month goals:</h3>
                            <div className="goals-actions-new">
                                <button className="icon-btn-new-small">
                                    <RefreshCw size={14} />
                                </button>
                                <button className="icon-btn-new-small">
                                    <Edit2 size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="goals-list-new">
                            {goals.map((goal) => (
                                <div key={goal.id} className="goal-item-new" onClick={() => toggleGoal(goal.id)}>
                                    <div className={`goal-checkbox-new ${goal.checked ? 'checked' : ''}`}>
                                        {goal.checked && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <path d="M2 6L5 9L10 3" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className={`goal-text-new ${goal.checked ? 'completed' : ''}`}>
                                        {goal.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Task 1 */}
                    <div className="glass-card task-card-new">
                        <div className="task-header-new">
                            <MoreHorizontal size={18} className="task-menu-new" />
                        </div>
                        <div className="task-icon-container-new">
                            <Gift className="task-icon-new" size={28} />
                        </div>
                        <div className="task-content-new">
                            <div className="task-title-new">Process vendor payment</div>
                            <div className="task-subtitle-new">for quarterly contract</div>
                        </div>
                        <div className="task-footer-new">
                            <div className="task-date-new">Today</div>
                            <button className="task-notification-btn-new">
                                <Bell size={16} />
                            </button>
                        </div>
                        <div className="task-actions-overlay-new">
                            <button className="task-action-btn-new">
                                <Pin size={14} />
                            </button>
                            <button className="task-action-btn-new">
                                <Edit2 size={14} />
                            </button>
                            <button className="task-action-btn-new">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Task 2 */}
                    <div className="glass-card task-card-new">
                        <div className="task-header-new">
                            <MoreHorizontal size={18} className="task-menu-new" />
                        </div>
                        <div className="task-icon-container-new">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                        </div>
                        <div className="task-content-new">
                            <div className="task-title-new">Supplier audit</div>
                            <div className="task-subtitle-new">scheduled for Tuesday</div>
                        </div>
                        <div className="task-footer-new">
                            <div className="task-date-new">02.05.2025</div>
                            <button className="task-notification-btn-new">
                                <Bell size={16} />
                            </button>
                        </div>
                        <div className="task-actions-overlay-new">
                            <button className="task-action-btn-new">
                                <Pin size={14} />
                            </button>
                            <button className="task-action-btn-new">
                                <Edit2 size={14} />
                            </button>
                            <button className="task-action-btn-new">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Add Task Card */}
                    <div className="glass-card add-task-card-new">
                        <div className="add-task-icon-new">
                            <Plus size={32} />
                        </div>
                        <div className="add-task-text-new">Add task</div>
                    </div>
                </div>

                {/* Projects Section */}
                <div className="section-header-new">
                    <h2 className="section-title-new">Last Projects</h2>
                    <div className="section-controls-new">
                        <span className="sort-label-new">Sort by</span>
                        <button className="control-btn-new">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <rect width="3" height="3" x="1" y="1" rx="1" />
                                <rect width="3" height="3" x="6.5" y="1" rx="1" />
                                <rect width="3" height="3" x="12" y="1" rx="1" />
                                <rect width="3" height="3" x="1" y="6.5" rx="1" />
                                <rect width="3" height="3" x="6.5" y="6.5" rx="1" />
                                <rect width="3" height="3" x="12" y="6.5" rx="1" />
                                <rect width="3" height="3" x="1" y="12" rx="1" />
                                <rect width="3" height="3" x="6.5" y="12" rx="1" />
                                <rect width="3" height="3" x="12" y="12" rx="1" />
                            </svg>
                        </button>
                        <button className="control-btn-new active">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <rect width="16" height="3" rx="1" />
                                <rect width="16" height="3" y="6.5" rx="1" />
                                <rect width="16" height="3" y="13" rx="1" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="card-grid-projects-new">
                    {/* Project 1 */}
                    <div className="glass-card project-card-new">
                        <div className="project-header-new">
                            <div>
                                <h3 className="project-title-new">New Vendor Onboarding</h3>
                                <div className="project-status-new in-process">
                                    <div className="project-status-dot-new"></div>
                                    <span>In-process</span>
                                </div>
                            </div>
                            <button className="project-icon-btn-new">
                                <Clock size={16} />
                            </button>
                        </div>
                        <p className="project-description-new">
                            Streamlining vendor registration workflow and compliance verification.
                        </p>
                    </div>

                    {/* Project 2 */}
                    <div className="glass-card project-card-new">
                        <div className="project-header-new">
                            <div>
                                <h3 className="project-title-new">Contract Renewal</h3>
                                <div className="project-status-new completed">
                                    <div className="project-status-dot-new"></div>
                                    <span>Completed</span>
                                </div>
                            </div>
                            <button className="project-icon-btn-new">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="8" cy="8" r="6" />
                                    <path d="M6 8l1.5 1.5L11 6" />
                                </svg>
                            </button>
                        </div>
                        <p className="project-description-new">
                            Annual contract renewals completed for all major suppliers.
                        </p>
                    </div>

                    {/* Project 3 */}
                    <div className="glass-card project-card-new">
                        <div className="project-header-new">
                            <div>
                                <h3 className="project-title-new">Supplier Audit Phase 2</h3>
                                <div className="project-status-new in-progress">
                                    <div className="project-status-dot-new"></div>
                                    <span>In-progress</span>
                                </div>
                            </div>
                            <button className="project-icon-btn-new">
                                <Clock size={16} />
                            </button>
                        </div>
                        <p className="project-description-new">
                            Comprehensive audit of tier-1 suppliers focusing on compliance.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
