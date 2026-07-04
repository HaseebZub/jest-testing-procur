import { useEffect, useState, useRef, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import './landing.css' // Import CSS directly for proper bundling

// Lazy load heavy components for better initial load performance
const FuturisticHero = lazy(() => import('./FuturisticHero'))

// Loading fallback component
const SectionLoader = () => (
    <div style={{
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000'
    }}>
        <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255, 255, 255, 0.1)',
            borderTop: '3px solid #fff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
        }} />
        <style>{`
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `}</style>
    </div>
)

const ProcureSenseLanding = () => {
    const navigate = useNavigate()
    const [isNavScrolled, setIsNavScrolled] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [activeFaq, setActiveFaq] = useState(null)

    const workflowSteps = [
        { number: "01", icon: "📤", title: "Upload Procurement CSV", description: "Simply upload your procurement data in CSV format" },
        { number: "02", icon: "🔍", title: "AI Analyzes Vendor Data", description: "Our AI engine processes and analyzes all vendor information" },
        { number: "03", icon: "📈", title: "Risk Scores Generated", description: "Comprehensive risk assessment scores are calculated" },
        { number: "04", icon: "💡", title: "Smart Recommendations", description: "Actionable insights and optimization recommendations" },
        { number: "05", icon: "🔔", title: "Real-time Alerts", description: "Instant notifications for critical procurement events" },
        { number: "06", icon: "📋", title: "RFQ & Bid Management", description: "Create RFQs, invite vendors, and evaluate bids from one place" },
        { number: "07", icon: "🧾", title: "Invoice Matching", description: "Validate vendor invoices against PO and delivery data automatically" },
        { number: "08", icon: "✅", title: "Contract & Approval Flow", description: "Route contracts for admin approval and activate them for vendors" }
    ]

    const features = [
        { icon: "🤖", title: "AI Vendor Risk Assessment", description: "Advanced machine learning algorithms analyze vendor performance, financial stability, and compliance history." },
        { icon: "💰", title: "Service Cost Optimization", description: "Identify cost-saving opportunities through intelligent price benchmarking and negotiation insights." },
        { icon: "📊", title: "Data-driven Insights", description: "Real-time analytics and comprehensive dashboards for informed procurement decisions." },
        { icon: "⚡", title: "Automated Workflows", description: "Streamline approval processes and reduce manual tasks with intelligent automation." }
    ]

    const stats = [
        { value: "10,000+", label: "ACTIVE USERS" },
        { value: "47%", label: "RISK REDUCTION" },
        { value: "2M+", label: "TRANSACTIONS ANALYZED" },
        { value: "99.9%", label: "UPTIME" }
    ]

    const faqs = [
        { question: "What is ProcureSense AI?", answer: "ProcureSense AI is an intelligent procurement platform that uses advanced AI and machine learning to optimize vendor management, reduce risks, and streamline procurement workflows." },
        { question: "How does the AI risk assessment work?", answer: "Our AI analyzes multiple data points including vendor performance history, financial stability, compliance records, and market trends to generate comprehensive risk scores." },
        { question: "Can I integrate ProcureSense with existing systems?", answer: "Yes, ProcureSense AI offers robust API integration capabilities and supports seamless connection with popular ERP and procurement systems." },
        { question: "What kind of support do you provide?", answer: "We provide 24/7 enterprise-grade support, dedicated account managers, onboarding assistance, and comprehensive documentation and training materials." },
        { question: "Is my data secure?", answer: "Absolutely. We use bank-level encryption, comply with SOC 2 and ISO 27001 standards, and maintain strict data privacy protocols to protect your information." }
    ]

    useEffect(() => {
        document.documentElement.style.scrollBehavior = 'smooth'

        const handleScroll = () => {
            setIsNavScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => {
            window.removeEventListener('scroll', handleScroll)
        }
    }, [])

    return (
        <div className="landing-page">
            <Navigation isScrolled={isNavScrolled} isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />

            <Suspense fallback={<SectionLoader />}>
                <FuturisticHero />
            </Suspense>

            <StatsSection stats={stats} />
            <FeaturesSection features={features} />
            <WorkflowStackSection steps={workflowSteps} />
            <RealTimeAnalyticsSection />
            <ClientsSection />
            <TestimonialsSection />
            <FAQSection faqs={faqs} activeFaq={activeFaq} setActiveFaq={setActiveFaq} />
            <Footer />
        </div>
    )
}

const Navigation = ({ isScrolled, isMobileMenuOpen, setIsMobileMenuOpen }) => (
    <motion.nav
        className={`landing-nav ${isScrolled ? 'scrolled' : ''}`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.6, 0.05, 0.01, 0.9] }}
    >
        <div className="container">
            <div className="nav-content">
                {/* Enhanced Logo with Icon */}
                <motion.div
                    className="nav-logo"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <motion.span
                        className="logo-icon"
                        animate={{
                            rotate: [0, 360],
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                    >
                        ⚡
                    </motion.span>
                    <span className="logo-text">ProcureSense AI</span>
                </motion.div>

                {/* Navigation Links */}
                <div className="nav-links">
                    <motion.a
                        href="#features"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                    >
                        Features
                    </motion.a>
                    <motion.a
                        href="#workflow"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                    >
                        How It Works
                    </motion.a>
                    <motion.a
                        href="#analytics"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                    >
                        Analytics
                    </motion.a>
                    <motion.a
                        href="#testimonials"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                    >
                        Testimonials
                    </motion.a>
                    <motion.a
                        href="#faqs"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                    >
                        FAQs
                    </motion.a>
                </div>

                {/* CTA Button */}
                <motion.button
                    className="nav-cta-button"
                    whileHover={{
                        scale: 1.05,
                        boxShadow: "0 10px 30px rgba(255, 255, 255, 0.2)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.href = '/login'}
                >
                    <span>Get Started</span>
                    <motion.span
                        className="arrow-icon"
                        initial={{ x: 0 }}
                        whileHover={{ x: 5 }}
                    >
                        →
                    </motion.span>
                </motion.button>

                {/* Mobile Menu Toggle */}
                <motion.button
                    className="mobile-menu-toggle"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    whileTap={{ scale: 0.9 }}
                >
                    <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
                    <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
                    <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
                </motion.button>
            </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
            {isMobileMenuOpen && (
                <motion.div
                    className="mobile-menu"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <a href="#features" onClick={() => setIsMobileMenuOpen(false)}>Features</a>
                    <a href="#workflow" onClick={() => setIsMobileMenuOpen(false)}>How It Works</a>
                    <a href="#analytics" onClick={() => setIsMobileMenuOpen(false)}>Analytics</a>
                    <a href="#testimonials" onClick={() => setIsMobileMenuOpen(false)}>Testimonials</a>
                    <a href="#faqs" onClick={() => setIsMobileMenuOpen(false)}>FAQs</a>
                    <button className="nav-cta-button mobile" onClick={() => window.location.href = '/login'}>
                        Get Started →
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    </motion.nav>
)

// Animated Counter Component
const AnimatedCounter = ({ value, duration = 2 }) => {
    const [count, setCount] = useState(0)
    const ref = useRef(null)
    const isInView = useInView(ref, { once: true })
    const [hasAnimated, setHasAnimated] = useState(false)

    useEffect(() => {
        if (!isInView || hasAnimated) return

        // Parse the number from the value string
        const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''))
        const suffix = value.replace(/[0-9.,]/g, '') // Get the suffix (%, +, M, K, etc.)

        setHasAnimated(true)
        let startTime = null

        const animate = (currentTime) => {
            if (!startTime) startTime = currentTime
            const progress = Math.min((currentTime - startTime) / (duration * 1000), 1)

            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4)
            const currentCount = easeOutQuart * numericValue

            setCount(currentCount)

            if (progress < 1) {
                requestAnimationFrame(animate)
            }
        }

        requestAnimationFrame(animate)
    }, [isInView, value, duration, hasAnimated])

    // Format the count with appropriate decimals
    const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''))
    const suffix = value.replace(/[0-9.,]/g, '')
    const hasDecimal = value.includes('.')
    const hasComma = value.includes(',')

    let displayValue
    if (hasDecimal) {
        displayValue = count.toFixed(1)
    } else {
        displayValue = Math.floor(count).toString()
        // Add comma for thousands
        if (hasComma && displayValue.length > 3) {
            displayValue = displayValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        }
    }

    return <span ref={ref}>{displayValue}{suffix}</span>
}

const StatsSection = ({ stats }) => (
    <section className="stats-section" style={{ background: '#000', padding: '8rem 0 6rem' }}>
        <div className="container">
            <div className="stats-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '2rem',
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        className="premium-stat-card"
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.15, duration: 0.6 }}
                        whileHover={{
                            y: -8,
                            boxShadow: '0 20px 60px rgba(255, 255, 255, 0.15)'
                        }}
                        style={{
                            background: 'linear-gradient(135deg, rgba(18, 18, 18, 0.9), rgba(10, 10, 10, 0.95))',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            borderRadius: '20px',
                            padding: '2.5rem 2rem',
                            textAlign: 'center',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                            position: 'relative',
                            overflow: 'hidden',
                            cursor: 'pointer'
                        }}
                    >
                        {/* Subtle gradient overlay */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '2px',
                            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)'
                        }} />

                        <motion.h3
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
                            style={{
                                color: '#FAFAFA',
                                fontSize: '3rem',
                                fontWeight: '800',
                                marginBottom: '0.75rem',
                                lineHeight: 1,
                                background: 'linear-gradient(135deg, #FAFAFA 0%, #DEDEDE 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-1px'
                            }}
                        >
                            <AnimatedCounter value={stat.value} duration={2} />
                        </motion.h3>

                        <p style={{
                            color: '#9ca3af',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            letterSpacing: '1.5px',
                            textTransform: 'uppercase'
                        }}>
                            {stat.label}
                        </p>
                    </motion.div>
                ))}
            </div>
        </div>
    </section>
)

const FeaturesSection = ({ features }) => (
    <section className="features-section" id="features" style={{ background: '#000', padding: '6rem 0' }}>
        <div className="container">
            <motion.h2 className="section-title" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ color: '#fff', textShadow: '0 0 40px rgba(255, 255, 255, 0.3)' }}>Powerful Features for Modern Procurement</motion.h2>
            <div className="features-grid">
                {features.map((feature, index) => (
                    <motion.div key={index} className="feature-card" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(255, 255, 255, 0.15)" }} style={{ background: 'rgba(20, 20, 20, 0.6)', border: '1px solid rgba(255, 255, 255, 0.1)', boxShadow: '0 4px 20px rgba(255, 255, 255, 0.05)' }}>
                        <div className="feature-icon" style={{ fontSize: '3rem' }}>{feature.icon}</div>
                        <h3 style={{ color: '#fff' }}>{feature.title}</h3>
                        <p style={{ color: '#C3C3C3' }}>{feature.description}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    </section>
)

const WorkflowStackSection = ({ steps }) => {
    const sectionRef = useRef(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 })

    return (
        <section className="workflow-section" id="workflow" ref={sectionRef} style={{
            padding: '8rem 0',
            background: 'linear-gradient(135deg, #000 0%, #0A0A0A 50%, #000 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Particles */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.3,
                pointerEvents: 'none'
            }}>
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        initial={{ y: 0, x: Math.random() * 100 + '%', opacity: 0 }}
                        animate={{
                            y: ['0%', '-100%'],
                            opacity: [0, 0.5, 0]
                        }}
                        transition={{
                            duration: Math.random() * 10 + 15,
                            repeat: Infinity,
                            delay: Math.random() * 5,
                            ease: 'linear'
                        }}
                        style={{
                            position: 'absolute',
                            width: Math.random() * 4 + 2 + 'px',
                            height: Math.random() * 4 + 2 + 'px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #fff, #e0e0e0)',
                            boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)'
                        }}
                    />
                ))}
            </div>

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    style={{ textAlign: 'center', marginBottom: '5rem' }}
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={isInView ? { scale: 1 } : {}}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        style={{
                            display: 'inline-block',
                            padding: '0.5rem 1.5rem',
                            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05))',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '50px',
                            marginBottom: '1.5rem',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            color: '#fff',
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase'
                        }}
                    >
                        ⚡ Simple Process
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0 }}
                        animate={isInView ? { opacity: 1 } : {}}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        style={{
                            fontSize: '3.5rem',
                            fontWeight: '800',
                            background: 'linear-gradient(135deg, #fff 0%, #e0e0e0 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            marginBottom: '1rem',
                            lineHeight: 1.2
                        }}
                    >
                        How ProcureSense AI Works
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={isInView ? { opacity: 1 } : {}}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        style={{
                            fontSize: '1.125rem',
                            color: '#C3C3C3',
                            maxWidth: '600px',
                            margin: '0 auto'
                        }}
                    >
                        Transform your procurement process in eight simple steps
                    </motion.p>
                </motion.div>

                {/* Steps Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem',
                    marginBottom: '3rem'
                }}>
                    {steps.map((step, index) => (
                        <WorkflowCard key={index} step={step} index={index} isInView={isInView} />
                    ))}
                </div>

                {/* Animated Flow Line */}
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={isInView ? { scaleX: 1 } : {}}
                    transition={{ duration: 1.5, delay: 0.5 }}
                    style={{
                        height: '2px',
                        background: 'linear-gradient(90deg, transparent, #DEDEDE, #C3C3C3, transparent)',
                        transformOrigin: 'left',
                        margin: '3rem 0'
                    }}
                />

                {/* CTA Button */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, delay: 1 }}
                    style={{ textAlign: 'center' }}
                >
                    <motion.button
                        whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(255, 255, 255, 0.3)' }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            padding: '1rem 3rem',
                            fontSize: '1.125rem',
                            fontWeight: '600',
                            color: '#000',
                            background: '#FAFAFA',
                            border: 'none',
                            borderRadius: '50px',
                            cursor: 'pointer',
                            boxShadow: '0 10px 30px rgba(255, 255, 255, 0.2)'
                        }}
                    >
                        Get Started Now →
                    </motion.button>
                </motion.div>
            </div>
        </section>
    )
}

const WorkflowCard = ({ step, index, isInView }) => {
    const [isHovered, setIsHovered] = useState(false)

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.6 + index * 0.15 }}
            whileHover={{ y: -10 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            style={{
                position: 'relative',
                background: 'linear-gradient(135deg, rgba(20, 20, 20, 0.6), rgba(10, 10, 10, 0.8))',
                borderRadius: '24px',
                padding: '2.5rem',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                overflow: 'hidden',
                cursor: 'pointer'
            }}
        >
            {/* Gradient Glow Effect */}
            <motion.div
                animate={{
                    opacity: isHovered ? 1 : 0,
                    scale: isHovered ? 1.5 : 1
                }}
                transition={{ duration: 0.3 }}
                style={{
                    position: 'absolute',
                    top: '-50%',
                    right: '-50%',
                    width: '200%',
                    height: '200%',
                    background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1), transparent)',
                    pointerEvents: 'none'
                }}
            />

            {/* Step Number */}
            <motion.div
                animate={{
                    scale: isHovered ? 1.1 : 1,
                    rotate: isHovered ? 360 : 0
                }}
                transition={{ duration: 0.5 }}
                style={{
                    position: 'absolute',
                    top: '1.5rem',
                    right: '1.5rem',
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem',
                    fontWeight: '700',
                    color: '#000',
                    boxShadow: '0 8px 20px rgba(255, 255, 255, 0.3)'
                }}
            >
                {step.number}
            </motion.div>

            {/* Icon */}
            <motion.div
                animate={{
                    scale: isHovered ? 1.2 : 1,
                    rotate: isHovered ? [0, -10, 10, 0] : 0
                }}
                transition={{ duration: 0.5 }}
                style={{
                    fontSize: '3rem',
                    marginBottom: '1.5rem',
                    filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.3))'
                }}
            >
                {step.icon}
            </motion.div>

            {/* Title */}
            <h3 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: '#FAFAFA',
                marginBottom: '1rem',
                position: 'relative',
                zIndex: 1
            }}>
                {step.title}
            </h3>

            {/* Description */}
            <p style={{
                fontSize: '1rem',
                color: '#B8B8B8',
                lineHeight: 1.6,
                position: 'relative',
                zIndex: 1
            }}>
                {step.description}
            </p>

            {/* Animated Border */}
            <motion.div
                animate={{
                    opacity: isHovered ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '24px',
                    padding: '2px',
                    background: 'linear-gradient(135deg, #DEDEDE, #C3C3C3)',
                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'exclude',
                    maskComposite: 'exclude',
                    pointerEvents: 'none'
                }}
            />
        </motion.div>
    )
}

const RealTimeAnalyticsSection = () => {
    const sectionRef = useRef(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.3 })

    const analyticsStats = [
        { icon: '📊', label: 'TOTAL SPEND', value: '$2.4M', change: '+12% vs last month', changeColor: '#10b981' },
        { icon: '⚠️', label: 'HIGH RISK', value: '23', change: '-8 from last week', changeColor: '#10b981' },
        { icon: '✅', label: 'COMPLIANT', value: '94%', change: '+3% improvement', changeColor: '#10b981' },
        { icon: '🔔', label: 'ALERTS', value: '5', change: '2 critical', changeColor: '#ef4444' }
    ]

    const barHeights = [65, 82, 45, 90, 72, 88, 55, 78, 95, 68, 75, 85]

    return (
        <section className="analytics-section" id="analytics" ref={sectionRef} style={{
            padding: '6rem 0',
            background: 'linear-gradient(135deg, #000 0%, #0A0A0A 100%)',
            position: 'relative'
        }}>
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    style={{
                        background: 'rgba(20, 20, 20, 0.6)',
                        borderRadius: '24px',
                        padding: '3rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(20px)'
                    }}
                >
                    {/* Header */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '3rem',
                        flexWrap: 'wrap',
                        gap: '1rem'
                    }}>
                        <div>
                            <motion.h2
                                initial={{ opacity: 0, x: -30 }}
                                animate={isInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                style={{
                                    fontSize: '2.5rem',
                                    fontWeight: '700',
                                    color: '#fff',
                                    marginBottom: '0.5rem'
                                }}
                            >
                                Real-time Analytics Dashboard
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0, x: -30 }}
                                animate={isInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                style={{
                                    fontSize: '1rem',
                                    color: '#C3C3C3'
                                }}
                            >
                                Monitor your procurement metrics in real-time
                            </motion.p>
                        </div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={isInView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.75rem 1.5rem',
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '50px',
                                border: '1px solid rgba(255, 255, 255, 0.2)'
                            }}
                        >
                            <motion.span
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: '#FAFAFA',
                                    boxShadow: '0 0 10px #FAFAFA',
                                    display: 'inline-block'
                                }}
                            />
                            <span style={{ color: '#FAFAFA', fontWeight: '500', fontSize: '0.875rem' }}>Live</span>
                        </motion.div>
                    </div>

                    {/* Stats Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '3rem'
                    }}>
                        {analyticsStats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                                whileHover={{ y: -5 }}
                                style={{
                                    background: 'rgba(30, 30, 30, 0.5)',
                                    padding: '1.5rem',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255, 255, 255, 0.05)'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    marginBottom: '0.75rem'
                                }}>
                                    <span style={{ fontSize: '1.25rem' }}>{stat.icon}</span>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        color: '#B8B8B8',
                                        fontWeight: '600',
                                        letterSpacing: '0.05em'
                                    }}>
                                        {stat.label}
                                    </span>
                                </div>
                                <motion.div
                                    initial={{ scale: 0.5 }}
                                    animate={isInView ? { scale: 1 } : {}}
                                    transition={{ duration: 0.5, delay: 1 + index * 0.1 }}
                                    style={{
                                        fontSize: '2rem',
                                        fontWeight: '700',
                                        color: '#FAFAFA',
                                        marginBottom: '0.5rem'
                                    }}
                                >
                                    {stat.value}
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={isInView ? { opacity: 1 } : {}}
                                    transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
                                    style={{
                                        fontSize: '0.875rem',
                                        color: stat.changeColor,
                                        fontWeight: '500'
                                    }}
                                >
                                    {stat.change}
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Animated Bar Chart */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        height: '200px',
                        gap: '0.5rem',
                        padding: '0 1rem'
                    }}>
                        {barHeights.map((height, index) => (
                            <motion.div
                                key={index}
                                initial={{ height: 0, opacity: 0 }}
                                animate={isInView ? {
                                    height: `${height}%`,
                                    opacity: 1
                                } : {}}
                                transition={{
                                    duration: 1,
                                    delay: 1.5 + index * 0.05,
                                    ease: "easeOut"
                                }}
                                whileHover={{
                                    scale: 1.05,
                                    background: 'linear-gradient(180deg, #DEDEDE 0%, #C3C3C3 100%)'
                                }}
                                style={{
                                    flex: 1,
                                    background: 'linear-gradient(180deg, #B8B8B8 0%, #C3C3C3 100%)',
                                    borderRadius: '8px 8px 0 0',
                                    minWidth: '20px',
                                    cursor: 'pointer',
                                    position: 'relative'
                                }}
                            >
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    whileHover={{ opacity: 1 }}
                                    style={{
                                        position: 'absolute',
                                        top: '-30px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: 'rgba(0, 0, 0, 0.9)',
                                        color: '#FAFAFA',
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '6px',
                                        fontSize: '0.75rem',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {height}%
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    )
}

const ClientsSection = () => {
    const clients = ["ACME Corp", "TechVision", "GlobalTrade", "InnovateCo"]
    return (
        <section className="clients-section" id="clients" style={{ background: '#000', padding: '6rem 0' }}>
            <div className="container">
                <motion.h2 className="section-title" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} style={{ color: '#FAFAFA' }}>Trusted by Industry Leaders</motion.h2>
                <div className="clients-carousel">
                    <motion.div className="clients-track" animate={{ x: [0, -1000] }} transition={{ x: { repeat: Infinity, repeatType: "loop", duration: 20, ease: "linear" } }}>
                        {[...clients, ...clients, ...clients].map((client, index) => (
                            <motion.div key={index} className="client-logo" whileHover={{ scale: 1.05, y: -5 }} style={{ background: 'rgba(20, 20, 20, 0.6)', border: '1px solid rgba(250, 250, 250, 0.1)' }}><span style={{ color: '#C3C3C3' }}>{client}</span></motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    )
}

const TestimonialsSection = () => {
    const [isPaused, setIsPaused] = useState(false)

    const allTestimonials = [
        {
            text: "ProcureSense AI has transformed our vendor management process. The risk assessment feature helped us identify and avoid potentially problematic suppliers before signing contracts.",
            author: "Sarah Johnson",
            role: "Chief Procurement Officer",
            image: "/assets/user_avatar.png"
        },
        {
            text: "We've reduced procurement costs by 32% while improving vendor quality. The AI-driven insights are incredibly accurate and actionable.",
            author: "Michael Chen",
            role: "VP of Operations",
            image: "/assets/user_avatar.png"
        },
        {
            text: "The automated vendor risk scoring has saved our team countless hours. What used to take days now happens instantly with better accuracy.",
            author: "Emma Rodriguez",
            role: "Supply Chain Manager",
            image: "/assets/user_avatar.png"
        },
        {
            text: "Real-time alerts for vendor compliance issues have been game-changing. We can now proactively manage risks before they become problems.",
            author: "David Patterson",
            role: "Compliance Director",
            image: "/assets/user_avatar.png"
        },
        {
            text: "The cost optimization recommendations are spot-on. ProcureSense identified savings opportunities we would have never found manually.",
            author: "Lisa Anderson",
            role: "Financial Controller",
            image: "/assets/user_avatar.png"
        },
        {
            text: "Managing 500+ vendors used to be overwhelming. Now with ProcureSense AI, we have complete visibility and control over our entire supplier network.",
            author: "James Wilson",
            role: "Procurement Director",
            image: "/assets/user_avatar.png"
        },
        {
            text: "The platform's ability to predict vendor performance issues before they occur has improved our supply chain reliability dramatically.",
            author: "Rachel Kim",
            role: "Operations Manager",
            image: "/assets/user_avatar.png"
        },
        {
            text: "ProcureSense AI integrates seamlessly with our ERP system. The implementation was smooth and the ROI was evident within the first quarter.",
            author: "Thomas Martinez",
            role: "IT Director",
            image: "/assets/user_avatar.png"
        },
        {
            text: "The data-driven vendor recommendations have helped us build stronger, more reliable supplier relationships while reducing costs.",
            author: "Jennifer Taylor",
            role: "Strategic Sourcing Lead",
            image: "/assets/user_avatar.png"
        },
        {
            text: "From contract management to performance tracking, ProcureSense AI has become an indispensable tool for our procurement team.",
            author: "Robert Greene",
            role: "Senior Buyer",
            image: "/assets/user_avatar.png"
        }
    ]

    return (
        <section className="testimonials-section" id="testimonials" style={{
            padding: '6rem 0',
            background: '#000',
            overflow: 'hidden'
        }}>
            <div className="container">
                <motion.h2
                    className="section-title"
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{
                        fontSize: '3.5rem',
                        fontWeight: '700',
                        color: '#FAFAFA',
                        textAlign: 'center',
                        marginBottom: '1rem'
                    }}
                >
                    Loved by people all over the universe
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    style={{
                        textAlign: 'center',
                        color: '#C3C3C3',
                        fontSize: '1.125rem',
                        marginBottom: '4rem'
                    }}
                >
                    Trusted by procurement professionals worldwide. See how ProcureSense AI is transforming vendor management and procurement operations.
                </motion.p>

                <div
                    style={{
                        position: 'relative',
                        width: '100%',
                        overflow: 'hidden'
                    }}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <motion.div
                        animate={{
                            x: isPaused ? undefined : [-1200, 0]
                        }}
                        transition={{
                            x: {
                                repeat: Infinity,
                                repeatType: "loop",
                                duration: 30,
                                ease: "linear"
                            }
                        }}
                        style={{
                            display: 'flex',
                            gap: '1.5rem',
                            marginBottom: '1.5rem',
                            width: 'fit-content'
                        }}
                    >
                        {[...allTestimonials.slice(0, 3), ...allTestimonials.slice(0, 3), ...allTestimonials.slice(0, 3)].map((testimonial, index) => (
                            <TestimonialCard key={`row1-${index}`} testimonial={testimonial} />
                        ))}
                    </motion.div>

                    <motion.div
                        animate={{
                            x: isPaused ? undefined : [0, -1200]
                        }}
                        transition={{
                            x: {
                                repeat: Infinity,
                                repeatType: "loop",
                                duration: 30,
                                ease: "linear"
                            }
                        }}
                        style={{
                            display: 'flex',
                            gap: '1.5rem',
                            marginBottom: '1.5rem',
                            width: 'fit-content'
                        }}
                    >
                        {[...allTestimonials.slice(3, 7), ...allTestimonials.slice(3, 7), ...allTestimonials.slice(3, 7)].map((testimonial, index) => (
                            <TestimonialCard key={`row2-${index}`} testimonial={testimonial} />
                        ))}
                    </motion.div>

                    <motion.div
                        animate={{
                            x: isPaused ? undefined : [-1200, 0]
                        }}
                        transition={{
                            x: {
                                repeat: Infinity,
                                repeatType: "loop",
                                duration: 30,
                                ease: "linear"
                            }
                        }}
                        style={{
                            display: 'flex',
                            gap: '1.5rem',
                            width: 'fit-content'
                        }}
                    >
                        {[...allTestimonials.slice(7, 10), ...allTestimonials.slice(7, 10), ...allTestimonials.slice(7, 10)].map((testimonial, index) => (
                            <TestimonialCard key={`row3-${index}`} testimonial={testimonial} />
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    )
}

const TestimonialCard = ({ testimonial }) => (
    <motion.div
        whileHover={{ y: -5 }}
        style={{
            background: 'rgba(20, 20, 20, 0.6)',
            borderRadius: '16px',
            padding: '2rem',
            border: '1px solid rgba(250, 250, 250, 0.1)',
            minWidth: '350px',
            maxWidth: '350px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 10px 30px rgba(250, 250, 250, 0.05)'
        }}
    >
        <p style={{
            color: '#FAFAFA',
            fontSize: '0.95rem',
            lineHeight: '1.6',
            marginBottom: '1.5rem',
            minHeight: '100px'
        }}>
            {testimonial.text}
        </p>
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
        }}>
            <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#FAFAFA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000',
                fontSize: '1.25rem',
                fontWeight: '600'
            }}>
                {testimonial.author.charAt(0)}
            </div>
            <div>
                <div style={{
                    color: '#FAFAFA',
                    fontWeight: '600',
                    fontSize: '0.95rem'
                }}>
                    {testimonial.author}
                </div>
                <div style={{
                    color: '#B8B8B8',
                    fontSize: '0.875rem'
                }}>
                    {testimonial.role}
                </div>
            </div>
        </div>
    </motion.div>
)

const FAQSection = ({ faqs, activeFaq, setActiveFaq }) => (
    <section className="faq-section" id="faqs" style={{ background: '#000', padding: '6rem 0' }}>
        <div className="container">
            <motion.h2 className="section-title" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ color: '#FAFAFA' }}>Frequently Asked Questions</motion.h2>
            <div className="faq-list">
                {faqs.map((faq, index) => (
                    <motion.div key={index} className={`faq-item ${activeFaq === index ? 'active' : ''}`} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} style={{ background: 'rgba(20, 20, 20, 0.6)', border: '1px solid rgba(250, 250, 250, 0.1)', borderRadius: '12px', marginBottom: '1rem', overflow: 'hidden' }}>
                        <button className="faq-question" onClick={() => setActiveFaq(activeFaq === index ? null : index)} style={{ color: '#FAFAFA', background: 'transparent', width: '100%', padding: '1.5rem', textAlign: 'left', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '600' }}>
                            {faq.question}
                            <motion.span className="faq-icon" animate={{ rotate: activeFaq === index ? 180 : 0 }} style={{ color: '#C3C3C3' }}>▼</motion.span>
                        </button>
                        <AnimatePresence>
                            {activeFaq === index && (
                                <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} style={{ padding: '0 1.5rem 1.5rem' }}>
                                    <p style={{ color: '#C3C3C3' }}>{faq.answer}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>
        </div>
    </section>
)

const Footer = () => (
    <footer className="footer" style={{ background: 'linear-gradient(180deg, #000 0%, #080808 100%)', padding: '4.5rem 0 2rem', color: '#FAFAFA' }}>
        <div className="container">
            <motion.div className="footer-content" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '3rem', marginBottom: '3rem', padding: '2rem', border: '1px solid rgba(250,250,250,0.12)', borderRadius: '20px', background: 'rgba(255,255,255,0.02)' }}>
                <div className="footer-brand" style={{ flex: '1 1 300px' }}>
                    <h3 style={{ fontSize: '1.6rem', marginBottom: '1rem', color: '#FAFAFA', fontWeight: '800' }}>ProcureSense AI</h3>
                    <p style={{ color: '#C3C3C3' }}>Transform your procurement with intelligent AI automation</p>
                </div>
                <div className="footer-links" style={{ display: 'flex', gap: '4rem', flex: '1 1 400px' }}>
                    <div className="footer-column">
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#FAFAFA', fontWeight: '600' }}>Product</h4>
                        <a href="#features" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>Features</a>
                        <a href="#pricing" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>Pricing</a>
                        <a href="#integrations" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>Integrations</a>
                    </div>
                    <div className="footer-column">
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#FAFAFA', fontWeight: '600' }}>Company</h4>
                        <a href="#about" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>About</a>
                        <a href="#careers" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>Careers</a>
                        <a href="#contact" style={{ display: 'block', marginBottom: '0.5rem', color: '#C3C3C3', textDecoration: 'none' }}>Contact</a>
                    </div>
                </div>
            </motion.div>
            <div className="footer-bottom" style={{ borderTop: '1px solid rgba(250, 250, 250, 0.15)', paddingTop: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#DEDEDE', fontWeight: '600' }}>© 2026 ProcureSense AI. All rights reserved.</p>
            </div>
        </div>
    </footer>
)

export default ProcureSenseLanding
