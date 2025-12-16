import React, { useState } from 'react';
import { AppConfig, PaymentPlatform, SocialPlatform, PaymentSource } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface InputFormProps {
  onSubmit: (config: AppConfig) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [socialConfig, setSocialConfig] = useState({
    platform: 'X' as SocialPlatform,
    handle: ''
  });
  const [githubHandle, setGithubHandle] = useState('');
  
  // Payment Sources State
  const [paymentSources, setPaymentSources] = useState<PaymentSource[]>([]);
  const [currentPayment, setCurrentPayment] = useState<{platform: PaymentPlatform, apiKey: string, orgId: string}>({
    platform: 'Polar',
    apiKey: '',
    orgId: ''
  });

  const [activeSection, setActiveSection] = useState<string>('social');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalConfig: AppConfig = {
      name: socialConfig.handle || 'Anonymous',
      socialPlatform: socialConfig.platform,
      socialHandle: socialConfig.handle,
      githubHandle: githubHandle,
      paymentSources: paymentSources
    };
    onSubmit(finalConfig);
  };

  const handleAddSource = () => {
    if (!currentPayment.apiKey) return;
    
    const newSource: PaymentSource = {
      id: crypto.randomUUID(),
      platform: currentPayment.platform,
      apiKey: currentPayment.apiKey,
      orgId: currentPayment.orgId
    };

    setPaymentSources([...paymentSources, newSource]);
    setCurrentPayment({ ...currentPayment, apiKey: '', orgId: '' });
  };

  const removeSource = (id: string) => {
    setPaymentSources(paymentSources.filter(s => s.id !== id));
  };

  const getInstructions = (platform: PaymentPlatform) => {
    switch (platform) {
      case 'Polar':
        return (
          <ol className="list-decimal list-inside space-y-1 text-zinc-400">
            <li>Go to Settings {'>'} Developers.</li>
            <li>Create a Personal Access Token.</li>
            <li>Select <code className="bg-white/10 px-1 rounded text-white">organizations:read</code>, <code className="bg-white/10 px-1 rounded text-white">subscriptions:read</code>.</li>
            <li>Enter your Organization ID if you want to filter specific projects.</li>
          </ol>
        );
      case 'Stripe':
        return (
          <ol className="list-decimal list-inside space-y-1 text-zinc-400">
            <li>Go to Developers {'>'} API Keys.</li>
            <li>Click 'Create key' (Restricted or Secret).</li>
            <li>Ensure you have read permissions for Charges/Customers.</li>
            <li>Don't delete the key or we can't refresh revenue.</li>
          </ol>
        );
      case 'LemonSqueezy':
        return (
          <ol className="list-decimal list-inside space-y-1 text-zinc-400">
            <li>Click the + icon next to "API Keys".</li>
            <li>Set expiration to 10+ years.</li>
            <li>Copy the generated API key.</li>
          </ol>
        );
      case 'DodoPayments':
        return (
          <ol className="list-decimal list-inside space-y-1 text-zinc-400">
            <li>Go to Settings {'>'} API Keys.</li>
            <li>Create a new Read-only API key.</li>
            <li>Copy and paste it here.</li>
          </ol>
        );
      default:
        return null;
    }
  };

  const Section = ({ id, title, icon, children }: any) => (
    <motion.div 
      initial={false}
      animate={{ 
        opacity: activeSection === id ? 1 : 0.6,
        filter: activeSection === id ? 'grayscale(0%)' : 'grayscale(100%)',
        boxShadow: activeSection === id ? '0 0 0 1px rgba(255,255,255,0.1)' : 'none'
      }}
      className={`glass-panel rounded-2xl overflow-hidden transition-colors duration-300 hover:opacity-100 hover:grayscale-0`}
    >
      <div 
        className="p-6 cursor-pointer flex items-center justify-between"
        onClick={() => setActiveSection(id)}
      >
        <h3 className="text-lg font-medium text-white flex items-center gap-3">
          <motion.span 
            animate={{ 
              backgroundColor: activeSection === id ? '#ffffff' : 'rgba(255,255,255,0.1)',
              color: activeSection === id ? '#000000' : '#a1a1aa'
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
          >
            {icon}
          </motion.span>
          {title}
        </h3>
        <motion.div 
          animate={{ rotate: activeSection === id ? 180 : 0 }}
          className="w-4 h-4"
        >
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
        </motion.div>
      </div>
      
      <AnimatePresence initial={false}>
        {activeSection === id && (
          <motion.div
            key="content"
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { height: "auto", opacity: 1 },
              collapsed: { height: 0, opacity: 0 }
            }}
            transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-8 pt-2 border-t border-white/5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-3xl mx-auto w-full"
    >
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Connect Your Data</h2>
        <p className="text-zinc-400">Securely input your API keys to generate your 2025 Wrapped.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Social Identity (Step 1) */}
        <Section id="social" title="Social Identity" icon="1">
           <div className="space-y-4">
               <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider">Primary Identity</label>
               <div className="flex gap-2 mb-2">
                 {['X', 'BlueSky', 'LinkedIn'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSocialConfig({...socialConfig, platform: p as SocialPlatform})}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                        socialConfig.platform === p ? 'bg-white/20 text-white' : 'bg-white/5 text-zinc-500'
                      }`}
                    >
                      {p}
                    </button>
                 ))}
               </div>
               <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">@</span>
                  <input
                    type="text"
                    placeholder="marclou"
                    value={socialConfig.handle}
                    onChange={(e) => setSocialConfig({...socialConfig, handle: e.target.value})}
                    className="w-full bg-surface-highlight border border-white/10 rounded-xl py-3 pl-8 pr-4 text-white placeholder-zinc-700 focus:outline-none focus:border-white/30 transition-all"
                    required
                  />
               </div>
               <p className="text-[10px] text-zinc-600">This handle will be used as your display name.</p>
           </div>
        </Section>

        {/* GitHub Activity (Step 2) */}
        <Section id="code" title="Code Activity" icon="2">
           <div className="space-y-4">
               <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider">GitHub Profile</label>
               <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">github.com/</span>
                  <input
                    type="text"
                    placeholder="username"
                    value={githubHandle}
                    onChange={(e) => setGithubHandle(e.target.value)}
                    className="w-full bg-surface-highlight border border-white/10 rounded-xl py-3 pl-24 pr-4 text-white placeholder-zinc-700 focus:outline-none focus:border-white/30 transition-all"
                  />
               </div>
           </div>
        </Section>

        {/* Finance Section (Step 3) */}
        <Section id="finance" title="Revenue Sources" icon="3">
           <div className="space-y-6">
             
             {/* List of added sources */}
             <AnimatePresence>
             {paymentSources.length > 0 && (
               <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 mb-6 overflow-hidden"
               >
                 <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider">Connected Accounts</label>
                 <div className="space-y-2">
                   {paymentSources.map((source) => (
                     <motion.div 
                      key={source.id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-3"
                     >
                       <div className="flex items-center gap-3">
                         <div className="w-2 h-2 rounded-full bg-green-500" />
                         <div>
                           <div className="text-sm font-medium text-white">{source.platform}</div>
                           <div className="text-[10px] text-zinc-500 font-mono">
                             {source.apiKey.substring(0, 8)}...
                             {source.orgId && <span className="ml-2 text-zinc-600">({source.orgId})</span>}
                           </div>
                         </div>
                       </div>
                       <button
                         type="button"
                         onClick={() => removeSource(source.id)}
                         className="p-1.5 hover:bg-white/10 rounded-md text-zinc-500 hover:text-red-400 transition-colors"
                       >
                         <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                       </button>
                     </motion.div>
                   ))}
                 </div>
               </motion.div>
             )}
             </AnimatePresence>

             <div className="border-t border-white/5 pt-4">
               <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">Add New Source</label>
               
               <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
                 {['Polar', 'Stripe', 'LemonSqueezy', 'DodoPayments', 'Paddle'].map((p) => (
                   <button
                     key={p}
                     type="button"
                     onClick={() => setCurrentPayment({...currentPayment, platform: p as PaymentPlatform})}
                     className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                       currentPayment.platform === p 
                         ? 'bg-white text-black shadow-lg' 
                         : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                     }`}
                   >
                     {p}
                   </button>
                 ))}
               </div>

               <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-sm mb-4">
                  <div className="font-medium text-white mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    How to get your key
                  </div>
                  {getInstructions(currentPayment.platform)}
               </div>

               <div className="space-y-3">
                  <div className="relative">
                   <input
                    type="password"
                    placeholder={`${currentPayment.platform} API Key (sk_...)`}
                    value={currentPayment.apiKey}
                    onChange={(e) => setCurrentPayment({...currentPayment, apiKey: e.target.value})}
                    className="w-full bg-surface-highlight border border-white/10 rounded-xl py-3 px-4 text-white placeholder-zinc-700 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-mono text-sm"
                   />
                  </div>

                  <AnimatePresence>
                  {currentPayment.platform === 'Polar' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="relative overflow-hidden"
                    >
                       <input
                        type="text"
                        placeholder="Organization ID (Optional)"
                        value={currentPayment.orgId}
                        onChange={(e) => setCurrentPayment({...currentPayment, orgId: e.target.value})}
                        className="w-full bg-surface-highlight border border-white/10 rounded-xl py-3 px-4 text-white placeholder-zinc-700 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-mono text-sm"
                       />
                       <p className="text-[10px] text-zinc-600 mt-1">If blank, we'll fetch all accessible organizations.</p>
                    </motion.div>
                  )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handleAddSource}
                    disabled={!currentPayment.apiKey}
                    className="w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Source
                  </button>
               </div>
             </div>
           </div>
        </Section>

        <div className="pt-6">
          <motion.button 
            type="submit" 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            disabled={isLoading || !socialConfig.handle || paymentSources.length === 0}
            className="w-full relative overflow-hidden rounded-xl bg-white text-black py-4 font-bold text-lg shadow-[0_0_0_1px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Compiling 2025 Data...
                </>
              ) : (
                <>Generate Wrapped <span className="opacity-60 group-hover:translate-x-1 transition-transform">→</span></>
              )}
            </span>
          </motion.button>
          <div className="mt-4 text-center">
             <p className="text-[10px] text-zinc-500 font-mono">
               Analysis takes ~2 minutes · Profiles must be public
             </p>
             <p className="text-[10px] text-zinc-500 font-mono mt-1">
               Powered by Grok · Results cached for 5 minutes
             </p>
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default InputForm;