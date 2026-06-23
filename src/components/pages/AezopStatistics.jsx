/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef, memo } from 'react';

// ============================================================
// Count‑up animation hook (with reduced motion support)
// ============================================================
const useCountUp = (end, shouldAnimate, duration = 1500) => {
  const [count, setCount] = useState(0);
  const animatedRef = useRef(false);
  const frameId = useRef(null);
  const startTimeRef = useRef(null);
  const prefersReducedMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (prefersReducedMotion.current && shouldAnimate) {
      setCount(end);
      return;
    }

    if (shouldAnimate && !animatedRef.current) {
      animatedRef.current = true;
      startTimeRef.current = null;

      const step = (timestamp) => {
        if (!startTimeRef.current) startTimeRef.current = timestamp;
        const elapsed = timestamp - startTimeRef.current;
        const progress = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(ease * end);
        setCount(currentVal);

        if (progress < 1) {
          frameId.current = requestAnimationFrame(step);
        } else {
          setCount(end);
          frameId.current = null;
        }
      };

      frameId.current = requestAnimationFrame(step);
    }

    return () => {
      if (frameId.current) cancelAnimationFrame(frameId.current);
    };
  }, [shouldAnimate, end, duration]);

  return count;
};

// ============================================================
// Individual stat card (memoized)
// ============================================================
const StatCard = memo(({ label, target, suffix = '', prefix = '', duration = 1500, icon, trend }) => {
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const cardRef = useRef(null);
  const count = useCountUp(target, hasBeenVisible, duration);
  const [hasAnimatedPop, setHasAnimatedPop] = useState(false);

  useEffect(() => {
    if (hasBeenVisible && count === target && !hasAnimatedPop) {
      setHasAnimatedPop(true);
    }
  }, [count, target, hasBeenVisible, hasAnimatedPop]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasBeenVisible) {
            setHasBeenVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [hasBeenVisible]);

  const formattedCount = count.toLocaleString();
  const displayValue = `${prefix}${formattedCount}${suffix}`;

  return (
    <div
      ref={cardRef}
      className="stat-card"
      role="article"
      aria-label={`Statistic: ${label}, currently ${displayValue}`}
    >
      {icon && <div className="stat-icon" aria-hidden="true">{icon}</div>}
      <div className="stat-value-wrapper">
        <div
          className={`stat-value ${hasAnimatedPop ? 'count-complete' : ''}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {displayValue}
        </div>
        {trend && <span className="stat-trend" aria-label="Increasing trend">↑ {trend}</span>}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
});

// ============================================================
// Main component – fetches both user and job statistics
// ============================================================
const AezopRealStatistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStatistics = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/public/statistics');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const json = await response.json();
        if (json.status === 'success' && json.data) {
          setStats(json.data);
        } else {
          throw new Error('Invalid response structure');
        }
      } catch (err) {
        console.error('Failed to fetch statistics:', err);
        setError(err.message || 'Unable to load statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  // Stats cards – including Total Projects and Completed Projects
  const statsData = [
    { label: 'Total Users', target: stats?.totalUsers || 0, icon: '👥' },
    { label: 'Freelancers', target: stats?.freelancers || 0, icon: '🛠️' },
    { label: 'Clients', target: stats?.clients || 0, icon: '💼' },
    { label: 'Active Users', target: stats?.activeUsers || 0, icon: '⚡' },
    { label: 'Verified Users', target: stats?.verifiedUsers || 0, icon: '✅' },
    {
      label: 'Verification Rate',
      target: Math.round(stats?.verificationRate || 0),
      suffix: '%',
      icon: '📊'
    },
   
  ];

  // Loading state
  if (loading) {
    return (
      <div className="aezop-stats-section" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="stats-loader">Loading live metrics…</div>
        <style>{`
          .stats-loader {
            font-family: 'Inter', system-ui;
            background: rgba(15, 59, 44, 0.05);
            padding: 1rem 2rem;
            border-radius: 60px;
            color: #0f3b2c;
            font-weight: 500;
          }
        `}</style>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="aezop-stats-section" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="stats-error">⚠️ {error}</div>
        <style>{`
          .stats-error {
            font-family: 'Inter', system-ui;
            background: rgba(239, 68, 68, 0.08);
            padding: 1rem 2rem;
            border-radius: 60px;
            color: #b91c1c;
            font-weight: 500;
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          .aezop-stats-section {
            --primary-dark: #0a2c21;
            --primary: #0f3b2c;
            --primary-light: #1f6e52;
            --accent: #e8b86b;
            --text-muted: #4a5b55;
            --card-bg: #ffffff;
            --shadow-sm: 0 8px 20px -6px rgba(0, 0, 0, 0.05);
            --shadow-hover: 0 12px 28px -8px rgba(0, 0, 0, 0.12);
            --transition: 0.25s ease;
            --radius-card: 1.5rem;
            
            font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            background: radial-gradient(circle at 10% 20%, #f8faf8 0%, #eff3f0 100%);
            position: relative;
          }

          .aezop-stats-section::before {
            content: '';
            position: absolute;
            inset: 0;
            background-image: radial-gradient(#0f3b2c 0.6px, transparent 0.6px);
            background-size: 20px 20px;
            opacity: 0.02;
            pointer-events: none;
          }

          .stats-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem;
            position: relative;
            z-index: 2;
          }

          .stats-header {
            text-align: center;
            margin-bottom: 2rem;
          }

          .live-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            background: rgba(232, 184, 107, 0.12);
            backdrop-filter: blur(2px);
            padding: 0.3rem 1rem;
            border-radius: 40px;
            font-size: 0.7rem;
            font-weight: 600;
            letter-spacing: 0.3px;
            text-transform: uppercase;
            color: var(--primary);
            margin-bottom: 1rem;
            border: 1px solid rgba(232, 184, 107, 0.25);
          }

          .live-dot {
            width: 6px;
            height: 6px;
            background-color: #10b981;
            border-radius: 50%;
            display: inline-block;
            animation: pulseDot 1.5s infinite;
          }

          @keyframes pulseDot {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(1.2); }
          }

          .stats-header h2 {
            font-size: clamp(1.6rem, 5vw, 2.2rem);
            font-weight: 700;
            background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-light) 100%);
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
            margin-bottom: 0.5rem;
            letter-spacing: -0.01em;
          }

          .stats-description {
            font-size: clamp(0.85rem, 3vw, 1rem);
            line-height: 1.4;
            color: var(--text-muted);
            max-width: 580px;
            margin: 0 auto;
          }

          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 1.2rem;
            margin-top: 1rem;
          }

          .stat-card {
            background: var(--card-bg);
            border-radius: var(--radius-card);
            padding: 1.2rem 1rem;
            text-align: center;
            box-shadow: var(--shadow-sm);
            transition: var(--transition);
            border: 1px solid rgba(15, 59, 44, 0.06);
            position: relative;
            overflow: hidden;
          }

          .stat-card::before {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: var(--radius-card);
            padding: 1.5px;
            background: linear-gradient(135deg, var(--accent), var(--primary-light));
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            opacity: 0;
            transition: opacity 0.2s ease;
            pointer-events: none;
          }

          .stat-card:hover {
            transform: translateY(-3px);
            box-shadow: var(--shadow-hover);
            border-color: rgba(232, 184, 107, 0.2);
          }

          .stat-card:hover::before {
            opacity: 1;
          }

          .stat-icon {
            font-size: 1.8rem;
            margin-bottom: 0.5rem;
            display: inline-block;
            transition: transform 0.2s ease;
          }

          .stat-card:hover .stat-icon {
            transform: scale(1.02);
          }

          .stat-value-wrapper {
            display: flex;
            align-items: baseline;
            justify-content: center;
            gap: 0.5rem;
            flex-wrap: wrap;
            margin-bottom: 0.25rem;
          }

          .stat-value {
            font-size: clamp(1.6rem, 5vw, 2.2rem);
            font-weight: 800;
            background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-light) 100%);
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
            line-height: 1.2;
            letter-spacing: -0.02em;
          }

          .stat-value.count-complete {
            animation: gentlePop 0.3s ease-out forwards;
          }

          @keyframes gentlePop {
            0% { transform: scale(1); }
            60% { transform: scale(1.02); }
            100% { transform: scale(1); }
          }

          .stat-trend {
            font-size: 0.7rem;
            font-weight: 600;
            color: #10b981;
            background: rgba(16, 185, 129, 0.1);
            padding: 0.15rem 0.5rem;
            border-radius: 20px;
            white-space: nowrap;
          }

          .stat-label {
            font-size: 0.75rem;
            font-weight: 600;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.04em;
          }

          @media (max-width: 640px) {
            .stats-container {
              padding: 1.8rem 1rem;
            }
            .stats-grid {
              gap: 0.9rem;
            }
            .stat-card {
              padding: 1rem 0.8rem;
            }
            .stat-icon {
              font-size: 1.5rem;
            }
            .stat-label {
              font-size: 0.7rem;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .stat-card,
            .stat-card:hover,
            .stat-icon,
            .live-dot {
              transition: none;
              animation: none;
            }
            .stat-value.count-complete {
              animation: none;
            }
          }
        `}
      </style>

      <section className="aezop-stats-section" aria-label="Real marketplace statistics" role="region">
        <div className="stats-container">
          <div className="stats-header">
            <div className="live-badge">
              <span className="live-dot" aria-hidden="true"></span>
              <span>Live Metrics</span>
            </div>
            <h2>Growing Africa's Digital Workforce</h2>
            <p className="stats-description">
              Real‑time data from {stats?.totalUsers || 0}+ users and {stats?.totalJobs || 0}+ projects building opportunities across the continent.
            </p>
          </div>

          <div className="stats-grid">
            {statsData.map((stat, idx) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                target={stat.target}
                suffix={stat.suffix || ''}
                icon={stat.icon}
                trend={stat.trend}
                duration={1400 + idx * 100}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default AezopRealStatistics;