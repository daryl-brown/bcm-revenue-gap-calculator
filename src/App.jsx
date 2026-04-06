import { useState, useEffect, useRef } from "react";

const formatCurrency = (value) => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${Math.round(value)}`;
};

const AnimatedNumber = ({ value, prefix = "$", suffix = "" }) => {
  const [display, setDisplay] = useState(0);
  const prevValue = useRef(0);

  useEffect(() => {
    const start = prevValue.current;
    const end = value;
    const duration = 800;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
      else prevValue.current = end;
    };

    requestAnimationFrame(animate);
  }, [value]);

  const formatted = display >= 1000000
    ? `${(display / 1000000).toFixed(1)}M`
    : display >= 1000
    ? `${Math.round(display / 1000).toLocaleString()}K`
    : display.toLocaleString();

  return <span>{prefix}{formatted}{suffix}</span>;
};

const SliderInput = ({ label, sublabel, value, min, max, step, onChange, format, color }) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ marginBottom: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.5rem" }}>
        <div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: "0.9rem", color: "#1C1917", letterSpacing: "0.01em" }}>{label}</div>
          {sublabel && <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.65rem", color: "#78716C", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: "0.2rem" }}>{sublabel}</div>}
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 600, color: color || "#2D5016" }}>
          {format(value)}
        </div>
      </div>
      <div style={{ position: "relative", height: "6px", background: "#E8F0DC", borderRadius: "3px", cursor: "pointer" }}>
        <div style={{
          position: "absolute", left: 0, top: 0, height: "100%",
          width: `${percentage}%`,
          background: `linear-gradient(90deg, #2D5016, #4A7C1F)`,
          borderRadius: "3px",
          transition: "width 0.1s ease"
        }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            position: "absolute", top: "50%", left: 0, transform: "translateY(-50%)",
            width: "100%", height: "20px", opacity: 0, cursor: "pointer", margin: 0,
            WebkitAppearance: "none"
          }}
        />
        <div style={{
          position: "absolute", top: "50%", left: `${percentage}%`,
          transform: "translate(-50%, -50%)",
          width: "18px", height: "18px",
          background: "#2D5016",
          border: "3px solid white",
          borderRadius: "50%",
          boxShadow: "0 2px 8px rgba(45,80,22,0.4)",
          pointerEvents: "none",
          transition: "left 0.1s ease"
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.4rem" }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", color: "#78716C" }}>{format(min)}</span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", color: "#78716C" }}>{format(max)}</span>
      </div>
    </div>
  );
};

export default function RevenueGapCalculator() {
  const [avgJobValue, setAvgJobValue] = useState(8500);
  const [currentLeadsMonth, setCurrentLeadsMonth] = useState(6);
  const [closeRate, setCloseRate] = useState(65);
  const [campaignLeads, setCampaignLeads] = useState(4);
  const [campaignCloseRate, setCampaignCloseRate] = useState(40);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const currentMonthlyJobs = (currentLeadsMonth * closeRate) / 100;
  const currentMonthlyRevenue = currentMonthlyJobs * avgJobValue;
  const additionalJobs = (campaignLeads * campaignCloseRate) / 100;
  const additionalRevenue = additionalJobs * avgJobValue;
  const annualGap = additionalRevenue * 12;
  const pilotCost = 3000 + (40 * 30);
  const monthlyROI = additionalRevenue > 0 ? ((additionalRevenue - pilotCost) / pilotCost) * 100 : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FDFAF5",
      fontFamily: "'DM Sans', sans-serif",
      padding: "0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400&display=swap');

        * { box-sizing: border-box; }

        .calc-wrapper {
          max-width: 960px;
          margin: 0 auto;
          padding: 3rem 2rem;
        }

        .fade-in {
          opacity: 0;
          transform: translateY(16px);
          animation: fadeUp 0.6s ease forwards;
        }

        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .result-card {
          background: linear-gradient(135deg, #2D3A1A 0%, #1C1917 50%, #0D1409 100%);
          border-radius: 4px;
          padding: 2.5rem;
          color: white;
          position: relative;
          overflow: hidden;
        }

        .result-card::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -20%;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(74,124,31,0.15) 0%, transparent 70%);
          pointer-events: none;
        }

        .input-section {
          background: white;
          border: 1px solid #E8F0DC;
          border-radius: 4px;
          padding: 2rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 2px 12px rgba(45,80,22,0.06);
        }

        .section-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #2D5016;
          border-bottom: 2px solid #2D5016;
          display: inline-block;
          padding-bottom: 4px;
          margin-bottom: 1.5rem;
        }

        .metric-row {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .metric-box {
          flex: 1;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(139,174,90,0.3);
          border-radius: 3px;
          padding: 1.2rem;
          text-align: center;
        }

        .metric-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #8BAE5A;
          margin-bottom: 0.5rem;
        }

        .metric-value {
          font-family: 'Playfair Display', serif;
          font-size: 1.6rem;
          font-weight: 600;
          color: white;
          line-height: 1;
        }

        .gap-hero {
          text-align: center;
          padding: 2rem 0 1.5rem;
        }

        .gap-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #8BAE5A;
          margin-bottom: 0.75rem;
        }

        .gap-amount {
          font-family: 'Playfair Display', serif;
          font-size: 3.5rem;
          font-weight: 600;
          color: white;
          line-height: 1;
          margin-bottom: 0.5rem;
        }

        .gap-period {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          font-weight: 300;
          color: rgba(255,255,255,0.6);
          letter-spacing: 0.05em;
        }

        .divider {
          height: 1px;
          background: rgba(139,174,90,0.2);
          margin: 1.5rem 0;
        }

        .finding-text {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          font-weight: 300;
          color: rgba(255,255,255,0.85);
          line-height: 1.7;
          margin-bottom: 1.5rem;
        }

        .cta-button {
          display: block;
          width: 100%;
          background: #2D5016;
          color: white;
          border: none;
          padding: 1rem 2rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          font-weight: 500;
          letter-spacing: 0.06em;
          cursor: pointer;
          text-align: center;
          border-radius: 2px;
          transition: background 0.2s ease, transform 0.1s ease;
          text-decoration: none;
          margin-top: 1rem;
        }

        .cta-button:hover {
          background: #4A7C1F;
          transform: translateY(-1px);
        }

        .bcm-wordmark {
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #78716C;
          text-align: center;
          margin-top: 2rem;
        }

        @media (max-width: 600px) {
          .metric-row { flex-direction: column; }
          .gap-amount { font-size: 2.5rem; }
          .calc-wrapper { padding: 2rem 1rem; }
        }
      `}</style>

      <div className="calc-wrapper">

        {/* Header */}
        <div className="fade-in" style={{ marginBottom: "2.5rem", animationDelay: "0.1s" }}>
          <div className="section-label">Brown Cow Media</div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
            fontWeight: 600,
            color: "#1C1917",
            lineHeight: 1.2,
            margin: "0.75rem 0 0.75rem",
          }}>
            The Revenue Gap<br /><em style={{ fontStyle: "italic", color: "#2D5016" }}>Calculator</em>
          </h1>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "1rem",
            fontWeight: 300,
            color: "#44403C",
            lineHeight: 1.7,
            maxWidth: "520px",
            margin: 0,
          }}>
            Enter your numbers below. We will show you the gap between what your business is currently generating and what a well-run campaign could add - in revenue, per month.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", alignItems: "start" }}>

          {/* Left column - inputs */}
          <div>
            {/* Your business */}
            <div className="input-section fade-in" style={{ animationDelay: "0.2s" }}>
              <div className="section-label">Your Business - Now</div>

              <SliderInput
                label="Average job or project value"
                sublabel="What a typical client spends"
                value={avgJobValue}
                min={1000} max={50000} step={500}
                onChange={setAvgJobValue}
                format={(v) => v >= 1000 ? `$${(v/1000).toFixed(1)}K` : `$${v}`}
              />

              <SliderInput
                label="Qualified enquiries per month"
                sublabel="Leads you currently receive"
                value={currentLeadsMonth}
                min={1} max={40} step={1}
                onChange={setCurrentLeadsMonth}
                format={(v) => `${v} leads`}
              />

              <SliderInput
                label="Current close rate"
                sublabel="How many enquiries convert"
                value={closeRate}
                min={10} max={90} step={5}
                onChange={setCloseRate}
                format={(v) => `${v}%`}
              />
            </div>

            {/* Campaign inputs */}
            <div className="input-section fade-in" style={{ animationDelay: "0.3s" }}>
              <div className="section-label">With a Campaign Running</div>

              <SliderInput
                label="Additional leads from campaign"
                sublabel="Conservative estimate, month one"
                value={campaignLeads}
                min={1} max={20} step={1}
                onChange={setCampaignLeads}
                format={(v) => `${v} leads`}
              />

              <SliderInput
                label="Campaign lead close rate"
                sublabel="Cold leads convert lower - this is honest"
                value={campaignCloseRate}
                min={10} max={70} step={5}
                onChange={setCampaignCloseRate}
                format={(v) => `${v}%`}
              />
            </div>

            {/* Current baseline */}
            <div className="input-section fade-in" style={{ animationDelay: "0.4s", background: "#F5F0E8", border: "none" }}>
              <div className="section-label">Your Current Baseline</div>
              <div className="metric-row" style={{ margin: 0 }}>
                <div style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#78716C", marginBottom: "0.4rem" }}>Jobs / month</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", fontWeight: 600, color: "#2D5016" }}>
                    <AnimatedNumber value={Math.round(currentMonthlyJobs * 10) / 10} prefix="" suffix="" />
                  </div>
                </div>
                <div style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#78716C", marginBottom: "0.4rem" }}>Monthly revenue</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.8rem", fontWeight: 600, color: "#2D5016" }}>
                    <AnimatedNumber value={Math.round(currentMonthlyRevenue)} prefix="$" suffix="" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column - results */}
          <div className="fade-in" style={{ animationDelay: "0.4s", position: "sticky", top: "2rem" }}>
            <div className="result-card">

              <div className="gap-label">Revenue Gap - Annual</div>
              <div className="gap-hero" style={{ padding: "0.5rem 0 1.5rem" }}>
                <div className="gap-amount">
                  <AnimatedNumber value={Math.round(annualGap)} prefix="$" />
                </div>
                <div className="gap-period">estimated per year left uncaptured</div>
              </div>

              <div className="divider" />

              <div className="metric-row">
                <div className="metric-box">
                  <div className="metric-label">Added monthly</div>
                  <div className="metric-value">
                    <AnimatedNumber value={Math.round(additionalRevenue)} prefix="$" />
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">New jobs / mo</div>
                  <div className="metric-value">
                    <AnimatedNumber value={Math.round(additionalJobs * 10) / 10} prefix="" />
                  </div>
                </div>
              </div>

              <div className="metric-row" style={{ marginBottom: 0 }}>
                <div className="metric-box">
                  <div className="metric-label">Pilot investment</div>
                  <div className="metric-value" style={{ fontSize: "1.2rem" }}>$4,200<span style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}>/mo</span></div>
                </div>
                <div className="metric-box">
                  <div className="metric-label">Est. monthly ROI</div>
                  <div className="metric-value" style={{ color: monthlyROI > 0 ? "#8BAE5A" : "rgba(255,255,255,0.4)", fontSize: "1.2rem" }}>
                    <AnimatedNumber value={Math.round(monthlyROI)} prefix="" suffix="%" />
                  </div>
                </div>
              </div>

              <div className="divider" />

              <p className="finding-text">
                Based on your numbers, your business has a <strong style={{ color: "white" }}>
                  <AnimatedNumber value={Math.round(annualGap)} prefix="$" />
                </strong> annual revenue gap - work your ideal clients represent that your current pipeline is not capturing.
                {additionalRevenue > pilotCost
                  ? ` A single additional job per month from the campaign more than covers the pilot investment.`
                  : ` The pilot investment is $4,200 per month. Adjust the campaign figures to see your break-even point.`}
              </p>

              <div style={{
                background: "rgba(139,174,90,0.12)",
                border: "1px solid rgba(139,174,90,0.3)",
                borderRadius: "3px",
                padding: "1rem 1.2rem",
                marginBottom: "0.5rem"
              }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#8BAE5A", marginBottom: "0.5rem" }}>What this means</div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", fontWeight: 300, color: "rgba(255,255,255,0.75)", lineHeight: 1.6, margin: 0 }}>
                  These are conservative estimates using your own figures. A Revenue Gap Audit call turns this into a specific campaign recommendation for your business - with honest numbers attached.
                </p>
              </div>

              <a
                href="https://browncowmedia.com.au/apply"
                className="cta-button"
              >
                Book Your Revenue Gap Audit - Free, 30 Minutes
              </a>
            </div>

            <div style={{
              marginTop: "1rem",
              padding: "1rem",
              background: "#F5F0E8",
              border: "1px solid #E8F0DC",
              borderRadius: "3px"
            }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.6rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#78716C", marginBottom: "0.5rem" }}>A note on these numbers</div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.8rem", fontWeight: 300, color: "#44403C", lineHeight: 1.65, margin: 0 }}>
                Campaign lead estimates are conservative and based on a $30-50/day media spend. Close rates on cold traffic are set lower than referral close rates by design. The gap is real. The exact number depends on your market.
              </p>
            </div>
          </div>
        </div>

        <div className="bcm-wordmark fade-in" style={{ animationDelay: "0.6s" }}>
          Brown Cow Media · browncowmedia.com.au · Revenue Gap Calculator · {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
