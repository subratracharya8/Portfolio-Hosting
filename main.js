import './style.css';
import { gsap } from 'gsap';
import { initBackground, updateBackgroundTheme } from './background.js';

// Initialize Three.js Background
initBackground();

// Theme Switcher Logic
const themeBtn = document.getElementById('theme-toggle');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
if (savedTheme === 'light') {
  document.documentElement.setAttribute('data-theme', 'light');
  sunIcon.style.display = 'none';
  moonIcon.style.display = 'block';
  // Use a slight timeout to ensure Three.js is fully initialized before updating theme
  setTimeout(() => updateBackgroundTheme(true), 100);
} else {
  setTimeout(() => updateBackgroundTheme(false), 100);
}

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'light') {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('portfolio-theme', 'dark');
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
      updateBackgroundTheme(false);
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('portfolio-theme', 'light');
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
      updateBackgroundTheme(true);
    }
  });
}

// Custom Cursor Logic
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');

document.addEventListener('mousemove', (e) => {
  // Cursor instantly follows
  gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0 });
  // Follower tracks much faster now (0.05s)
  gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.05 });
});

// Hover effect for links and buttons
const initHoverEffects = () => {
  const hoverElements = document.querySelectorAll('a, button, .glass-card, .btn-primary, .btn-secondary, .image-wrapper');

  hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });
};

initHoverEffects();

// SPA Router Logic
const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.view');

function navigateTo(targetId) {
  // Update Nav Links
  navLinks.forEach(link => {
    link.classList.remove('active');
    if(link.getAttribute('data-target') === targetId) {
      link.classList.add('active');
    }
  });

  // Find target view and current view
  let targetView = document.getElementById(`view-${targetId}`);
  if(!targetView) return;
  
  let currentView = document.querySelector('.active-view');
  
  if (currentView === targetView) return;

  // Transition out current view
  if (currentView) {
    gsap.to(currentView, {
      opacity: 0,
      y: -20,
      duration: 0.3,
      onComplete: () => {
        currentView.classList.remove('active-view');
        currentView.style.display = 'none';
        
        // Transition in new view
        targetView.style.display = 'block';
        targetView.classList.add('active-view');
        
        gsap.fromTo(targetView, 
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
        );
        
        // Animate elements inside the new view
        animateViewElements(targetView);
      }
    });
  } else {
    // Initial load fallback
    targetView.style.display = 'block';
    targetView.classList.add('active-view');
    gsap.fromTo(targetView, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    animateViewElements(targetView);
  }
}

// Animate elements inside the active view
function animateViewElements(view) {
  const elements = view.querySelectorAll('.glass-card, .timeline-item, .image-wrapper, .hero-content > *');
  if(elements.length > 0) {
    gsap.fromTo(elements, 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
    );
  }
}

// Setup Event Listeners for Navigation
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('data-target');
    navigateTo(target);
    // Update hash for basic history state
    window.history.pushState(null, null, `#${target}`);
  });
});

// Handle initial load based on URL hash
window.addEventListener('load', () => {
  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById(`view-${hash}`)) {
    navigateTo(hash);
  } else {
    // Default to home, but play initial hero animations
    animateViewElements(document.getElementById('view-home'));
  }
});
