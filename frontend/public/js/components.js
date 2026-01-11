// Embedded header and footer components
const headerHTML = `<header>
  <div class="header-container">
    <a href="./index.html" style="text-decoration: none; color: inherit;">
      <h1><img src="./images/logo.jpg" alt="School Logo" class="school-logo" /> Ratna Rajya S.S</h1>
    </a>
    <button class="hamburger-menu" aria-label="Toggle menu">
      <span></span>
      <span></span>
      <span></span>
    </button>
    <nav class="nav-menu">
      <a href="./about.html">About</a>
      <a href="./academics.html">Academics</a>
      <a href="./faculty.html">Faculty</a>
      <a href="./news.html">News</a>
      <a href="./results.html">Results</a>
      <a href="./gallery.html">Gallery</a>
      <a href="./contact.html">Contact</a>
    </nav>
  </div>
</header>`;

const footerHTML = `<footer>
  <div class="footer-content">
    <div class="footer-section">
      <h3>Ratna Rajya S.S</h3>
      <p class="muted">Dedicated to providing quality education and nurturing future leaders.</p>
    </div>
    <div class="footer-section">
      <h3>Quick Links</h3>
      <a href="./about.html">About Us</a>
      <a href="./academics.html">Academics</a>
      <a href="./faculty.html">Faculty</a>
      <a href="./news.html">News</a>
    </div>
    <div class="footer-section">
      <h3>Resources</h3>
      <a href="./results.html">Results</a>
      <a href="./events.html">Events</a>
      <a href="./gallery.html">Gallery</a>
      <a href="./contact.html">Contact</a>
    </div>
  </div>
  <div class="footer-bottom">
    <p>&copy; <span id="year"></span> Ratna Rajya S.S. All rights reserved.</p>
  </div>
</footer>`;

// Load header and footer components
function loadComponents() {
  // Load header
  const headerPlaceholder = document.getElementById('header-placeholder');
  if (headerPlaceholder) {
    headerPlaceholder.innerHTML = headerHTML;
    
    // Setup hamburger menu
    setupNavigation();
  }

  // Load footer
  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (footerPlaceholder) {
    footerPlaceholder.innerHTML = footerHTML;
    
    // Set year after footer loads
    setTimeout(() => {
      const yearElement = document.getElementById('year');
      if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
      }
    }, 100);
  }
}

// Setup navigation menu functionality
function setupNavigation() {
  // Hamburger menu toggle
  const hamburger = document.querySelector('.hamburger-menu');
  const navMenu = document.querySelector('.nav-menu');
  
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.header-container')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
  }
  
  // Highlight active menu item based on current page
  const currentPath = window.location.pathname;
  const currentPage = currentPath.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-menu a');
  
  navLinks.forEach(link => {
    const linkPath = link.getAttribute('href');
    if (!linkPath) return;
    
    // Normalize paths for comparison
    const linkPage = linkPath.replace('./', '').replace('/', '');
    const normalizedCurrent = currentPage || 'index.html';
    
    // Check if current page matches link page
    if (linkPage === normalizedCurrent || 
        (normalizedCurrent === '' && linkPage === 'index.html') ||
        (normalizedCurrent === 'index.html' && linkPage === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// Load components when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadComponents);
} else {
  loadComponents();
}

