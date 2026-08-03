// ─── PORTFOLIO JAVASCRIPT ─────────────────────────────────
// Main entry point - initializes all modules when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize all modules
  initThemeToggle();
  initBackgroundParticles();
  initLoadingScreen();
  initScrollProgress();
  initMobileNav();
  initScrollAnimations();
  initActiveNavLink();
  initStatsCounter();
  initWorkFilters();
  initContactForm();
  initSmoothScroll();
});

// ─── THEME TOGGLE ─────────────────────────────────────────
function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  
  // Check for saved theme preference or system preference
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  
  html.setAttribute('data-theme', initialTheme);
  updateThemeToggleAria(initialTheme);
  
  toggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggleAria(newTheme);
  });
  
  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      const newTheme = e.matches ? 'dark' : 'light';
      html.setAttribute('data-theme', newTheme);
      updateThemeToggleAria(newTheme);
    }
  });
}

function updateThemeToggleAria(theme) {
  const toggle = document.getElementById('theme-toggle');
  const isLight = theme === 'light';
  toggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  toggle.setAttribute('aria-pressed', isLight);
}

// ─── BACKGROUND PARTICLES ─────────────────────────────────
function initBackgroundParticles() {
  const container = document.getElementById('bg-particles');
  if (!container) return;
  
  const particleCount = window.innerWidth < 768 ? 15 : 30;
  
  for (let i = 0; i < particleCount; i++) {
    createParticle(container);
  }
  
  // Recreate particles on resize (debounced)
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      container.innerHTML = '';
      const newCount = window.innerWidth < 768 ? 15 : 30;
      for (let i = 0; i < newCount; i++) {
        createParticle(container);
      }
    }, 250);
  });
}

function createParticle(container) {
  const particle = document.createElement('div');
  particle.className = 'bg-particle';
  
  // Random starting position
  const startX = Math.random() * 100;
  const startY = Math.random() * 100;
  
  // Random animation duration and delay
  const duration = 10 + Math.random() * 20;
  const delay = Math.random() * 5;
  
  particle.style.cssText = `
    left: ${startX}%;
    top: ${startY}%;
    animation-duration: ${duration}s;
    animation-delay: ${delay}s;
    width: ${2 + Math.random() * 4}px;
    height: ${2 + Math.random() * 4}px;
    opacity: ${0.2 + Math.random() * 0.4};
  `;
  
  container.appendChild(particle);
}

// ─── LOADING SCREEN ───────────────────────────────────────
function initLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  if (!loadingScreen) return;
  
  // Hide loading screen after page loads
  window.addEventListener('load', () => {
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
      // Remove from DOM after transition
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 500);
    }, 300);
  });
  
  // Fallback: hide after 3 seconds max
  setTimeout(() => {
    loadingScreen.classList.add('hidden');
  }, 3000);
}

// ─── SCROLL PROGRESS ──────────────────────────────────────
function initScrollProgress() {
  const progressBar = document.getElementById('scroll-progress');
  if (!progressBar) return;
  
  let ticking = false;
  
  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = scrollTop / docHeight;
    progressBar.style.transform = `scaleX(${scrollPercent})`;
    ticking = false;
  }
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
}

// ─── MOBILE NAV ───────────────────────────────────────────
function initMobileNav() {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');
  
  if (!navToggle || !navLinks) return;
  
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
    navToggle.innerHTML = isOpen ? '&times;' : '&#9776;';
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  
  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.innerHTML = '&#9776;';
      document.body.style.overflow = '';
    });
  });
  
  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.innerHTML = '&#9776;';
      document.body.style.overflow = '';
      navToggle.focus();
    }
  });
}

// ─── SCROLL ANIMATIONS ────────────────────────────────────
function initScrollAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Unobserve after animation to improve performance
        observer.unobserve(entry.target);
      }
    });
  }, { 
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  fadeElements.forEach(el => observer.observe(el));
}

// ─── ACTIVE NAV LINK ON SCROLL ────────────────────────────
function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');
  
  let ticking = false;
  
  function updateActiveLink() {
    let current = '';
    const scrollY = window.scrollY + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.style.color = 'var(--text)';
        link.setAttribute('aria-current', 'page');
      } else {
        link.style.color = '';
        link.removeAttribute('aria-current');
      }
    });
    
    ticking = false;
  }
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateActiveLink);
      ticking = true;
    }
  }, { passive: true });
  
  // Initial check
  updateActiveLink();
}

// ─── STATS COUNTER ANIMATION ──────────────────────────────
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number[data-count]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  statNumbers.forEach(el => observer.observe(el));
}

function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-count'), 10);
  const duration = 2000;
  const startTime = performance.now();
  const isPercentage = element.textContent.includes('%');
  const suffix = isPercentage ? '%' : '';
  
  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Easing function (ease-out)
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    
    element.textContent = current + suffix;
    
    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target + suffix;
    }
  }
  
  requestAnimationFrame(updateCounter);
}

// ─── WORK FILTERS ─────────────────────────────────────────
function initWorkFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');
  
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      
      // Update active button
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      
      // Filter cards
      workCards.forEach(card => {
        const tags = card.getAttribute('data-tags') || '';
        const shouldShow = filter === 'all' || tags.includes(filter);
        
        if (shouldShow) {
          card.style.display = 'block';
          // Trigger reflow for animation
          card.offsetHeight;
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            if (!card.style.opacity || card.style.opacity === '0') {
              card.style.display = 'none';
            }
          }, 300);
        }
      });
    });
  });
}

// ─── CONTACT FORM ─────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  const inputs = form.querySelectorAll('.form-input');
  
  // Real-time validation
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        validateField(input);
      }
    });
  });
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    let isValid = true;
    inputs.forEach(input => {
      if (!validateField(input)) {
        isValid = false;
      }
    });
    
    if (!isValid) {
      showToast('Please fix the errors above', 'error');
      return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<svg class="loading-spinner" style="width:20px;height:20px;border-width:2px;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="30 60" stroke-linecap="round" style="animation: spin 1s linear infinite;"></circle></svg> Sending...';
    submitBtn.disabled = true;
    
    // Simulate form submission (replace with actual API call)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Success
    showToast('Thanks for reaching out! I\'ll get back to you soon.', 'success');
    form.reset();
    inputs.forEach(input => input.classList.remove('error'));
    
    // Restore button
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  });
}

function validateField(input) {
  const value = input.value.trim();
  let isValid = true;
  let errorMessage = '';
  
  if (input.hasAttribute('required') && !value) {
    isValid = false;
    errorMessage = input.id === 'email' ? 'Please enter your email' : `Please enter your ${input.id}`;
  } else if (input.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      isValid = false;
      errorMessage = 'Please enter a valid email address';
    }
  }
  
  if (isValid) {
    input.classList.remove('error');
  } else {
    input.classList.add('error');
  }
  
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) {
    errorEl.textContent = errorMessage;
  }
  
  return isValid;
}

// ─── TOAST NOTIFICATIONS ──────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const icons = {
    success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    ${icons[type] || icons.info}
    <span class="toast-message">${message}</span>
    <button class="toast-close" aria-label="Dismiss notification">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
  `;
  
  container.appendChild(toast);
  
  // Auto dismiss after 5 seconds
  const dismissTimeout = setTimeout(() => dismissToast(toast), 5000);
  
  // Manual dismiss
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(dismissTimeout);
    dismissToast(toast);
  });
}

function dismissToast(toast) {
  toast.classList.add('hidden');
  setTimeout(() => {
    toast.remove();
  }, 300);
}

// ─── SMOOTH SCROLL ────────────────────────────────────────
function initSmoothScroll() {
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = document.querySelector('.nav-bar').offsetHeight;
        const targetPosition = target.offsetTop - navHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        
        // Update URL without scrolling
        history.pushState(null, '', targetId);
      }
    });
  });
}

// ─── UTILITY FUNCTIONS ────────────────────────────────────
// Debounce function for performance
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for scroll events
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}