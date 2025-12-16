import React from 'react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }
  }
};

export const BentoContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[minmax(180px,auto)] ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface BentoItemProps {
  children: React.ReactNode;
  className?: string;
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const BentoItem: React.FC<BentoItemProps> = ({ 
  children, 
  className = '', 
  colSpan = 1, 
  rowSpan = 1,
  title,
  subtitle,
  icon,
  onClick
}) => {
  const colClass = {
    1: 'md:col-span-1',
    2: 'md:col-span-2',
    3: 'md:col-span-3',
    4: 'md:col-span-4',
  }[colSpan];

  const rowClass = rowSpan === 2 ? 'md:row-span-2' : 'md:row-span-1';

  const handleClick = () => {
    if (onClick) onClick();
  };

  return (
    <motion.div 
      variants={itemVariants}
      onClick={handleClick}
      className={`
        glass-panel rounded-3xl p-6 relative overflow-hidden group
        hover:border-white/20 transition-colors duration-500
        flex flex-col cursor-pointer
        ${colClass} ${rowClass} ${className}
      `}
    >
      <div className="flex items-start justify-between mb-4 relative z-20">
        {(title || icon) && (
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-zinc-500 font-medium text-xs uppercase tracking-widest group-hover:text-zinc-300 transition-colors">
              {icon}
              <span>{title}</span>
            </div>
            {subtitle && <div className="text-zinc-600 text-[10px] mt-0.5">{subtitle}</div>}
          </div>
        )}
      </div>
      
      <div className="flex-1 flex flex-col justify-center h-full relative z-10">
        {children}
      </div>
      
      {/* Background Noise/Glow */}
      <div className="absolute inset-0 bg-noise opacity-50 mix-blend-overlay pointer-events-none" />
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-white/[0.02] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-white/[0.04] transition-colors duration-700 pointer-events-none" />
    </motion.div>
  );
};