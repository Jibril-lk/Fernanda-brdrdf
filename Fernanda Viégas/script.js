    // ===========================
    // ANIMATION SCROLL : TIMELINE & CARDS
    // ===========================

    const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
        }
        });
    },
    {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
    }
    );

    // ===========================
    // ANIMATION TIMELINE AU SCROLL
    // ===========================

    const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
        entry.target.classList.add('timeline-visible');
        }
    });
    }, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
    });

    // ===========================
    // TRANSITIONS DE PAGE
    // ===========================

    function setupPageTransitions() {
    const links = document.querySelectorAll('a[href]:not([target="_blank"])');

    links.forEach((link) => {
        link.addEventListener("click", function (e) {
        const href = this.getAttribute("href");

        // Ignorer les ancres (#) et liens externes
        if (href.startsWith("#") || href.startsWith("http")) {
            return;
        }

        e.preventDefault();

        // Ajouter classe de transition
        document.body.classList.add("page-transition");

        // Naviguer après l'animation
        setTimeout(() => {
            window.location.href = href;
        }, 400);
        });
    });
    }

    // ===========================
    // INITIALISATION AU CHARGEMENT
    // ===========================

    document.addEventListener("DOMContentLoaded", () => {
    // Observer la timeline
    const timeline = document.querySelector('.timeline');
    if (timeline) {
        timelineObserver.observe(timeline);
    }

    // Observer les éléments de timeline
    const timelineItems = document.querySelectorAll(".timeline-item");
    timelineItems.forEach((item) => observer.observe(item));

    // Observer les cartes de projets
    const projectCards = document.querySelectorAll(".project-card");
    projectCards.forEach((card) => observer.observe(card));

    // Setup transitions
    setupPageTransitions();
    });
// ===========================
// WIND MAP ARTISTIC BACKGROUND
// Animation de fond uniquement
// ===========================

(function() {
  const canvas = document.getElementById('windCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  
  canvas.width = width;
  canvas.height = height;
  
  // Configuration (fond assombri)
  const config = {
    particleCount: 250,
    lineLength: 50,
    speed: 0.4,
    curlStrength: 0.002,
    fadeSpeed: 0.12
  };
  
  // Couleurs turquoise/coral inspirées de Fernanda Viégas
  const colors = [
    { r: 94, g: 201, b: 201 },   // Turquoise
    { r: 127, g: 227, b: 227 },  // Turquoise clair
    { r: 80, g: 190, b: 190 },   // Turquoise moyen
    { r: 255, g: 139, b: 167 },  // Rose coral
    { r: 150, g: 220, b: 220 }   // Cyan clair
  ];
  
  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
      this.life = Math.random() * 150 + 80;
      this.maxLife = this.life;
      this.trail = [];
      this.maxTrail = Math.floor(Math.random() * 35) + 25;
      this.width = Math.random() * 1.8 + 0.5;
      
      const colorIndex = Math.floor(Math.random() * colors.length);
      this.color = colors[colorIndex];
    }
    
    update(time, noiseField) {
      const gridX = Math.floor(this.x / 20);
      const gridY = Math.floor(this.y / 20);
      const index = gridX + gridY * Math.ceil(width / 20);
      
      if (noiseField[index]) {
        const force = noiseField[index];
        this.vx += Math.cos(force.angle) * force.strength * 0.4;
        this.vy += Math.sin(force.angle) * force.strength * 0.4;
      }
      
      const curlX = Math.sin(time * 0.0003 + this.y * config.curlStrength) * 0.5;
      const curlY = Math.cos(time * 0.0003 + this.x * config.curlStrength) * 0.5;
      
      this.vx += curlX * 0.2;
      this.vy += curlY * 0.2;
      this.vx *= 0.99;
      this.vy *= 0.99;
      
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed > 3) {
        this.vx = (this.vx / speed) * 3;
        this.vy = (this.vy / speed) * 3;
      }
      
      this.x += this.vx * config.speed;
      this.y += this.vy * config.speed;
      
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > this.maxTrail) {
        this.trail.shift();
      }
      
      this.life--;
      
      const margin = 100;
      if (this.x < -margin) this.x = width + margin;
      if (this.x > width + margin) this.x = -margin;
      if (this.y < -margin) this.y = height + margin;
      if (this.y > height + margin) this.y = -margin;
      
      if (this.life <= 0) {
        this.reset();
      }
    }
    
    draw() {
      if (this.trail.length < 2) return;
      
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      
      for (let i = 0; i < this.trail.length - 1; i++) {
        const p0 = this.trail[Math.max(0, i - 1)];
        const p1 = this.trail[i];
        const p2 = this.trail[i + 1];
        const p3 = this.trail[Math.min(this.trail.length - 1, i + 2)];
        
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
      
      const gradient = ctx.createLinearGradient(
        this.trail[0].x,
        this.trail[0].y,
        this.x,
        this.y
      );
      
      const opacity = (this.life / this.maxLife) * 0.5;
      gradient.addColorStop(0, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);
      gradient.addColorStop(0.4, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${opacity * 0.4})`);
      gradient.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${opacity})`);
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = this.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.width * 1.3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${opacity * 1.1})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0.6)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  
  function createNoiseField(time) {
    const field = [];
    const gridSize = 20;
    const cols = Math.ceil(width / gridSize);
    const rows = Math.ceil(height / gridSize);
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const angle = 
          Math.sin(x * 0.05 + time * 0.0002) * Math.PI +
          Math.cos(y * 0.05 + time * 0.0003) * Math.PI;
        
        const strength = 
          (Math.sin(x * 0.03 + time * 0.0001) + 
           Math.cos(y * 0.03 + time * 0.0002)) * 0.5;
        
        field.push({ angle, strength });
      }
    }
    
    return field;
  }
  
  const particles = [];
  for (let i = 0; i < config.particleCount; i++) {
    particles.push(new Particle());
  }
  
  let time = 0;
  
  function animate() {
    ctx.fillStyle = `rgba(15, 20, 20, ${config.fadeSpeed})`; // Fond turquoise foncé
    ctx.fillRect(0, 0, width, height);
    
    time++;
    const noiseField = createNoiseField(time);
    
    particles.forEach(particle => {
      particle.update(time, noiseField);
      particle.draw();
    });
    
    requestAnimationFrame(animate);
  }
  
  animate();
  
  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  });
})();

