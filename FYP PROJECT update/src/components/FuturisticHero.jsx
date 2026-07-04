import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './FuturisticHero.css';

const FuturisticHero = () => {
    const heroRef = useRef(null);
    const particlesRef = useRef(null);
    const cubeRef = useRef(null);
    const wordRef = useRef(null);
    const titleRef = useRef(null);
    const glowRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Define all text lines to animate (LINE-BY-LINE, not word-by-word)
            const textLines = [
                'Hello!',
                'Welcome to the Future of Procurement…',
                'Smarter Decisions',
                'Automated Workflows',
                'AI That Understands Your Needs.',
                'Introducing',
                'ProcureSense AI'
            ];

            // Apple-style timing: slow, elegant, human-like
            const lineDuration = 2.2;      // How long each line stays visible (very slow)
            const fadeInDuration = 1.0;    // Smooth fade in
            const fadeOutDuration = 0.8;   // Smooth fade out
            const lineGap = 0.4;           // Pause between lines
            const lineCycleDuration = lineDuration + lineGap;

            // Create master timeline with initial delay
            const tl = gsap.timeline({ delay: 0.8 });

            // Animate each line sequentially
            textLines.forEach((line, index) => {
                const startTime = index * lineCycleDuration;
                const isLastLine = index === textLines.length - 1;

                // Set the line content
                tl.call(() => {
                    if (wordRef.current) {
                        wordRef.current.textContent = line;
                    }
                }, [], startTime);

                // Animate line in: smooth fade + upward float
                tl.fromTo(wordRef.current,
                    {
                        opacity: 0,
                        y: 40,
                        scale: 0.96,
                        filter: 'blur(8px)'
                    },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: 'blur(0px)',
                        duration: fadeInDuration,
                        ease: 'power3.out',
                    },
                    startTime
                );

                // Subtle glow pulse during visibility (Apple-style micro-animation)
                tl.to(wordRef.current,
                    {
                        textShadow: '0 0 40px rgba(250, 250, 250, 0.6), 0 0 80px rgba(250, 250, 250, 0.4), 0 0 120px rgba(250, 250, 250, 0.2)',
                        duration: 0.6,
                        yoyo: true,
                        repeat: 1,
                        ease: 'sine.inOut'
                    },
                    startTime + 0.4
                );

                // Fade out the line COMPLETELY before next line appears
                if (!isLastLine) {
                    tl.to(wordRef.current,
                        {
                            opacity: 0,
                            y: -30,
                            scale: 0.98,
                            filter: 'blur(6px)',
                            duration: fadeOutDuration,
                            ease: 'power2.in'
                        },
                        startTime + lineDuration - fadeOutDuration
                    );
                } else {
                    // Last line ("ProcureSense AI") stays visible longer then transforms into title
                    tl.to(wordRef.current,
                        {
                            opacity: 0,
                            y: -20,
                            scale: 1.05,
                            filter: 'blur(4px)',
                            duration: 1.2,
                            ease: 'power2.inOut'
                        },
                        startTime + lineDuration + 0.5
                    );
                }
            });

            // Show the final title "ProcureSense AI" with dramatic entrance
            const titleStartTime = textLines.length * lineCycleDuration + 1.0;

            tl.fromTo(titleRef.current,
                {
                    opacity: 0,
                    y: 60,
                    scale: 0.85,
                    filter: 'blur(12px)'
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    duration: 2.0,
                    ease: 'power4.out'
                },
                titleStartTime
            );

            // Animate the permanent glow behind title (soft and elegant)
            tl.fromTo(glowRef.current,
                {
                    opacity: 0,
                    scale: 0.7
                },
                {
                    opacity: 0.6,
                    scale: 1.4,
                    duration: 2.0,
                    ease: 'power2.out'
                },
                titleStartTime
            );

            // Add continuous pulsing to the title glow (very subtle)
            tl.to(glowRef.current,
                {
                    scale: 1.6,
                    opacity: 0.4,
                    duration: 3.5,
                    ease: 'sine.inOut',
                    repeat: -1,
                    yoyo: true
                },
                titleStartTime + 2.0
            );

            // Animate 3D cube rotation (slower for elegance)
            gsap.to(cubeRef.current, {
                rotationY: 360,
                rotationX: 360,
                duration: 30,
                ease: 'none',
                repeat: -1
            });

            // Animate particles (very light and floating)
            const particles = particlesRef.current?.querySelectorAll('.particle');
            particles?.forEach((particle, i) => {
                gsap.to(particle, {
                    y: `random(-150, 150)`,
                    x: `random(-80, 80)`,
                    opacity: 'random(0.1, 0.4)',
                    duration: `random(5, 10)`,
                    ease: 'sine.inOut',
                    repeat: -1,
                    yoyo: true,
                    delay: i * 0.15
                });
            });

        }, heroRef);

        return () => ctx.revert();
    }, []);

    // Generate particles - Performance Optimization: Reduce count on mobile
    const generateParticles = () => {
        const particleCount = typeof window !== 'undefined' && window.innerWidth < 768 ? 25 : 50;
        return Array.from({ length: particleCount }, (_, i) => (
            <div
                key={i}
                className="particle"
                style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                }}
            />
        ));
    };

    return (
        <div ref={heroRef} className="futuristic-hero">
            {/* Animated Grid Background */}
            <div className="grid-background"></div>

            {/* Hologram Mesh */}
            <div className="hologram-mesh"></div>

            {/* Binary/Micro Text Background */}
            <div className="binary-text">
                <span>01001000 01100101 01101100 01101100 01101111</span>
                <span>01000001 01001001 00100000 01010000 01110010</span>
                <span>01101111 01100011 01110101 01110010 01100101</span>
            </div>

            {/* Floating Particles */}
            <div ref={particlesRef} className="particles-container">
                {generateParticles()}
            </div>

            {/* 3D Rotating Cube */}
            <div className="cube-container">
                <div ref={cubeRef} className="cube">
                    <div className="cube-face front"></div>
                    <div className="cube-face back"></div>
                    <div className="cube-face right"></div>
                    <div className="cube-face left"></div>
                    <div className="cube-face top"></div>
                    <div className="cube-face bottom"></div>
                </div>
            </div>

            {/* Main Content */}
            <div className="hero-content">
                <div className="text-container">
                    {/* Single word display - shows one word at a time */}
                    <div
                        ref={wordRef}
                        className="hero-word"
                    >
                    </div>

                    {/* Final title - appears at the end and stays */}
                    <div className="title-wrapper">
                        <div ref={glowRef} className="title-glow"></div>
                        <h1
                            ref={titleRef}
                            className="hero-title"
                        >
                            ProcureSense AI
                        </h1>
                    </div>
                </div>
            </div>

            {/* Scan Lines Effect */}
            <div className="scan-lines"></div>
        </div>
    );
};

export default FuturisticHero;
