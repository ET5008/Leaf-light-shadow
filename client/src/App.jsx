import React, { useEffect, useRef, useState } from 'react';

export default function GinkgoShadow() {
  const canvasRef = useRef(null);
  const spotsRef = useRef([]);
  const animationFrameRef = useRef(null);
  
  const [spotCount, setSpotCount] = useState(300);
  const [density, setDensity] = useState(60);
  const [spotSize, setSpotSize] = useState(20);
  const [darkness, setDarkness] = useState(40);
  const [animate, setAnimate] = useState(true);

  class LightSpot {
    constructor(width, height, baseSize) {
      this.reset(width, height, baseSize);
    }

    reset(width, height, baseSize) {
      // Create clusters to simulate tree canopy shape
      const clusterX = width * (0.3 + Math.random() * 0.4);
      const clusterY = height * (0.2 + Math.random() * 0.6);
      
      // Add variation from cluster center
      const spread = Math.min(width, height) * 0.3;
      this.x = clusterX + (Math.random() - 0.5) * spread;
      this.y = clusterY + (Math.random() - 0.5) * spread;
      
      // Vary size slightly
      this.baseSize = baseSize;
      this.size = this.baseSize * (0.7 + Math.random() * 0.6);
      
      // Vary opacity
      this.opacity = 0.15 + Math.random() * 0.35;
      
      // Animation properties
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.phase = Math.random() * Math.PI * 2;
      this.pulseSpeed = 0.02 + Math.random() * 0.03;
      
      this.width = width;
      this.height = height;
    }

    update(time, shouldAnimate) {
      if (shouldAnimate) {
        // Gentle drift
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Pulse effect
        const pulse = Math.sin(time * this.pulseSpeed + this.phase);
        this.currentSize = this.size * (1 + pulse * 0.15);
        
        // Wrap around edges
        if (this.x < -50) this.x = this.width + 50;
        if (this.x > this.width + 50) this.x = -50;
        if (this.y < -50) this.y = this.height + 50;
        if (this.y > this.height + 50) this.y = -50;
      } else {
        this.currentSize = this.size;
      }
    }

    draw(ctx) {
      // Create radial gradient for soft edges
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.currentSize
      );
      
      gradient.addColorStop(0, `rgba(255, 255, 245, ${this.opacity})`);
      gradient.addColorStop(0.6, `rgba(255, 255, 240, ${this.opacity * 0.5})`);
      gradient.addColorStop(1, 'rgba(255, 255, 235, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.currentSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const initSpots = (width, height, count, size) => {
    const spots = [];
    for (let i = 0; i < count; i++) {
      spots.push(new LightSpot(width, height, size));
    }
    spotsRef.current = spots;
  };

  const drawShadowBase = (ctx, width, height, darknessValue) => {
    const darknessRatio = darknessValue / 100;
    ctx.fillStyle = `rgba(50, 60, 55, ${darknessRatio})`;
    ctx.fillRect(0, 0, width, height);
  };

  const darknessRef = useRef(darkness);
  const animateRef = useRef(animate);

  useEffect(() => {
    darknessRef.current = darkness;
  }, [darkness]);

  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  const animateFrame = (time) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw shadow base with current darkness value
    drawShadowBase(ctx, width, height, darknessRef.current);
    
    // Use lighter blend mode for overlapping light spots
    ctx.globalCompositeOperation = 'lighter';
    
    // Update and draw all spots
    spotsRef.current.forEach(spot => {
      spot.update(time * 0.001, animateRef.current);
      spot.draw(ctx);
    });
    
    // Reset composite operation
    ctx.globalCompositeOperation = 'source-over';
    
    animationFrameRef.current = requestAnimationFrame(animateFrame);
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    
    initSpots(width, height, spotCount, spotSize);
  };

  useEffect(() => {
    resizeCanvas();
    animationFrameRef.current = requestAnimationFrame(animateFrame);
    
    const handleResize = () => {
      resizeCanvas();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    initSpots(canvas.width, canvas.height, spotCount, spotSize);
  }, [spotCount]);

  useEffect(() => {
    spotsRef.current.forEach(spot => {
      spot.baseSize = spotSize;
      spot.size = spot.baseSize * (0.7 + Math.random() * 0.6);
    });
  }, [spotSize]);

  const handleDensityChange = (e) => {
    const newDensity = parseInt(e.target.value);
    setDensity(newDensity);
    const baseDensity = 60;
    const ratio = newDensity / baseDensity;
    setSpotCount(Math.round(300 * ratio));
  };

  return (
    <div className="relative w-screen h-screen bg-gradient-to-br from-[#e8e8e0] to-[#d8d8d0] overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full"
      />
      
      <div className="absolute top-5 left-5 bg-white/90 p-5 rounded-xl shadow-lg z-10 backdrop-blur-sm">
        <h3 className="m-0 mb-4 text-base font-semibold text-gray-800">
          🍂 Ginkgo Shadow Controls
        </h3>
        
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">
            Light Spots: <span className="font-semibold text-gray-800">{spotCount}</span>
          </label>
          <input
            type="range"
            min="100"
            max="800"
            step="50"
            value={spotCount}
            onChange={(e) => setSpotCount(parseInt(e.target.value))}
            className="w-48"
          />
        </div>
        
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">
            Canopy Density: <span className="font-semibold text-gray-800">{density}%</span>
          </label>
          <input
            type="range"
            min="30"
            max="90"
            step="5"
            value={density}
            onChange={handleDensityChange}
            className="w-48"
          />
        </div>
        
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">
            Spot Size: <span className="font-semibold text-gray-800">{spotSize}</span>
          </label>
          <input
            type="range"
            min="10"
            max="40"
            step="2"
            value={spotSize}
            onChange={(e) => setSpotSize(parseInt(e.target.value))}
            className="w-48"
          />
        </div>
        
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">
            Shadow Darkness: <span className="font-semibold text-gray-800">{darkness}%</span>
          </label>
          <input
            type="range"
            min="20"
            max="70"
            step="5"
            value={darkness}
            onChange={(e) => setDarkness(parseInt(e.target.value))}
            className="w-48"
          />
        </div>
        
        <div className="mb-0">
          <label className="flex items-center text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={animate}
              onChange={(e) => setAnimate(e.target.checked)}
              className="mr-2"
            />
            Animate (wind effect)
          </label>
        </div>
      </div>

      <div className="absolute bottom-5 right-5 bg-white/90 px-5 py-4 rounded-xl shadow-lg text-sm text-gray-600 max-w-xs backdrop-blur-sm">
        <strong className="text-gray-800">Camera Obscura Effect</strong><br />
        Each gap between ginkgo leaves acts like a pinhole camera, projecting circular spots of light that create this organic, pixelated shadow pattern.
      </div>
    </div>
  );
}