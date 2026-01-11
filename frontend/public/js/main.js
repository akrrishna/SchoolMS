const apiBase = 'http://localhost:5000/api';

const qs = (id) => document.getElementById(id);
const setYear = () => {
  const el = qs('year');
  if (el) el.textContent = new Date().getFullYear();
};

const fetchJSON = async (path) => {
  const res = await fetch(`${apiBase}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return dateStr;
  }
};

const renderNotices = (data) => {
  const container = qs('notices');
  if (!container) return;
  
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="card"><p class="muted">No notices available at the moment.</p></div>';
    return;
  }

  // Limit to 3 on homepage, show all on notices page
  const isHomepage = window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
  const limit = isHomepage ? 3 : data.length;
  const activeNotices = data.filter(n => n.isActive !== false).slice(0, limit);
  
  container.innerHTML = activeNotices
    .map(
      (n) => `
      <div class="card" style="cursor: pointer;" onclick="window.location.href='./news-detail.html?type=notice&id=${n._id}'">
        <span class="pill ${n.category || 'general'}">${(n.category || 'general').toUpperCase()}</span>
        <h3 style="margin-top: 0.75rem;">${n.title}</h3>
        <p style="margin: 0.75rem 0;">${(n.content || '').substring(0, 150)}${n.content && n.content.length > 150 ? '...' : ''}</p>
        <div class="date">
          <span>📅</span>
          <span>${formatDate(n.date)}</span>
        </div>
        <div style="margin-top: 0.75rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
          <a href="./news-detail.html?type=notice&id=${n._id}" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;" onclick="event.stopPropagation();">Read More →</a>
          ${n.pdfFile ? `<a href="http://localhost:5000${n.pdfFile}" target="_blank" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;" onclick="event.stopPropagation();">View PDF</a>` : ''}
        </div>
      </div>`
    )
    .join('');
};

const renderResults = (data) => {
  const container = qs('results');
  if (!container) return;
  
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="card"><p class="muted">No results available at the moment.</p></div>';
    return;
  }

  const recentResults = data;
  
  container.innerHTML = recentResults
    .map(
      (r) => `
      <div class="card">
        <h3>${r.title}</h3>
        <div class="muted" style="margin: 0.5rem 0;">
          <strong>${r.examType || 'Exam'}</strong> • ${r.year || 'N/A'} • ${r.program || 'General'}
        </div>
        ${r.statistics ? `
          <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; font-size: 0.875rem;">
              ${r.statistics.passPercentage ? `<div><strong>Pass Rate:</strong> ${r.statistics.passPercentage}%</div>` : ''}
              ${r.statistics.totalStudents ? `<div><strong>Students:</strong> ${r.statistics.totalStudents}</div>` : ''}
            </div>
          </div>
        ` : ''}
        ${r.pdfFile ? `<div style="margin-top: 1rem;"><a href="http://localhost:5000${r.pdfFile}" target="_blank" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;">Download Results</a></div>` : ''}
      </div>`
    )
    .join('');
};

const renderFaculty = (data) => {
  const container = qs('faculty');
  if (!container) return;
  
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="card"><p class="muted">No faculty information available at the moment.</p></div>';
    return;
  }

  const activeFaculty = data.filter(f => f.isActive !== false);
  
  container.innerHTML = activeFaculty
    .map(
      (f) => `
      <div class="card faculty-card">
        ${f.photo ? `<img src="http://localhost:5000${f.photo}" alt="${f.name}" onerror="this.style.display='none'">` : '<div style="width: 120px; height: 120px; border-radius: 50%; background: var(--bg-section); margin: 0 auto 1rem; display: flex; align-items: center; justify-content: center; font-size: 3rem;">👤</div>'}
        <h3>${f.name}</h3>
        <div class="designation">${f.designation || 'Teacher'}</div>
        <div class="department">${f.department || 'General'}</div>
        ${f.qualification ? `<div class="muted" style="margin-top: 0.5rem; font-size: 0.875rem;">${f.qualification}</div>` : ''}
        ${f.subjects && f.subjects.length > 0 ? `<div class="muted" style="margin-top: 0.5rem; font-size: 0.875rem;">Subjects: ${f.subjects.join(', ')}</div>` : ''}
      </div>`
    )
    .join('');
};

const renderEvents = (data) => {
  const container = qs('events');
  if (!container) return;
  
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="card"><p class="muted">No events scheduled at the moment.</p></div>';
    return;
  }

  // Limit to 3 on homepage, show all on events page
  const isHomepage = window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
  const limit = isHomepage ? 3 : data.length;
  const upcomingEvents = data.filter(e => e.isUpcoming !== false).slice(0, limit);
  
  container.innerHTML = upcomingEvents
    .map(
      (e) => `
      <div class="card event-card ${e.isUpcoming ? 'upcoming' : ''}" style="cursor: pointer;" onclick="window.location.href='./news-detail.html?type=event&id=${e._id}'">
        ${e.isUpcoming ? `<div class="event-date">${formatDate(e.eventDate)}</div>` : ''}
        <span class="pill" style="background: var(--secondary); color: #fff;">${(e.eventType || 'event').toUpperCase()}</span>
        <h3 style="margin-top: 0.75rem;">${e.title}</h3>
        ${e.description ? `<p style="margin: 0.75rem 0;">${e.description.substring(0, 120)}${e.description.length > 120 ? '...' : ''}</p>` : ''}
        ${e.venue ? `<div class="muted" style="margin-top: 0.5rem;">📍 ${e.venue}</div>` : ''}
        ${e.images && e.images.length > 0 ? `<div style="margin-top: 1rem;"><img src="http://localhost:5000${e.images[0]}" alt="${e.title}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'"></div>` : ''}
        <div style="margin-top: 1rem;">
          <a href="./news-detail.html?type=event&id=${e._id}" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;" onclick="event.stopPropagation();">Read More →</a>
        </div>
      </div>`
    )
    .join('');
};

const renderGallery = (data) => {
  const container = qs('gallery');
  if (!container) return;
  
  if (!data || data.length === 0) {
    container.innerHTML = '<div class="card"><p class="muted">No gallery images available at the moment.</p></div>';
    return;
  }

  container.innerHTML = data
    .map(
      (g) => `
      <div class="card">
        <h3>${g.title}</h3>
        <span class="pill">${(g.category || 'gallery').toUpperCase()}</span>
        ${g.eventDate ? `<div class="muted" style="margin-top: 0.5rem;">📅 ${formatDate(g.eventDate)}</div>` : ''}
        ${Array.isArray(g.images) && g.images.length > 0
          ? `<div class="gallery-grid" style="margin-top: 1rem;">
              ${g.images.slice(0, 4).map((img) => `
                <div class="gallery-item">
                  <img src="http://localhost:5000${img.url}" alt="${img.caption || g.title}" onerror="this.style.display='none'">
                  ${img.caption ? `<div class="caption">${img.caption}</div>` : ''}
                </div>
              `).join('')}
            </div>`
          : ''}
      </div>`
    )
    .join('');
};

const loadHomepageImages = () => {
  const heroImage = document.getElementById('heroImage');
  const homepageSections = document.getElementById('homepageSections');
  
  // HERO IMAGE (Main banner image at the top)
  if (heroImage) {
    heroImage.src = './images/hero.jpeg';
    heroImage.onerror = function() {
      // If image fails to load, show gradient background
      this.style.display = 'none';
      const hero = document.querySelector('.hero');
      if (hero) {
        hero.style.background = 'var(--gradient)';
      }
    };
  }
  
  // HOMEPAGE SECTIONS WITH IMAGES (Individual sections with headings)
  if (homepageSections) {
    const container = homepageSections.querySelector('div');
    if (container) {
      container.innerHTML = `
        <!-- Introduction Section -->
        <div class="homepage-content-section">
          <div class="section-image">
            <img src="./images/campus1.jpeg" alt="Introduction" />
          </div>
          <div class="section-content">
            <h2>Introduction</h2>
            <p>Welcome to Ratna Rajya S.S, a public secondary school dedicated to providing accessible, quality education for all students. As a government institution, we are committed to nurturing young minds and preparing them for successful futures through comprehensive academic programs and specialized technical training.</p>
            <p>Our school offers both general education and technical programs, including a Computer Engineering Diploma course, ensuring students receive practical skills alongside strong academic foundations. We create opportunities for every student to discover their potential and contribute meaningfully to society.</p>
          </div>
        </div>

        <!-- Our Vision Section -->
        <div class="homepage-content-section reverse">
          <div class="section-image">
            <img src="./images/campus2.jpeg" alt="Our Vision" />
          </div>
          <div class="section-content">
            <h2>Our Vision</h2>
            <p>To be a leading public educational institution that empowers students to excel academically, think critically, and lead responsibly. We envision a learning community where innovation meets tradition, preparing students for higher education and meaningful careers in various fields.</p>
            <p>Through our comprehensive curriculum, dedicated faculty, and well-equipped facilities including specialized computer laboratories, we strive to create an environment where every student can achieve their dreams, with particular strength in technical education through our Computer Engineering Diploma program.</p>
          </div>
        </div>

        <!-- Technical Education Section -->
        <div class="homepage-content-section">
          <div class="section-image">
            <img src="./images/learning.jpeg" alt="Technical Education" />
          </div>
          <div class="section-content">
            <h2>Computer Engineering Diploma</h2>
            <p>At Ratna Rajya S.S, we recognize the critical importance of technical education in today's rapidly evolving world. Our Computer Engineering Diploma program (Grades 9-12) is designed to equip students with practical skills and theoretical knowledge that prepare them for careers in technology and engineering.</p>
            <p>The program offers specialized training in computer systems, programming, networking, and engineering fundamentals, supported by modern computer laboratories and experienced instructors. Students graduate with a diploma that provides them with industry-relevant skills for immediate employment or further studies in technical fields.</p>
          </div>
        </div>
      `;
    }
  }
};

const loadPrincipalMessage = async () => {
  const principalContent = document.getElementById('principalContent');
  if (!principalContent) return;
  
  try {
    const faculty = await fetchJSON('/faculty');
    console.log('All faculty:', faculty); // Debug: see all faculty
    
    // Try multiple ways to find principal
    const principal = faculty.find(f => {
      if (!f.designation) return false;
      const designation = f.designation.toLowerCase();
      return designation.includes('principal') || 
             designation === 'principal' ||
             designation.includes('headmaster') ||
             designation.includes('head master');
    });
    
    console.log('Found principal:', principal); // Debug: see if principal found
    
    if (principal) {
      const photoUrl = principal.photo 
        ? (principal.photo.startsWith('http') ? principal.photo : `http://localhost:5000${principal.photo}`)
        : null;
      
      console.log('Principal photo URL:', photoUrl); // Debug: see photo URL
      
      principalContent.innerHTML = `
        <div style="text-align: center;">
          ${photoUrl 
            ? `<img src="${photoUrl}" alt="${principal.name}" 
                     style="width: 200px; height: 200px; object-fit: cover; border-radius: 50%; border: 4px solid var(--primary-light); box-shadow: var(--shadow-md); display: block; margin: 0 auto;" 
                     onerror="console.error('Failed to load principal photo:', '${photoUrl}'); this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div style="width: 200px; height: 200px; border-radius: 50%; background: var(--bg-section); margin: 0 auto; display: none; align-items: center; justify-content: center; font-size: 4rem; border: 4px solid var(--primary-light);">👤</div>`
            : `<div style="width: 200px; height: 200px; border-radius: 50%; background: var(--bg-section); margin: 0 auto; display: flex; align-items: center; justify-content: center; font-size: 4rem; border: 4px solid var(--primary-light);">👤</div>`
          }
          <h3 style="margin-top: 1rem; color: var(--primary);">${principal.name || 'Principal'}</h3>
          <p class="muted">${principal.designation || 'Principal'}</p>
          ${principal.qualification ? `<p class="muted" style="font-size: 0.875rem;">${principal.qualification}</p>` : ''}
        </div>
        <div style="padding: 1rem;">
          <p style="font-size: 1.1rem; line-height: 1.8; color: var(--text); font-style: italic; margin-bottom: 1rem;">
            "Welcome to our school! We are committed to providing excellence in education and nurturing the potential of every student. Our dedicated faculty and staff work tirelessly to create an environment where students can thrive academically, socially, and personally."
          </p>
          <p style="color: var(--text-light); line-height: 1.8;">
            At our school, we believe in holistic development that goes beyond academics. We strive to instill values of integrity, respect, and responsibility in our students while encouraging them to explore their passions and talents. Together, we build a community where every student can achieve their dreams.
          </p>
          ${principal.email ? `<p style="margin-top: 1rem;"><strong>Email:</strong> <a href="mailto:${principal.email}" style="color: var(--primary);">${principal.email}</a></p>` : ''}
        </div>
      `;
    } else {
      console.log('No principal found. Available designations:', faculty.map(f => f.designation)); // Debug
      principalContent.innerHTML = `
        <div style="text-align: center; grid-column: 1 / -1;">
          <p class="muted">Principal information will be displayed here once added to the faculty list.</p>
          <p class="muted" style="font-size: 0.875rem; margin-top: 0.5rem;">Make sure to add a faculty member with designation containing "Principal"</p>
        </div>
      `;
    }
  } catch (err) {
    console.error('Error loading principal:', err);
    principalContent.innerHTML = `
      <div style="text-align: center; grid-column: 1 / -1;">
        <p class="muted" style="color: var(--danger);">Failed to load principal's message.</p>
        <p class="muted" style="font-size: 0.875rem; margin-top: 0.5rem;">Error: ${err.message}</p>
      </div>
    `;
  }
};

const loadPage = async () => {
  setYear();
  if (document.getElementById('homepageSections')) {
    loadHomepageImages();
  }
  
  try {
    if (qs('notices')) {
      const notices = await fetchJSON('/notices');
      renderNotices(notices);
    }
    if (qs('events')) {
      const events = await fetchJSON('/events');
      renderEvents(events);
    }
    if (qs('results')) {
      const results = await fetchJSON('/results');
      renderResults(results);
    }
    if (qs('faculty')) {
      const faculty = await fetchJSON('/faculty');
      renderFaculty(faculty);
    }
    if (qs('gallery')) {
      const gallery = await fetchJSON('/gallery');
      renderGallery(gallery);
    }
    
    // Load principal's message on homepage
    if (document.getElementById('principalMessage')) {
      await loadPrincipalMessage();
    }
  } catch (err) {
    console.error('Error loading data:', err);
    const containers = ['notices', 'events', 'results', 'faculty', 'gallery'];
    containers.forEach(id => {
      const el = qs(id);
      if (el && el.innerHTML.includes('Loading')) {
        el.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load data. Please check your connection.</p></div>';
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', loadPage);
