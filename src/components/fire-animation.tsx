"use client";

import React from "react";

const FireAnimation: React.FC = () => {
  // Create 25 particles for denser fire effect
  const particles = Array.from({ length: 25 }, (_, i) => i);

  return (
    <div className="fire-container">
      <div className="fire">
        {particles.map((_, index) => (
          <div 
            key={index} 
            className="particle"
            style={{
              animationDelay: `${Math.random() * 0.8}s`,
              left: `${20 + (index / 25) * 60}%`, // Thu hẹp từ 20% đến 80% thay vì 0-100%
              animationDuration: `${0.8 + Math.random() * 0.4}s`, // Varying duration
            }}
          />
        ))}
      </div>
      
      <style jsx>{`
        .fire-container {
          position: relative;
          width: 6em;
          height: 8em;
          font-size: 14px;
          pointer-events: none;
        }
        
        .fire {
          position: relative;
          width: 100%;
          height: 100%;
          filter: blur(0.5px);
          -webkit-filter: blur(0.5px);
        }
        
        .particle {
          animation: fireRise 1s ease-out infinite;
          background: radial-gradient(circle, #ff5000 0%, #ff8000 30%, rgba(255, 80, 0, 0) 70%);
          border-radius: 50%;
          mix-blend-mode: screen;
          opacity: 0;
          position: absolute;
          bottom: 0;
          width: 2.5em;
          height: 2.5em;
          transform-origin: center bottom;
        }
        
        @keyframes fireRise {
          0% {
            opacity: 0;
            transform: translateY(0) scale(0.2) rotate(0deg);
          }
          20% {
            opacity: 1;
            transform: translateY(-0.5em) scale(0.6) rotate(5deg);
          }
          40% {
            opacity: 0.9;
            transform: translateY(-2em) scale(0.9) rotate(-3deg);
          }
          70% {
            opacity: 0.6;
            transform: translateY(-4em) scale(1.1) rotate(8deg);
          }
          100% {
            opacity: 0;
            transform: translateY(-6em) scale(0.1) rotate(12deg);
          }
        }
      `}</style>
    </div>
  );
};

export default FireAnimation;
