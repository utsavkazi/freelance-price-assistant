
import React, { useState, useEffect } from 'react';
import { CONFIG } from './constants';
import { 
  CalculationResult,
  PricingMode
} from './types';

const App: React.FC = () => {
  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(CONFIG.defaultTheme);
  const isDarkMode = theme === 'dark';

  // Pricing Logic State
  const [pricingMode, setPricingMode] = useState<PricingMode>('fixed');
  const [hourlyRate, setHourlyRate] = useState<number>(CONFIG.defaultHourlyRate);

  // Form State
  const [projectType, setProjectType] = useState<string>('Simple Website');
  const [featureCount, setFeatureCount] = useState<number>(1);
  const [complexity, setComplexity] = useState<string>('Low');
  const [deadline, setDeadline] = useState<string>('Normal');
  const [risk, setRisk] = useState<string>('Clear requirements');
  const [maintenance, setMaintenance] = useState<boolean>(false);
  
  // Results State
  const [result, setResult] = useState<CalculationResult | null>(null);

  // Apply body background colors on theme change
  useEffect(() => {
    const transitionClass = 'transition-colors duration-500';
    if (isDarkMode) {
      document.body.className = `bg-[#020617] text-slate-100 min-h-screen ${transitionClass}`;
    } else {
      document.body.className = `bg-slate-50 text-slate-900 min-h-screen ${transitionClass}`;
    }
  }, [isDarkMode]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: CONFIG.currency,
    }).format(val);
  };

  const calculatePrice = () => {
    const typeScore = CONFIG.scoring.projectType[projectType] || 0;
    const featBracket = CONFIG.scoring.features.find(f => featureCount <= f.max);
    const featureScore = featBracket ? featBracket.points : 15;
    const complexityScore = CONFIG.scoring.complexity[complexity] || 0;
    const deadlineScore = CONFIG.scoring.deadline[deadline] || 0;
    const riskScore = CONFIG.scoring.risk[risk] || 0;

    const totalScore = typeScore + featureScore + complexityScore + deadlineScore + riskScore;
    const estimatedHours = totalScore * CONFIG.hourlyMultiplier;

    let basePrice = 0;
    if (pricingMode === 'fixed') {
      const bracket = CONFIG.priceBrackets.find(b => totalScore >= b.min && totalScore <= b.max);
      basePrice = bracket ? bracket.price : 1500;
    } else {
      basePrice = estimatedHours * hourlyRate;
    }

    const modifiersApplied: CalculationResult['modifiersApplied'] = [];
    let currentPrice = basePrice;

    if (deadline === 'Urgent') {
      const amount = currentPrice * CONFIG.modifiers.urgentPercentage;
      modifiersApplied.push({
        label: 'Urgent Deadline (+20%)',
        amount: amount,
        calculation: `${formatCurrency(currentPrice)} * 0.20`
      });
      currentPrice += amount;
    }

    if (risk === 'Very unclear') {
      const amount = currentPrice * CONFIG.modifiers.unclearPercentage;
      modifiersApplied.push({
        label: 'Very Unclear Risk (+15%)',
        amount: amount,
        calculation: `${formatCurrency(currentPrice)} * 0.15`
      });
      currentPrice += amount;
    }

    if (maintenance) {
      modifiersApplied.push({
        label: 'Maintenance Agreement (Flat)',
        amount: CONFIG.modifiers.maintenanceFlat,
        calculation: `+${formatCurrency(CONFIG.modifiers.maintenanceFlat)}`
      });
      currentPrice += CONFIG.modifiers.maintenanceFlat;
    }

    setResult({
      scores: {
        type: typeScore,
        features: featureScore,
        complexity: complexityScore,
        deadline: deadlineScore,
        risk: riskScore
      },
      totalScore,
      estimatedHours,
      basePrice,
      modifiersApplied,
      finalPrice: currentPrice,
      mode: pricingMode,
      appliedRate: pricingMode === 'hourly' ? hourlyRate : undefined
    });

    if (window.innerWidth < 1024) {
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const resetForm = () => {
    setProjectType('Simple Website');
    setFeatureCount(1);
    setComplexity('Low');
    setDeadline('Normal');
    setRisk('Clear requirements');
    setMaintenance(false);
    setResult(null);
    setPricingMode('fixed');
    setHourlyRate(CONFIG.defaultHourlyRate);
  };

  const copyQuote = () => {
    if (!result) return;
    const methodStr = result.mode === 'fixed' ? 'Fixed Price' : `Hourly Rate (${formatCurrency(result.appliedRate || 0)}/hr)`;
    
    const text = `
Freelance Project Quote
-----------------------------------
Methodology: ${methodStr}
Project Type: ${projectType}
Features: ${featureCount}
Complexity: ${complexity}
Deadline: ${deadline}
Client Risk: ${risk}
Maintenance: ${maintenance ? 'Yes' : 'No'}

Pricing Breakdown:
- Total Complexity Score: ${result.totalScore}
- Estimated Effort: ${result.estimatedHours.toFixed(1)} hours
- Base Price: ${formatCurrency(result.basePrice)}
${result.modifiersApplied.map(m => `- ${m.label}: ${formatCurrency(m.amount)}`).join('\n')}

Final Suggested Price: ${formatCurrency(result.finalPrice)}
-----------------------------------
Generated by PriceWise Assistant
    `.trim();

    navigator.clipboard.writeText(text).then(() => {
      alert('Quote summary copied to clipboard!');
    });
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className={`min-h-screen transition-all duration-300 ${isDarkMode ? 'dark' : ''}`}>
      {/* Top Brand Navbar */}
      <nav className="border-b border-slate-200/50 dark:border-slate-800/50 backdrop-blur-xl sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-10 h-10 bg-[#10b981] rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/10 group-hover:scale-105 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">PriceWise</span>
            </div>
            
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-lg bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all border border-slate-200 dark:border-slate-700 active:scale-95 shadow-sm"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      <div className="relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-96 bg-gradient-to-b from-emerald-500/5 to-transparent dark:from-emerald-500/10 dark:to-transparent pointer-events-none blur-3xl opacity-50"></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 relative z-10">
          <header className="mb-16 md:mb-24 text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-light tracking-tight mb-6 flex flex-wrap justify-center items-center gap-x-4">
              <span className="text-slate-300 dark:text-slate-800 font-extralight">Freelance</span> 
              <span className="text-[#10b981] font-medium italic">Pricing</span> 
              <span className="text-slate-300 dark:text-slate-800 font-extralight">Assistant</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
              Objective, data-driven quoting for independent professionals. Move from guesswork to professional, defensible price recommendations.
            </p>
          </header>

          <main className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 lg:gap-24 items-start">
            <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60 dark:border-slate-800/60 transition-all">
              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Pricing Methodology</label>
                  <div className="flex p-1.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <button 
                      onClick={() => setPricingMode('fixed')}
                      className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${pricingMode === 'fixed' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                      Fixed Price
                    </button>
                    <button 
                      onClick={() => setPricingMode('hourly')}
                      className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${pricingMode === 'hourly' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                      Hourly Rate
                    </button>
                  </div>
                </div>

                {pricingMode === 'hourly' && (
                  <div className="space-y-3 fade-in">
                    <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Hourly Rate ({CONFIG.currency})</label>
                    <div className="relative group">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <input 
                        type="number"
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full pl-10 pr-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all text-lg font-medium"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Project Type</label>
                    <select 
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_1.25rem_center] bg-no-repeat focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                    >
                      {Object.keys(CONFIG.scoring.projectType).map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Feature Count</label>
                    <input 
                      type="number"
                      min="1"
                      value={featureCount}
                      onChange={(e) => setFeatureCount(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Technical Complexity</label>
                  <div className="grid grid-cols-3 gap-4">
                    {['Low', 'Medium', 'High'].map(level => (
                      <button
                        key={level}
                        onClick={() => setComplexity(level)}
                        className={`py-4 text-xs font-black uppercase tracking-widest rounded-2xl border transition-all ${
                          complexity === level 
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-sm' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Deadline</label>
                    <select 
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_1.25rem_center] bg-no-repeat focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                    >
                      {Object.keys(CONFIG.scoring.deadline).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Risk Level</label>
                    <select 
                      value={risk}
                      onChange={(e) => setRisk(e.target.value)}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[right_1.25rem_center] bg-no-repeat focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all"
                    >
                      {Object.keys(CONFIG.scoring.risk).map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-4 pt-2">
                  <div className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-slate-200 dark:bg-slate-700">
                    <input 
                      type="checkbox"
                      id="maintenance"
                      checked={maintenance}
                      onChange={(e) => setMaintenance(e.target.checked)}
                      className="sr-only peer"
                    />
                    <label htmlFor="maintenance" className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${maintenance ? 'translate-x-5' : 'translate-x-0'}`}></label>
                    <div className={`absolute inset-0 rounded-full transition-colors ${maintenance ? 'bg-emerald-500' : 'transparent'}`}></div>
                  </div>
                  <label htmlFor="maintenance" className="text-sm font-medium text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                    Include monthly maintenance? (+{formatCurrency(CONFIG.modifiers.maintenanceFlat)}/mo)
                  </label>
                </div>

                <div className="pt-10 flex flex-col sm:flex-row gap-5">
                  <button 
                    onClick={calculatePrice}
                    className="flex-[2] bg-slate-900 dark:bg-emerald-600 text-white font-black uppercase tracking-widest text-xs py-5 px-10 rounded-[1.5rem] hover:bg-black dark:hover:bg-emerald-500 active:scale-[0.98] transition-all shadow-2xl shadow-slate-200/50 dark:shadow-emerald-900/20"
                  >
                    Generate Proposal
                  </button>
                  <button 
                    onClick={resetForm}
                    className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-widest py-5 px-10 rounded-[1.5rem] hover:bg-slate-50 dark:hover:bg-slate-750 active:scale-[0.98] transition-all"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </section>

            <section id="results-section" className={`transition-all duration-700 ${result ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-8 lg:translate-y-0 pointer-events-none'}`}>
              <div className="lg:sticky lg:top-32 space-y-10">
                {result ? (
                  <div className="fade-in bg-white dark:bg-slate-900 p-8 sm:p-12 rounded-[3rem] shadow-2xl border border-emerald-100/30 dark:border-emerald-900/20 ring-12 ring-emerald-50/20 dark:ring-emerald-950/20">
                    <div className="mb-12 text-center lg:text-left">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 mb-4 block">
                        {result.mode === 'fixed' ? 'Fixed Fee Recommendation' : 'Proposed Investment'}
                      </span>
                      <div className="flex flex-col sm:flex-row items-baseline justify-center lg:justify-start gap-3">
                        <h2 className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tighter">
                          {formatCurrency(result.finalPrice)}
                        </h2>
                        <span className="text-slate-300 dark:text-slate-600 font-black text-2xl tracking-tight">{CONFIG.currency}</span>
                      </div>
                    </div>

                    <div className="space-y-8 pt-10 border-t border-slate-100 dark:border-slate-800">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Complexity</span>
                          <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{result.totalScore}</span>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Hours Est.</span>
                          <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{result.estimatedHours.toFixed(1)}h</span>
                        </div>
                      </div>

                      <div className="space-y-5">
                        <div className="flex justify-between text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                          <span>Breakdown</span>
                          <span>Value</span>
                        </div>
                        
                        <div className="flex justify-between items-center group">
                          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {result.mode === 'fixed' ? 'Tier Base Rate' : `Labor (${result.estimatedHours.toFixed(1)}h @ ${formatCurrency(result.appliedRate || 0)})`}
                          </span>
                          <span className="text-sm text-slate-900 dark:text-slate-100 font-bold">{formatCurrency(result.basePrice)}</span>
                        </div>

                        {result.modifiersApplied.map((mod, i) => (
                          <div key={i} className="flex justify-between items-start fade-in" style={{ animationDelay: `${(i + 1) * 100}ms` }}>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{mod.label}</span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-600 font-mono font-bold tracking-tight">{mod.calculation}</span>
                            </div>
                            <span className={`text-sm font-bold ${mod.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                              {mod.amount >= 0 ? '+' : ''}{formatCurrency(mod.amount)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <button 
                        onClick={copyQuote}
                        className="w-full mt-10 bg-slate-950 dark:bg-white text-white dark:text-slate-950 py-5 rounded-3xl font-black uppercase tracking-widest text-xs hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-4 shadow-xl"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                        Copy Proposal Text
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-4 border-dashed border-slate-100 dark:border-slate-800/50 p-16 sm:p-24 rounded-[4rem] flex flex-col items-center justify-center text-center bg-white/30 dark:bg-slate-900/20 backdrop-blur-sm transition-all hover:border-emerald-500/10">
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] mb-8 shadow-sm ring-1 ring-slate-100 dark:ring-slate-700/50 transition-all scale-90 sm:scale-100">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-200 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] text-sm">Waiting for Scope</h3>
                    <p className="text-slate-300 dark:text-slate-600 text-sm mt-5 max-w-xs mx-auto leading-loose font-medium">Define your project parameters to generate a defensible, high-value investment proposal.</p>
                  </div>
                )}
              </div>
            </section>
          </main>

          <footer className="mt-24 text-center text-slate-400 dark:text-slate-600 text-xs font-bold uppercase tracking-[0.3em]">
            <p>© {new Date().getFullYear()} PriceWise Assistant. Professional pricing for modern builders.</p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default App;
