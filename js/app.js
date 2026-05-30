/* ============================================
   CLOUD WASH – App Logic & 3D Bubble Engine
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Dark Mode Toggle ----------
  const themeToggle = document.getElementById('themeToggle');
  const body = document.body;
  
  const currentTheme = localStorage.getItem('cloudwash_theme');
  if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    if (themeToggle) themeToggle.textContent = '☀️';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      body.classList.toggle('dark-mode');
      const isDark = body.classList.contains('dark-mode');
      localStorage.setItem('cloudwash_theme', isDark ? 'dark' : 'light');
      themeToggle.textContent = isDark ? '☀️' : '🌙';
    });
  }

  // ---------- Navbar Scroll Effect ----------
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  // ---------- Smooth Scroll & Interactions ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.pageYOffset - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  // ---------- Scroll Reveal ----------
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  revealElements.forEach(el => revealObserver.observe(el));

  // ---------- Interactive Lift & Tilt (Clothes Cards) ----------
  document.querySelectorAll('.clothing-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xPct = x / rect.width - 0.5;
      const yPct = y / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${xPct * 15}deg) rotateX(${-yPct * 15}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg) translateY(0)`;
    });
  });

  // ---------- Cart & Service Logic ----------
  const servicePrices = {
    'basic': 350, 'premium': 650, 'business': 1200,
    'dry-cleaning': 500, 'ironing': 200, 'express': 800
  };

  const cartState = {
    'tshirt':  { name: 'T-Shirt', price: 30, qty: 0 },
    'trousers':{ name: 'Trousers', price: 50, qty: 0 },
    'dress':   { name: 'Dress', price: 80, qty: 0 },
    'jacket':  { name: 'Jacket/Coat', price: 120, qty: 0 },
    'suit':    { name: 'Suit', price: 200, qty: 0 },
    'blanket': { name: 'Blanket', price: 150, qty: 0 },
    'shoes':   { name: 'Shoes', price: 100, qty: 0 },
    'carpet':  { name: 'Carpet/Rug', price: 300, qty: 0 }
  };

  let cartTotal = 0;

  window.updateQty = function(id, change) {
    if (!cartState[id]) return;
    cartState[id].qty = Math.max(0, cartState[id].qty + change);
    const qtyEl = document.getElementById(`qty-${id}`);
    if (qtyEl) qtyEl.textContent = cartState[id].qty;
    renderCart();

    // Trigger minimal scale pop on the image
    const card = qtyEl.closest('.clothing-card');
    const img = card.querySelector('.interaction-lift');
    if (img) {
      img.style.transform = 'scale(1.2)';
      setTimeout(() => img.style.transform = '', 200);
    }
  };

  function renderCart() {
    const list = document.getElementById('cartItemsList');
    const emptyMsg = document.getElementById('emptyCartMsg');
    const subtotalBox = document.getElementById('cartSubtotal');
    const subtotalText = document.getElementById('cartSubtotalAmount');
    if(!list) return;

    list.innerHTML = '';
    cartTotal = 0;
    let hasItems = false;

    Object.values(cartState).forEach(item => {
      if (item.qty > 0) {
        hasItems = true;
        const total = item.qty * item.price;
        cartTotal += total;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `<span>${item.name} x ${item.qty}</span><span>ETB ${total.toLocaleString()}</span>`;
        list.appendChild(div);
      }
    });

    if (hasItems) {
      emptyMsg.style.display = 'none';
      subtotalBox.style.display = 'flex';
      subtotalText.textContent = `ETB ${cartTotal.toLocaleString()}`;
    } else {
      emptyMsg.style.display = 'block';
      subtotalBox.style.display = 'none';
    }
    calculateFinalTotal();
  }

  function calculateFinalTotal() {
    const select = document.getElementById('servicePackage');
    const val = select ? select.value : '';
    const pkgPrice = val ? (servicePrices[val] || 0) : 0;
    const final = cartTotal + pkgPrice;
    
    const wrapper = document.getElementById('orderTotal');
    const display = document.getElementById('totalAmount');
    if (final > 0 && wrapper && display) {
      wrapper.style.display = 'flex';
      display.textContent = `ETB ${final.toLocaleString()}`;
    } else if (wrapper) {
      wrapper.style.display = 'none';
    }
  }

  document.getElementById('servicePackage')?.addEventListener('change', calculateFinalTotal);

  // Set min date to today
  const dp = document.getElementById('pickupDate');
  if(dp) dp.setAttribute('min', new Date().toISOString().split('T')[0]);

  // ---------- Form Validation for Chapa ----------
  window.validateOrderForm = function() {
    const form = document.getElementById('orderForm');
    const getVal = id => document.getElementById(id)?.value.trim() || '';
    
    const firstName = getVal('firstName'), lastName = getVal('lastName');
    const email = getVal('email'), phone = getVal('phone'), address = getVal('address');
    const service = getVal('servicePackage'), date = getVal('pickupDate'), time = getVal('pickupTime');

    if(!firstName || !lastName || !email || !phone || !address || !date || !time) {
      window.showToast('Please fill all required fields.', 'error');
      return null;
    }
    if(!email.includes('@')) { window.showToast('Valid email required.', 'error'); return null; }
    if(phone.length < 9) { window.showToast('Valid phone required.', 'error'); return null; }
    if(!service && cartTotal === 0) { window.showToast('Select clothes or a package.', 'error'); return null; }

    const pkgTotal = servicePrices[service] || 0;
    const amount = cartTotal + pkgTotal;
    
    let instructions = getVal('instructions');
    let cartDesc = '';
    if (cartTotal > 0) {
      cartDesc = 'CUSTOM ITEMS:\\n' + Object.values(cartState).filter(i=>i.qty>0).map(i=>`- ${i.name}: ${i.qty}`).join('\\n');
    }
    if (cartDesc) instructions = cartDesc + (instructions ? '\\n\\nOTHER:\\n' + instructions : '');

    return { firstName, lastName, email, phone, address, service, pickupDate: date, pickupTime: time, amount, instructions };
  };

  // Toast
  window.showToast = function(msg, type='success') {
    const toast = document.getElementById('toast');
    if(!toast) return;
    toast.textContent = msg;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3500);
  };

  // ---------- 3D Floating Soap Bubbles Engine ----------
  const canvas = document.getElementById('bubbleCanvas');
  const ctx = canvas.getContext('2d');
  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // --- Optimization: Pre-render bubble offscreen ---
  const offscreenCanvas = document.createElement('canvas');
  const offscreenCtx = offscreenCanvas.getContext('2d');
  const BUBBLE_RENDER_SIZE = 100;
  offscreenCanvas.width = BUBBLE_RENDER_SIZE * 2;
  offscreenCanvas.height = BUBBLE_RENDER_SIZE * 2;
  
  const center = BUBBLE_RENDER_SIZE;
  const renderSize = BUBBLE_RENDER_SIZE * 0.8;
  
  const grad = offscreenCtx.createRadialGradient(
    center - renderSize * 0.3, center - renderSize * 0.3, 0, 
    center, center, renderSize
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
  grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.2)');
  grad.addColorStop(0.9, 'rgba(59, 130, 246, 0.1)'); // light blue edge
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.4)');
  
  offscreenCtx.beginPath();
  offscreenCtx.arc(center, center, renderSize, 0, Math.PI * 2);
  offscreenCtx.fillStyle = grad;
  offscreenCtx.fill();
  
  // Highlight
  offscreenCtx.beginPath();
  offscreenCtx.ellipse(
    center - renderSize * 0.4, center - renderSize * 0.4, 
    renderSize * 0.2, renderSize * 0.1, 
    Math.PI / 4, 0, Math.PI * 2
  );
  offscreenCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  offscreenCtx.fill();

  class Bubble {
    constructor() {
      this.reset();
      this.y = Math.random() * height; // initial random spread
    }
    reset() {
      this.x = Math.random() * width;
      this.y = height + Math.random() * 200;
      this.size = Math.random() * 20 + 5;
      this.speedY = Math.random() * 1.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.phase = Math.random() * Math.PI * 2;
      this.wobbleSpeed = Math.random() * 0.03 + 0.01;
      this.life = 0;
    }
    update() {
      this.life += 0.01;
      this.y -= this.speedY;
      this.x += this.speedX + Math.sin(this.phase + this.y * 0.01) * 0.5;
      
      // Wobble effect (3d feel)
      this.currentW = this.size + Math.sin(this.life * 5) * (this.size * 0.1);
      this.currentH = this.size + Math.cos(this.life * 5) * (this.size * 0.1);

      if (this.y < -100) this.reset();
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      
      const scaleW = this.currentW / renderSize;
      const scaleH = this.currentH / renderSize;
      ctx.scale(scaleW, scaleH);
      
      ctx.drawImage(offscreenCanvas, -center, -center);
      
      ctx.restore();
    }
  }

  const bubbles = Array.from({length: 40}, () => new Bubble());

  // Mouse repulsion
  let mouse = { x: null, y: null };
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    bubbles.forEach(b => {
      // Repel from mouse slightly
      if (mouse.x && mouse.y) {
        const dx = b.x - mouse.x;
        const dy = b.y - mouse.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 150) {
          b.x += (dx / dist) * 1;
          b.y += (dy / dist) * 1;
        }
      }

      b.update();
      b.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
});
