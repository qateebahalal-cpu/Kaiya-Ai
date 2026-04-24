import React from 'react';
import { motion } from 'motion/react';

interface CharacterRendererProps {
  expression?: string;
  gesture?: string;
  scale?: number;
  color?: string;
}

export default function CharacterRenderer({ 
  expression = 'neutral', 
  gesture = 'idle', 
  scale = 1,
  color = '#22d3ee' 
}: CharacterRendererProps) {
  // A simple robotic character made of SVG shapes
  return (
    <motion.svg
      viewBox="0 0 200 300"
      className="w-full h-full drop-shadow-[0_0_20px_rgba(34,211,238,0.3)]"
      style={{ scale }}
      initial={{ y: 0 }}
      animate={{ y: [0, -5, 0] }}
      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
    >
      {/* Body */}
      <rect x="60" y="100" width="80" height="120" rx="15" fill="#1e293b" stroke={color} strokeWidth="2" />
      <rect x="75" y="120" width="50" height="80" rx="10" fill="#0f172a" />
      
      {/* Head */}
      <motion.g
        animate={{ 
          rotate: expression === 'surprised' ? [0, -5, 5, 0] : 0,
          y: expression === 'happy' ? [0, -2, 0] : 0 
        }}
        transition={{ duration: 0.5, repeat: expression === 'happy' ? Infinity : 0 }}
      >
        <rect x="70" y="40" width="60" height="50" rx="12" fill="#1e293b" stroke={color} strokeWidth="2" />
        
        {/* Eyes */}
        <motion.rect 
          x="80" y="55" width="12" height="12" rx="2" 
          fill={color} 
          animate={{ scaleY: expression === 'angry' ? 0.3 : 1 }}
        />
        <motion.rect 
          x="108" y="55" width="12" height="12" rx="2" 
          fill={color} 
          animate={{ scaleY: expression === 'angry' ? 0.3 : 1 }}
        />
        
        {/* Mouth/Panel */}
        <motion.rect 
          x="85" y="75" width="30" height="4" rx="2" 
          fill={color} 
          animate={{ 
            height: expression === 'happy' ? 8 : 4,
            rx: expression === 'happy' ? 4 : 2
          }}
        />
      </motion.g>

      {/* Arms */}
      <motion.rect 
        x="35" y="110" width="20" height="60" rx="10" 
        fill="#1e293b" stroke={color} strokeWidth="2"
        animate={{ rotate: gesture === 'wave' ? [0, -40, 0] : 0 }}
        style={{ originX: '45px', originY: '120px' }}
      />
      <rect x="145" y="110" width="20" height="60" rx="10" fill="#1e293b" stroke={color} strokeWidth="2" />

      {/* Legs/Base */}
      <rect x="75" y="220" width="15" height="40" rx="4" fill="#334155" />
      <rect x="110" y="220" width="15" height="40" rx="4" fill="#334155" />
      <ellipse cx="100" cy="270" rx="40" ry="10" fill="#0f172a" opacity="0.5" />
    </motion.svg>
  );
}
