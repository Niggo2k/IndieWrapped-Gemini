import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import WrappedView from './components/WrappedView';
import { AppConfig, UserStats, AIInsight, AppStep } from './types';
import { generateIndieInsight } from './services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

const SvgLogo: React.FC<{ name: string; slug: string }> = ({ name, slug }) => {
  const [svgContent, setSvgContent] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://svgl.app/library/${slug}.svg`, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('Failed to load logo');
        return res.text();
      })
      .then(text => setSvgContent(text))
      .catch(err => {
        if (err.name !== 'AbortError') setSvgContent(null);
      });
    return () => controller.abort();
  }, [slug]);

  if (!svgContent) return <span className="text-sm font-semibold">{name}</span>;

  return (
    <div 
      className="h-6 md:h-8 w-auto flex items-center justify-center [&>svg]:h-full [&>svg]:w-auto [&>svg]:fill-current text-current"
      title={name}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};

const Footer: React.FC = () => (
  <motion.footer 
    initial={{ opacity: 0, y: 20 }} 
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5, duration: 0.5 }}
    className="w-full py-6 border-t border-white/5 mt-auto relative z-10 bg-black/40 backdrop-blur-md"
  >
    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-center items-center gap-4 md:gap-8 text-xs font-mono text-zinc-500">
       
       <div className="flex items-center gap-2">
          <span>Made by</span>
          <a href="https://twitter.com/made_by_nico" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-white transition-colors">@made_by_nico</a>
          <span>&</span>
          <a href="https://twitter.com/sneslix" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-white transition-colors">@sneslix</a>
       </div>

       <div className="hidden md:block w-1 h-1 rounded-full bg-zinc-800" />

       <div className="flex items-center gap-4 opacity-80 hover:opacity-100 transition-opacity">
          <a href="https://launch-express.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 flex items-center gap-2 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/50"></span>
            launch-express.com
          </a>
          <a href="https://fastdomain.io" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 flex items-center gap-2 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span>
            fastdomain.io
          </a>
       </div>

    </div>
  </motion.footer>
);

const LoadingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const messages = [
      "Establishing secure connection...",
      "Handshake with Payment Gateway...",
      "Decrypting revenue streams...",
      "Fetching GitHub contributions...",
      "Analyzing commit velocity...",
      "Parsing social engagement...",
      "Calculating caffeine/code ratio...",
      "Synthesizing AI personality...",
      "Generating year-end roast...",
      "Finalizing Bento Grid layouts...",
      "Ready to launch."
    ];

    let msgIndex = 0;
    
    const interval = setInterval(() => {
      if (msgIndex < messages.length) {
        setLogs(prev => [...prev.slice(-4), `> ${messages[msgIndex]}`]);
        msgIndex++;
      }
    }, 400); // ~4.4s total

    // Smooth progress bar
    const startTime = Date.now();
    const duration = 4500;
    
    const progressFrame = () => {
      const elapsed = Date.now() - startTime;
      const p = Math.min(100, (elapsed / duration) * 100);
      setProgress(p);
      if (p < 100) requestAnimationFrame(progressFrame);
    };
    requestAnimationFrame(progressFrame);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center z-50 pb-20 w-full max-w-xl mx-auto"
    >
       {/* Tech Loader Visual */}
       <div className="relative w-40 h-40 mb-10">
          {/* Rotating Rings */}
          <div className="absolute inset-0 rounded-full border border-white/10" />
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-t-2 border-white/80" 
          />
          <div className="absolute inset-3 rounded-full border border-white/10" />
          <motion.div 
             animate={{ rotate: -360 }}
             transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
             className="absolute inset-3 rounded-full border-b-2 border-white/40" 
          />
          
          {/* Inner Pulse */}
          <div className="absolute inset-0 flex items-center justify-center">
             <motion.div 
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-20 h-20 bg-white/5 rounded-full blur-xl" 
             />
             <span className="relative z-10 font-mono text-3xl font-bold tracking-tighter text-white">
               {Math.floor(progress)}<span className="text-sm text-zinc-500">%</span>
             </span>
          </div>
       </div>

       {/* Terminal Window */}
       <motion.div 
         initial={{ y: 20, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl overflow-hidden shadow-2xl relative"
       >
          {/* Header */}
          <div className="flex items-center gap-1.5 px-4 py-3 bg-white/5 border-b border-white/5">
             <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
             <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
             <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
             <div className="ml-2 text-[10px] text-zinc-500 font-mono">indie_wrapped_v1.exe</div>
          </div>
          
          {/* Content */}
          <div className="p-4 h-48 font-mono text-xs flex flex-col justify-end relative">
             <div className="absolute inset-0 bg-repeat opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent)', backgroundSize: '50px 50px' }}></div>
             
             {logs.map((log, i) => (
                <div key={i} className="text-zinc-400 mb-1 break-all flex">
                   <span className="text-zinc-700 mr-2">[{new Date().toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                   <span className={i === logs.length - 1 ? 'text-white' : ''}>{log}</span>
                </div>
             ))}
             <motion.div 
               animate={{ opacity: [0, 1, 0] }}
               transition={{ duration: 0.8, repeat: Infinity }}
               className="text-white mt-1"
             >_</motion.div>
          </div>
       </motion.div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [insight, setInsight] = useState<AIInsight | null>(null);

  // Deterministic simulation based on inputs
  const simulateDataFetch = async (config: AppConfig): Promise<UserStats> => {
    const baseSeed = config.name.length + config.socialHandle.length;
    let totalRevenue = 0;
    let totalMrr = 0;
    let totalCustomers = 0;
    let weightedChurn = 0;
    let uniquePlatforms = new Set<string>();

    const sources = config.paymentSources.length > 0 ? config.paymentSources : [{apiKey: 'dummy', platform: 'Polar' as const}];

    sources.forEach((source, index) => {
        const seed = baseSeed + source.apiKey.length + index;
        const randomish = (modifier: number) => {
          const x = Math.sin(seed + modifier) * 10000;
          return x - Math.floor(x);
        };

        const revenue = 10000 + Math.floor(randomish(1) * 150000); 
        const mrr = Math.floor(revenue / 12 * (0.8 + randomish(2) * 0.4));
        const churn = 2 + randomish(3) * 5;
        const cust = Math.floor(mrr / (20 + randomish(4) * 30));

        totalRevenue += revenue;
        totalMrr += mrr;
        totalCustomers += cust;
        weightedChurn += churn * mrr; 
        uniquePlatforms.add(source.platform);
    });

    const avgChurn = totalMrr > 0 ? Number((weightedChurn / totalMrr).toFixed(1)) : 5.0;
    
    const displayPlatform = uniquePlatforms.size > 1 
      ? `${uniquePlatforms.size} Sources` 
      : Array.from(uniquePlatforms)[0] || 'Unknown';

    const randomish = (modifier: number) => {
       const x = Math.sin(baseSeed + modifier) * 10000;
       return x - Math.floor(x);
    };

    return {
      name: config.name || "Anonymous Builder",
      finance: {
        totalRevenue: totalRevenue,
        mrr: totalMrr,
        churnRate: avgChurn,
        bestMonth: 'November',
        customers: totalCustomers,
        platform: displayPlatform
      },
      social: {
        platform: config.socialPlatform,
        handle: config.socialHandle,
        impressions: Math.floor(10000 + randomish(5) * 5000000),
        newFollowers: Math.floor(100 + randomish(6) * 10000),
        topPostLikes: Math.floor(50 + randomish(7) * 5000),
        engagementRate: Number((1 + randomish(8) * 8).toFixed(1))
      },
      code: {
        handle: config.githubHandle,
        commits: Math.floor(100 + randomish(9) * 3000),
        repositories: Math.floor(5 + randomish(10) * 40),
        longestStreak: Math.floor(randomish(11) * 365),
        topLanguage: ['TypeScript', 'Rust', 'Python', 'Go', 'Swift'][Math.floor(randomish(12) * 5)],
        issuesClosed: Math.floor(randomish(13) * 200)
      }
    };
  };

  const handleStart = () => {
    setStep(AppStep.INPUT);
  };

  const handleFormSubmit = async (config: AppConfig) => {
    setStep(AppStep.LOADING);
    const minTimePromise = new Promise(resolve => setTimeout(resolve, 4500));
    try {
      const generatedStats = await simulateDataFetch(config);
      setStats(generatedStats);
      const insightPromise = generateIndieInsight(generatedStats);
      const [aiResult] = await Promise.all([insightPromise, minTimePromise]);
      setInsight(aiResult);
      setStep(AppStep.WRAPPED);
    } catch (e) {
      console.error(e);
      setStep(AppStep.INPUT); 
    }
  };

  const handleReset = () => {
    setStep(AppStep.LANDING);
    setStats(null);
    setInsight(null);
  };

  const platformLogos = [
    { name: 'Stripe', slug: 'stripe' },
    { name: 'Polar', slug: 'polar-sh_dark' },
    { name: 'LemonSqueezy', slug: 'lemonsqueezy' },
    { name: 'GitHub', slug: 'github_dark' },
    { name: 'X', slug: 'x_dark' },
    { name: 'LinkedIn', slug: 'linkedin' },
  ];

  const landingVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } }
  };

  return (
    <div className="min-h-screen font-sans text-white bg-background selection:bg-white/20 overflow-x-hidden flex flex-col">
      
      {/* Cinematic Background */}
      <div className="bg-noise" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-white/[0.03] blur-[120px] rounded-full pointer-events-none z-0" />
      
      {/* Header */}
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-50 p-6 flex justify-between items-center"
      >
         <div className="flex items-center gap-2 font-bold tracking-tight cursor-pointer" onClick={() => setStep(AppStep.LANDING)}>
           <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
           IndieWrapped
         </div>
         <div className="text-[10px] font-mono text-zinc-500 bg-white/5 border border-white/5 px-2 py-1 rounded">
           BETA v1.0
         </div>
      </motion.nav>

      <main className="relative z-10 px-6 flex flex-col flex-1">
        <AnimatePresence mode="wait">
        
        {step === AppStep.LANDING && (
          <motion.div 
            key="landing"
            variants={landingVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex-1 flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto w-full px-6 md:px-12 pb-20 pt-10 md:pt-0 gap-12 md:gap-24"
          >
            
            {/* Text Side */}
            <div className="flex-1 text-center md:text-left z-10">
               <motion.div variants={itemVariants}>
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6 shadow-2xl hover:bg-white/10 transition-colors cursor-default">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-widest">2025 Edition Now Live</span>
                 </div>
               </motion.div>

               <motion.h1 variants={itemVariants} className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-6 text-white leading-[0.9]">
                 SHIP.<br />
                 EARN.<br />
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-400 to-zinc-700">RECAP.</span>
               </motion.h1>
               
               <motion.p variants={itemVariants} className="text-lg md:text-xl text-zinc-400 max-w-xl mx-auto md:mx-0 mb-10 leading-relaxed font-light">
                 The ultimate year-in-review for Indie Hackers. Connect your stack (Stripe, GitHub, X) to visualize your 2025 journey.
               </motion.p>
               
               <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center gap-6">
                 <motion.button 
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={handleStart}
                   className="group relative px-8 py-4 bg-white text-black text-lg font-bold rounded-full overflow-hidden w-full md:w-auto hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)]"
                 >
                   <span className="relative z-10 flex items-center justify-center gap-2">
                     Create My Wrapped
                     <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                   </span>
                 </motion.button>
                 <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-black bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500">
                        {String.fromCharCode(64+i)}
                      </div>
                    ))}
                    <div className="w-10 h-10 rounded-full border-2 border-black bg-zinc-900 flex items-center justify-center text-[10px] font-bold text-white px-1">
                       2k+
                    </div>
                 </div>
               </motion.div>

               <motion.div variants={itemVariants} className="mt-16 pt-8 border-t border-white/5">
                  <p className="text-xs text-zinc-600 uppercase tracking-widest font-bold mb-4">Supported Platforms</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-x-8 gap-y-4 opacity-50 grayscale transition-all duration-500 hover:grayscale-0 hover:opacity-100">
                     {platformLogos.map(p => (
                       <SvgLogo key={p.slug} name={p.name} slug={p.slug} />
                     ))}
                  </div>
               </motion.div>
            </div>

            {/* Graphic Side */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="flex-1 relative hidden md:block h-[600px] w-full perspective-[2000px]"
            >
               {/* Abstract Elements */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-white/5 to-transparent blur-[80px] pointer-events-none" />
               
               {/* Floating Cards */}
               <motion.div 
                 animate={{ y: [0, -20, 0] }}
                 transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                 className="relative w-full h-full preserve-3d"
               >
                  {/* Back Card */}
                  <div className="absolute top-[10%] left-[20%] w-[320px] h-[500px] bg-zinc-900/80 border border-white/5 rounded-3xl -rotate-6 transform scale-90 blur-[1px] shadow-2xl z-0"></div>
                  
                  {/* Main Card */}
                  <div className="absolute top-[15%] left-[25%] w-[340px] h-[540px] bg-black border border-white/10 rounded-3xl rotate-3 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-10 overflow-hidden flex flex-col relative group hover:rotate-0 hover:scale-105 transition-all duration-700 ease-out">
                      {/* Card Content Dummy */}
                      <div className="absolute inset-0 bg-noise opacity-50" />
                      <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full" />
                      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/20 blur-[50px] rounded-full" />
                      
                      <div className="relative z-10 p-6 flex-1 flex flex-col">
                         <div className="flex justify-between items-start mb-8">
                            <div className="text-xl font-bold tracking-tighter">IndieWrapped</div>
                            <div className="bg-white text-black text-[10px] font-bold px-2 py-1 rounded">2025</div>
                         </div>
                         
                         <div className="space-y-6 my-auto">
                            <div>
                              <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Total Revenue</div>
                              <div className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400">$124,092</div>
                            </div>
                            
                            <div className="flex gap-4">
                               <div className="flex-1 p-3 rounded-xl bg-white/5 border border-white/5">
                                  <div className="text-xl font-bold">1,240</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Commits</div>
                               </div>
                               <div className="flex-1 p-3 rounded-xl bg-white/5 border border-white/5">
                                  <div className="text-xl font-bold">12k</div>
                                  <div className="text-[9px] text-zinc-500 uppercase">Followers</div>
                               </div>
                            </div>
                         </div>

                         <div className="mt-auto pt-6 border-t border-white/5">
                            <div className="text-sm font-serif italic text-zinc-400">"The Shipped-It Specialist"</div>
                         </div>
                      </div>
                  </div>

                  {/* Floating UI Elements */}
                  <motion.div 
                    animate={{ y: [0, 15, 0] }}
                    transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.5 }}
                    className="absolute top-[30%] -right-0 p-4 bg-zinc-900 border border-white/10 rounded-xl shadow-xl flex items-center gap-3"
                  >
                     <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                     </div>
                     <div>
                       <div className="text-xs font-bold">New Customer</div>
                       <div className="text-[10px] text-zinc-500">Just now via Stripe</div>
                     </div>
                  </motion.div>

                  <motion.div 
                    animate={{ y: [0, -15, 0] }}
                    transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-[20%] -left-10 p-4 bg-zinc-900 border border-white/10 rounded-xl shadow-xl flex items-center gap-3"
                  >
                     <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
                       <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                     </div>
                     <div>
                       <div className="text-xs font-bold">+120 Followers</div>
                       <div className="text-[10px] text-zinc-500">Viral thread detected</div>
                     </div>
                  </motion.div>
               </motion.div>
            </motion.div>
          </motion.div>
        )}

        {step === AppStep.INPUT && (
          <div key="input" className="flex-1 flex flex-col justify-center pb-10">
             <InputForm onSubmit={handleFormSubmit} isLoading={false} />
          </div>
        )}

        {step === AppStep.LOADING && (
          <LoadingScreen key="loading" />
        )}

        {step === AppStep.WRAPPED && stats && insight && (
          <motion.div 
            key="wrapped" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 0.8 }}
          >
            <WrappedView stats={stats} insight={insight} onReset={handleReset} />
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {(step === AppStep.LANDING || step === AppStep.INPUT) && <Footer />}
    </div>
  );
};

export default App;