import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './cart.js';

gsap.registerPlugin(ScrollTrigger);

// Initialize Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  smoothTouch: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Enable ScrollTrigger to sync with Lenis
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0, 0);


// --- Mobile Navigation Logic ---
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const body = document.body;

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    
    // Toggle hamburger icon animation
    const spans = hamburger.querySelectorAll('span');
    if (hamburger.classList.contains('active')) {
      gsap.to(spans[0], { y: 8, rotation: 45, duration: 0.3 });
      gsap.to(spans[1], { opacity: 0, duration: 0.3 });
      gsap.to(spans[2], { y: -8, rotation: -45, duration: 0.3 });
      body.style.overflow = 'hidden'; // Prevent scroll when menu is open
    } else {
      gsap.to(spans[0], { y: 0, rotation: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.3 });
      gsap.to(spans[2], { y: 0, rotation: 0, duration: 0.3 });
      body.style.overflow = '';
    }
  });

  // Close menu on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      body.style.overflow = '';
      
      const spans = hamburger.querySelectorAll('span');
      gsap.to(spans[0], { y: 0, rotation: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.3 });
      gsap.to(spans[2], { y: 0, rotation: 0, duration: 0.3 });
    });
  });
}


// --- Cinematic Preloader & Transitions ---
const preloader = document.querySelector('.preloader');
const preloaderContent = document.querySelector('.preloader-content');
const preloaderLogo = document.querySelector('.preloader-logo');
const preloaderLine = document.querySelector('.preloader-line');
const bgTop = document.querySelector('.preloader-bg-top');
const bgBottom = document.querySelector('.preloader-bg-bottom');

window.addEventListener('load', () => {
  const preloaderSeen = sessionStorage.getItem('cea_preloader_seen');
  
  if (preloader && !preloaderSeen) {
    sessionStorage.setItem('cea_preloader_seen', 'true');
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.style.display = 'none';
        initPageAnimations();
      }
    });

    // Full cinematic sequence: logo in → line grows → exit
    tl.to(preloaderLogo, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" })
      .to(preloaderLine, { width: 120, duration: 0.8, ease: "power2.inOut" }, "-=0.3")
      .to(preloaderContent, { opacity: 0, duration: 0.5, delay: 0.3 })
      .to(bgTop, { yPercent: -100, duration: 0.9, ease: "power3.inOut" }, "-=0.1")
      .to(bgBottom, { yPercent: 100, duration: 0.9, ease: "power3.inOut" }, "<");

  } else {
    if (preloader) preloader.style.display = 'none';
    initPageAnimations();
  }
});

// Intercept Links for smooth exit transition
document.querySelectorAll('a').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    if (this.hostname === window.location.hostname && !this.hash && this.getAttribute('target') !== '_blank') {
      const targetUrl = this.href;
      
      if(preloader) {
         e.preventDefault();
         preloader.style.display = 'flex';
         gsap.set(bgTop, { yPercent: -100 });
         gsap.set(bgBottom, { yPercent: 100 });
         gsap.set(preloaderContent, { opacity: 0 });

         const tl = gsap.timeline({
            onComplete: () => { window.location.href = targetUrl; }
         });

         tl.to([bgTop, bgBottom], { yPercent: 0, duration: 0.8, ease: "power3.inOut" });
      }
    }
  });
});


// --- Sophisticated Animations ---
function initPageAnimations() {
  
  // 1. Hero Text Reveal (Cinematic 'mask' stagger)
  const heroTitleLines = document.querySelectorAll('.hero-title > div');
  if (heroTitleLines.length > 0) {
    gsap.fromTo(heroTitleLines, 
      { y: 50, opacity: 0, rotationX: -20 },
      { y: 0, opacity: 1, rotationX: 0, duration: 1.2, stagger: 0.15, ease: "power3.out" }
    );
  }

  const heroSubtitle = document.querySelector('.hero-subtitle');
  const heroBtn = document.querySelector('.hero-btn');
  if (heroSubtitle) {
    gsap.fromTo([heroSubtitle, heroBtn], 
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power2.out", delay: 0.5 }
    );
  }

  // Hero Image scale up
  const heroMainImg = document.querySelector('.hero-main-img');
  if (heroMainImg) {
    gsap.fromTo(heroMainImg,
       { scale: 1.1, opacity: 0 },
       { scale: 1, opacity: 1, duration: 1.5, ease: "power3.inOut" }
    );
  }

  // 2. Parallax Effects
  const heroSection = document.querySelector('.hero-section');
  if (heroSection && heroMainImg) {
     window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        gsap.to(heroMainImg, {
           x: x, y: y, duration: 2, ease: "power2.out"
        });
     });
  }

  // 3. Scroll Reveals (.reveal-up)
  const revealElements = document.querySelectorAll('.reveal-up');
  revealElements.forEach(el => {
    gsap.fromTo(el, 
       { y: 40, opacity: 0, scale: 0.98 }, // Reduced y for subtler mobile reveal
       { 
         y: 0, opacity: 1, scale: 1, 
         duration: 1, 
         ease: "power3.out",
         scrollTrigger: {
           trigger: el,
           start: "top 90%", // Trigger slightly later for mobile
           toggleActions: "play none none reverse"
         }
       }
    );
  });

  // Features Pill Parallax & Float
  const featPill = document.querySelector('.features-pill');
  if (featPill) {
     gsap.fromTo(featPill, 
       { y: 40, opacity: 0 },
       { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 1 }
     );
     // Parallax on scroll
     gsap.to(featPill, {
        yPercent: -30,
        ease: "none",
        scrollTrigger: {
           trigger: '.hero-section',
           start: "top top",
           end: "bottom top",
           scrub: true
        }
     });
  }
}

// --- AJAX Contact Form Submission ---
document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const message = document.getElementById('contact-message').value.trim();
      const submitBtn = document.getElementById('contact-submit');
      const statusDiv = document.getElementById('contact-status');

      if (!name || !email || !message) {
        statusDiv.style.display = 'block';
        statusDiv.style.color = '#E07A5F'; // Soft coral red
        statusDiv.innerHTML = 'All fields are mandatory.';
        return;
      }

      // Disable inputs and button
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending message...';
      statusDiv.style.display = 'block';
      statusDiv.style.color = '#EFECE1';
      statusDiv.style.borderColor = 'rgba(255,255,255,0.1)';
      statusDiv.innerHTML = 'Connecting to server...';

      try {
        const response = await fetch('/submit-contact/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ name, email, message })
        });
        
        const data = await response.json();

        if (response.ok) {
          statusDiv.style.color = '#A3B18A'; // Soft sage green
          statusDiv.style.borderColor = 'rgba(163, 177, 138, 0.2)';
          statusDiv.innerHTML = 'Thank you! Your message has been sent successfully.';
          contactForm.reset();
        } else {
          statusDiv.style.color = '#E07A5F';
          statusDiv.style.borderColor = 'rgba(224, 122, 95, 0.2)';
          statusDiv.innerHTML = data.error || 'An error occurred. Please try again.';
        }
      } catch (error) {
        console.error('Error submitting contact form:', error);
        statusDiv.style.color = '#E07A5F';
        statusDiv.style.borderColor = 'rgba(224, 122, 95, 0.2)';
        statusDiv.innerHTML = 'A network error occurred. Please check your connection and try again.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send Message &nbsp; &rarr;';
      }
    });
  }
});
