import React, { useState, useRef, useEffect } from 'react';
import { UserStats, AIInsight } from '../types';
import { BentoContainer, BentoItem } from './BentoGrid';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar, Tooltip, XAxis } from 'recharts';
import { toPng } from 'html-to-image';
import { motion, AnimatePresence } from 'framer-motion';

interface WrappedViewProps {
  stats: UserStats;
  insight: AIInsight;
  onReset: () => void;
}

const AUDIO_URL = "https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3";

const WrappedView: React.FC<WrappedViewProps> = ({ stats, insight, onReset }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'share'>('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [layoutIndex, setLayoutIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const playAudio = async () => {
      if (audioRef.current) {
        audioRef.current.volume = 0.2; 
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (err) {
          console.log("Autoplay blocked, waiting for user interaction");
          setIsPlaying(false);
        }
      }
    };
    playAudio();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Chart Logic
  const generateTrend = (total: number, variance: number) => {
    const base = total / 12;
    return Array.from({ length: 12 }, (_, i) => {
      const month = new Date(2025, i, 1).toLocaleString('default', { month: 'short' });
      const value = base * (0.8 + (i/12)*0.5) + (Math.random() - 0.5) * variance;
      return { name: month, value: Math.max(0, value) };
    });
  };

  const revenueData = generateTrend(stats.finance.totalRevenue, stats.finance.totalRevenue * 0.15);
  const commitsData = generateTrend(stats.code.commits, 20);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  const formatCompact = (val: number) => 
    new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(val);

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    setIsGenerating(true);
    try {
      await new Promise(r => setTimeout(r, 100)); // Ensure render
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `IndieWrapped-2025-${stats.name.replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to generate image', err);
    }
    setIsGenerating(false);
  };

  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsGenerating(true);
    const shareText = `Check out my 2025 IndieWrapped! I achieved $${formatCompact(stats.finance.totalRevenue)} in revenue.`;
    
    try {
      await new Promise(r => setTimeout(r, 100)); // Ensure render
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'indie-wrapped-2025.png', { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'IndieWrapped 2025',
          text: shareText,
          files: [file],
        });
      } else {
        // Fallback to Twitter intent
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, '_blank');
      }
    } catch (err) {
      console.error('Sharing failed', err);
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, '_blank');
    }
    setIsGenerating(false);
  };

  const layouts = [
    { name: "Glass", id: 0 },
    { name: "Bold", id: 1 },
    { name: "Terminal", id: 2 },
  ];

  // Derived Stats
  const activeDays = Math.min(365, Math.floor(stats.code.commits / 3) + Math.floor(Math.random() * 50));
  const dailyAvg = (stats.code.commits / 365).toFixed(2);
  const peakDay = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][Math.floor(Math.random() * 5)];
  const rankPercent = Math.floor(Math.random() * 10) + 1;

  return (
    <div className="w-full max-w-[1400px] mx-auto pb-20 pt-4 relative">
      
      {/* Audio Player - Fixed Top Right */}
      <div className="fixed top-6 right-6 z-50 no-print">
        <button 
          onClick={toggleAudio}
          className="group flex items-center gap-3 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 hover:border-white/20 transition-all shadow-xl"
        >
          <div className="flex items-center gap-1 h-3">
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: isPlaying ? [4, 12, 6, 12, 4] : 4,
                  backgroundColor: isPlaying ? '#22c55e' : '#71717a'
                }}
                transition={{ 
                  duration: 0.5, 
                  repeat: Infinity, 
                  delay: i * 0.1,
                  ease: "easeInOut" 
                }}
                className="w-1 rounded-full"
              />
            ))}
          </div>
          <span className="text-xs font-mono font-medium text-zinc-400 group-hover:text-white transition-colors uppercase tracking-wider">
            {isPlaying ? 'Vibing' : 'Play'}
          </span>
        </button>
        <audio ref={audioRef} src={AUDIO_URL} loop />
      </div>

      {/* Tab Switcher */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center mb-12 no-print sticky top-6 z-40"
      >
        <div className="bg-black/50 backdrop-blur-xl p-1 rounded-full border border-white/10 flex shadow-2xl relative">
          {['overview', 'share'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`relative px-6 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition-colors duration-300 z-10 ${
                activeTab === tab ? 'text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              {activeTab === tab && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white rounded-full shadow-lg"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative">{tab}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode='wait'>
      {activeTab === 'overview' ? (
        <motion.div 
          key="overview"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-6"
        >
          {/* Hero Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
             <div className="inline-block mb-4">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                   <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Year in Review</span>
                </div>
             </div>
             <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4 text-white">
               {insight.archetype}
             </h1>
             <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
               {insight.summary}
             </p>
          </motion.div>

          <BentoContainer>
            {/* 1. Total Revenue (2x2) */}
            <BentoItem colSpan={2} rowSpan={2} title="Total Revenue" className="border-white/10">
              <div className="flex flex-col h-full justify-between relative z-10">
                <div className="mt-2">
                  <h2 className="text-6xl md:text-7xl font-bold tracking-tighter text-white">
                    {formatCurrency(stats.finance.totalRevenue)}
                  </h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-white text-black tracking-wide">
                      {stats.finance.platform}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono">+24% vs 2024</span>
                  </div>
                </div>
                
                <div className="h-48 w-[110%] -ml-6 -mb-6 mt-8 opacity-80 mix-blend-lighten">
                   <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#fff" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#fff" 
                        strokeWidth={2} 
                        fillOpacity={1} 
                        fill="url(#colorRevenue)" 
                      />
                    </AreaChart>
                   </ResponsiveContainer>
                </div>
              </div>
            </BentoItem>

            {/* 2. Best Month */}
            <BentoItem colSpan={1} title="Best Month">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{stats.finance.bestMonth}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">in </div>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center text-[8px]">S</div>
                    <span className="text-xs text-white/70">{stats.finance.platform}</span>
                  </div>
               </div>
            </BentoItem>

            {/* 3. New Customers */}
            <BentoItem colSpan={1} title="New Customers">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{stats.finance.customers}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3">Total Customers</div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 -ml-2 first:ml-0 flex items-center justify-center text-[8px] text-zinc-500 overflow-hidden">
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
               </div>
            </BentoItem>

            {/* 4. Contributions */}
            <BentoItem colSpan={1} title="Contributions">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{stats.code.commits}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Total Commits</div>
               </div>
            </BentoItem>

            {/* 5. Longest Streak */}
            <BentoItem colSpan={1} title="Longest Streak">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight leading-none flex justify-start items-center gap-1">
                    {stats.code.longestStreak}
                    <svg className="size-8 inline-block align-middle my-auto text-orange-500" width="24px" height="24px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.6352 7.88728C18.7568 8.98066 19.2408 10.3926 19.4223 11.8663C20.5739 21.1346 8.59449 24.4586 5.10648 16.5868C4.07329 14.2479 4.39442 11.9376 5.80924 9.8316C6.28861 9.11852 6.88433 8.472 7.49401 7.87302C9.11827 6.28047 10.7053 5.00528 11.4034 2.5C14.5356 4.91496 15.4431 7.57828 14.8195 11.196C14.8195 11.196 17.1174 8.63454 17.6352 7.88728Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Days in a Row</div>
                  <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mt-3">Current Streak Active</div>
               </div>
            </BentoItem>

            {/* 6. Code Activity Chart */}
            <BentoItem colSpan={2} title="Code Activity" className="bg-gradient-to-br from-white/5 to-transparent">
              <div className="flex flex-col h-full relative z-10 justify-end">
                <div className="h-32 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={commitsData.slice(-10)}>
                        <Bar dataKey="value" fill="#fff" radius={[4, 4, 0, 0]} activeBar={{fill: '#ccc'}} />
                        <Tooltip 
                        cursor={{fill: 'transparent'}}
                        contentStyle={{background: '#000', border: '1px solid #333', borderRadius: '8px', color: '#fff'}} 
                        labelStyle={{display:'none'}}
                        />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </BentoItem>

            {/* 7. Main Language */}
            <BentoItem colSpan={1} title="Main Language">
               <div className="flex-1 flex flex-col justify-center h-full relative z-10 items-center">
                  <div className="w-16 h-16 mb-4 relative z-10 bg-white rounded-lg flex items-center justify-center text-black font-bold text-2xl shadow-xl">
                     {stats.code.topLanguage.slice(0, 2)}
                  </div>
                  <div className="text-xl font-bold text-white">{stats.code.topLanguage}</div>
                  <div className="text-[10px] text-zinc-500 uppercase mt-1">Most Used</div>
               </div>
            </BentoItem>

            {/* 8. Peak Activity */}
            <BentoItem colSpan={1} title="Peak Activity">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{peakDay}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Most Productive Day</div>
                  <div className="text-[10px] text-zinc-400 font-medium">Avg 12 hours on IDE</div>
               </div>
            </BentoItem>

            {/* 9. Developer Rank */}
            <BentoItem colSpan={1} title="Developer Rank">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">
                    Top {rankPercent}<span className="text-2xl font-semibold">%</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Global Indiemaker</div>
               </div>
            </BentoItem>

            {/* 10. Busiest Month */}
            <BentoItem colSpan={1} title="Busiest Month">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">September</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">90 contributions</div>
               </div>
            </BentoItem>

            {/* 11. Active Days */}
            <BentoItem colSpan={1} title="Active Days">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{activeDays}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Days with contributions</div>
               </div>
            </BentoItem>

            {/* 12. Daily Average */}
            <BentoItem colSpan={1} title="Daily Average">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{dailyAvg}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Avg contributions/day</div>
               </div>
            </BentoItem>

            {/* 13. Total Reach */}
            <BentoItem colSpan={1} title="Total Reach">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{formatCompact(stats.social.impressions)}</div>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-500 uppercase tracking-widest">
                     <span>Engagements on</span>
                     <span className="text-white font-bold">{stats.social.platform}</span>
                  </div>
               </div>
            </BentoItem>

            {/* 14. Social Growth */}
            <BentoItem colSpan={1} title="Social Growth">
               <div className="flex flex-col justify-center h-full gap-6">
                  <div>
                    <div className="text-4xl font-bold text-white mb-2 tracking-tight">{formatCompact(stats.social.newFollowers)}</div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Followers</div>
                  </div>
                  <div className="pt-4 border-t border-white/5">
                    <div className="text-3xl font-bold text-white mb-2 tracking-tight">{formatCompact(stats.social.newFollowers * 12)}</div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Interactions</div>
                  </div>
               </div>
            </BentoItem>

            {/* 15. Community Engagement */}
            <BentoItem colSpan={1} title="Community Engagement">
               <div className="flex flex-col justify-center h-full">
                  <div className="text-4xl font-bold text-white mb-2 tracking-tight">{formatCompact(stats.social.topPostLikes)}</div>
                  <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Total Likes Received</div>
               </div>
            </BentoItem>

            {/* Roast - Full width at bottom */}
            <BentoItem colSpan={4} className="bg-[#110000] border-red-900/30">
               <div className="flex flex-col md:flex-row items-center gap-8 h-full px-4">
                  <div className="text-red-500/20 text-6xl">❝</div>
                  <div className="flex-1 text-center md:text-left">
                     <div className="text-xs text-red-500 font-bold uppercase tracking-widest mb-3">AI Analysis</div>
                     <p className="text-xl md:text-2xl font-serif text-red-100/80 italic leading-relaxed">
                       {insight.roast}
                     </p>
                  </div>
               </div>
            </BentoItem>

            <BentoItem
							colSpan={1}
							className="bg-white text-black overflow-hidden relative group border-4 border-zinc-100"
						>
							<div className="absolute top-0 right-0 bg-zinc-100 text-zinc-400 px-2 py-1 rounded-bl-xl text-[8px] font-black uppercase tracking-widest z-10">
								Ad
							</div>

							<div className="flex flex-col h-full justify-between py-4 px-3 text-center relative z-0">
								<div className="flex flex-col items-center">
									<div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center mb-2 text-indigo-600 animate-pulse">
										<svg
											className="w-4 h-4"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M13 10V3L4 14h7v7l9-11h-7z" />
										</svg>
									</div>
									<div className="font-extrabold text-sm leading-tight text-zinc-900 line-clamp-3">
										{insight.superpower}
									</div>
								</div>

								<div className="mt-2 w-full pt-2 border-t border-dashed border-zinc-200">
									<div className="text-[7px] text-zinc-400 uppercase tracking-widest mb-0.5">
										Powered By
									</div>
									<div className="font-bold text-xs text-indigo-600 truncate">
										{"IndieWrapped Pro"}
									</div>
								</div>
							</div>
						</BentoItem>

          </BentoContainer>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center mt-12"
          >
            <button onClick={onReset} className="text-xs text-zinc-500 hover:text-white transition-colors border-b border-transparent hover:border-zinc-500 pb-0.5">
              CREATE NEW WRAPPED
            </button>
          </motion.div>
        </motion.div>
      ) : (
        /* SHARE CARD VIEW */
        <motion.div 
          key="share"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="flex flex-col items-center py-4"
        >
           
           {/* Render Container */}
           <div className="relative group">
             {/* 
                We use aspect-[9/16] to mimic mobile screen / story format.
                This div wraps the content that will be screenshotted.
             */}
             <div 
               ref={cardRef}
               className="w-full max-w-[400px] bg-black border border-white/10 overflow-hidden shadow-2xl aspect-[9/16] flex flex-col relative select-none"
             >
                {/* 
                   LAYOUT 0: GLASS / DEFAULT 
                */}
                {layoutIndex === 0 && (
                  <>
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 blur-[80px] rounded-full" />
                    <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 blur-[80px] rounded-full" />
                    <div className="absolute inset-0 bg-noise opacity-50 mix-blend-overlay" />

                    <div className="relative z-10 flex justify-between items-start p-8 mb-4">
                       <div>
                          <h3 className="font-bold text-xl text-white tracking-tighter">IndieWrapped</h3>
                          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">2025 Summary</p>
                       </div>
                       <div className="bg-white text-black px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide">
                          {stats.name}
                       </div>
                    </div>

                    <div className="relative z-10 flex-1 flex flex-col justify-center space-y-8 px-8">
                       <div className="text-center">
                          <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4">Archetype</div>
                          <h1 className="text-5xl font-black text-white leading-[0.9] tracking-tighter">
                            {insight.archetype.split(" ").map((word, i) => (
                              <span key={i} className="block">{word}</span>
                            ))}
                          </h1>
                       </div>

                       <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                             <div className="text-xl font-bold text-white">{formatCompact(stats.finance.totalRevenue)}</div>
                             <div className="text-[9px] text-zinc-500 uppercase mt-1">Revenue</div>
                          </div>
                          <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                             <div className="text-xl font-bold text-white">{formatCompact(stats.social.impressions)}</div>
                             <div className="text-[9px] text-zinc-500 uppercase mt-1">Impressions</div>
                          </div>
                          <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                             <div className="text-xl font-bold text-white">{stats.code.longestStreak}</div>
                             <div className="text-[9px] text-zinc-500 uppercase mt-1">Streak</div>
                          </div>
                          <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                             <div className="text-xl font-bold text-white">{stats.finance.customers}</div>
                             <div className="text-[9px] text-zinc-500 uppercase mt-1">Users</div>
                          </div>
                       </div>

                       <div className="bg-gradient-to-b from-white/10 to-transparent p-5 rounded-2xl border border-white/5">
                          <p className="text-sm font-serif italic text-zinc-300 text-center">"{insight.summary}"</p>
                       </div>
                    </div>

                    <div className="relative z-10 mt-4 p-8 pt-0 flex justify-between items-end">
                       <div>
                          <div className="text-[9px] text-zinc-500 uppercase tracking-widest mb-1">Superpower</div>
                          <div className="text-sm font-bold text-white">{insight.superpower}</div>
                       </div>
                       <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-black" viewBox="0 0 24 24" fill="currentColor"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                       </div>
                    </div>
                  </>
                )}

                {/* 
                   LAYOUT 1: BOLD TYPOGRAPHY 
                */}
                {layoutIndex === 1 && (
                  <div className="h-full flex flex-col bg-white text-black p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 p-32 bg-purple-500/10 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />
                    
                    <div className="flex justify-between items-center border-b-2 border-black pb-4 mb-auto">
                       <h3 className="font-black text-2xl tracking-tighter">WRAPPED '25</h3>
                       <div className="text-xs font-bold font-mono bg-black text-white px-2 py-1">{stats.name.toUpperCase()}</div>
                    </div>

                    <div className="py-8 space-y-2 relative z-10">
                       <div className="text-xs font-bold uppercase tracking-widest text-zinc-500">The Archetype</div>
                       <h1 className="text-6xl font-black leading-[0.85] tracking-tighter break-words">
                         {insight.archetype.toUpperCase()}
                       </h1>
                    </div>

                    <div className="my-auto relative z-10">
                       <div className="flex items-baseline gap-1">
                          <span className="text-8xl font-black tracking-tighter">
                            {formatCompact(stats.finance.totalRevenue)}
                          </span>
                       </div>
                       <div className="text-lg font-bold text-zinc-500 uppercase tracking-wider">Generated Revenue</div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-8 border-t-2 border-black pt-8 mt-auto">
                        <div>
                           <div className="text-3xl font-black">{formatCompact(stats.social.impressions)}</div>
                           <div className="text-[10px] font-bold uppercase text-zinc-500">Impressions</div>
                        </div>
                        <div>
                           <div className="text-3xl font-black">{stats.code.longestStreak}</div>
                           <div className="text-[10px] font-bold uppercase text-zinc-500">Day Streak</div>
                        </div>
                        <div className="col-span-2">
                           <div className="text-sm font-bold leading-tight">"{insight.roast}"</div>
                        </div>
                    </div>
                  </div>
                )}

                {/* 
                   LAYOUT 2: TERMINAL / DARK 
                */}
                {layoutIndex === 2 && (
                   <div className="h-full flex flex-col bg-[#050505] p-6 font-mono relative overflow-hidden text-green-500">
                      {/* Grid bg */}
                      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                      
                      <div className="border border-green-900/50 p-6 h-full flex flex-col relative z-10 shadow-[0_0_30px_rgba(34,197,94,0.05)] rounded-sm">
                         
                         <div className="flex justify-between items-end border-b border-green-900/50 pb-4 mb-6">
                            <div>
                               <div className="text-[10px] text-green-700">TARGET</div>
                               <div className="text-lg font-bold">{stats.name}</div>
                            </div>
                            <div className="text-xs text-green-700">YEAR_2025.LOG</div>
                         </div>

                         <div className="space-y-6 flex-1">
                            <div>
                               <div className="text-[10px] text-green-700 mb-1">>> IDENTIFIED ARCHETYPE</div>
                               <div className="text-3xl font-bold bg-green-500/10 p-2 border-l-2 border-green-500">
                                  {insight.archetype}
                               </div>
                            </div>

                            <div className="space-y-2">
                               <div className="text-[10px] text-green-700">>> METRICS_DUMP</div>
                               <div className="flex justify-between items-center border-b border-green-900/30 pb-1">
                                  <span>TOTAL_REV</span>
                                  <span className="font-bold">{formatCurrency(stats.finance.totalRevenue)}</span>
                               </div>
                               <div className="flex justify-between items-center border-b border-green-900/30 pb-1">
                                  <span>MRR</span>
                                  <span className="font-bold">{formatCurrency(stats.finance.mrr)}</span>
                               </div>
                               <div className="flex justify-between items-center border-b border-green-900/30 pb-1">
                                  <span>SOCIAL_IMP</span>
                                  <span className="font-bold">{formatCompact(stats.social.impressions)}</span>
                               </div>
                               <div className="flex justify-between items-center border-b border-green-900/30 pb-1">
                                  <span>GIT_STREAK</span>
                                  <span className="font-bold">{stats.code.longestStreak} DAYS</span>
                               </div>
                            </div>

                            <div className="mt-auto">
                               <div className="text-[10px] text-green-700 mb-1">>> AI_INSIGHT</div>
                               <div className="text-xs leading-relaxed opacity-80">
                                  "{insight.summary}"
                               </div>
                            </div>
                         </div>

                         <div className="mt-6 pt-4 border-t border-green-900/50 flex justify-between items-center text-[10px]">
                            <div className="animate-pulse">● LIVE</div>
                            <div>INDIE_WRAPPED_2025</div>
                         </div>
                      </div>
                   </div>
                )}
             </div>
           </div>

           {/* Layout Selector */}
           <motion.div 
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.2 }}
             className="mt-8 flex gap-4"
            >
              {layouts.map((layout) => (
                <button
                  key={layout.id}
                  onClick={() => setLayoutIndex(layout.id)}
                  className={`flex flex-col items-center gap-2 group`}
                >
                  <motion.div 
                    animate={{ 
                      borderColor: layoutIndex === layout.id ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.2)',
                      scale: layoutIndex === layout.id ? 1.1 : 1,
                      backgroundColor: layoutIndex === layout.id ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,1)'
                    }}
                    className={`w-12 h-20 rounded-lg border transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.1)]`}
                  >
                    {/* Mini Preview Icons */}
                    {layout.id === 0 && <div className="w-full h-full p-1 flex flex-col justify-between"><div className="w-1/2 h-1 bg-white/20 rounded-full" /><div className="w-full h-8 bg-white/10 rounded" /></div>}
                    {layout.id === 1 && <div className="w-full h-full bg-white p-1 flex flex-col"><div className="w-full h-2 bg-black mb-1" /><div className="w-3/4 h-6 bg-black" /></div>}
                    {layout.id === 2 && <div className="w-full h-full bg-zinc-900 p-1 font-mono flex flex-col gap-1"><div className="w-full h-[1px] bg-green-500" /><div className="w-2/3 h-[1px] bg-green-500" /></div>}
                  </motion.div>
                  <span className={`text-[10px] uppercase tracking-wider font-medium transition-colors ${
                    layoutIndex === layout.id ? 'text-white' : 'text-zinc-600 group-hover:text-zinc-400'
                  }`}>
                    {layout.name}
                  </span>
                </button>
              ))}
           </motion.div>

           {/* Actions */}
           <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-10 flex flex-col md:flex-row gap-4 no-print items-center"
           >
              <button 
                onClick={handleDownloadImage}
                disabled={isGenerating}
                className="px-8 py-3 bg-white text-black font-bold text-sm rounded-full hover:scale-105 transition-transform shadow-lg shadow-white/10 disabled:opacity-50 flex items-center gap-2"
              >
                {isGenerating ? 'Generating...' : 'Download Image'}
              </button>
              
              <button 
                onClick={handleShare}
                disabled={isGenerating}
                className="px-8 py-3 bg-white/10 text-white font-bold text-sm rounded-full hover:bg-white/20 hover:scale-105 transition-all border border-white/10 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>
                Share
              </button>
           </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};

export default WrappedView;