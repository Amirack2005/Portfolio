// ─── MOBILE NAV TOGGLE ──────────────────────────────────
const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ─── SCROLL FADE-IN ANIMATIONS ──────────────────────────
const fadeEls = document.querySelectorAll('.hero, .about, .works, .contact');
fadeEls.forEach(el => el.classList.add('fade-in'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => observer.observe(el));

// ─── ACTIVE NAV LINK ON SCROLL ──────────────────────────
const sections = document.querySelectorAll('section[id]');
const links    = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 100) {
      current = section.getAttribute('id');
    }
  });

  links.forEach(link => {
    link.style.color = link.getAttribute('href') === `#${current}`
      ? 'var(--text)'
      : '';
  });
});

// ─── CONTACT FORM ───────────────────────────────────────
function handleContact() {
  const inputs = document.querySelectorAll('.form-input');
  let valid = true;

  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.style.borderColor = 'var(--purple)';
      valid = false;
    } else {
      input.style.borderColor = '';
    }
  });

  if (!valid) return;

  // Replace this with a real form submission (e.g. EmailJS or Formspree)
  alert('Thanks for reaching out! I\'ll get back to you soon.');
  inputs.forEach(input => input.value = '');
}
