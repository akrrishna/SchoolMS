const loadNewsDetail = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const type = urlParams.get('type');
  const id = urlParams.get('id');
  
  if (!type || !id) {
    document.getElementById('articleContent').innerHTML = 
      '<div class="card"><p class="muted" style="color: var(--danger);">Invalid article link. Please go back to <a href="./news.html">News</a>.</p></div>';
    return;
  }
  
  try {
    const endpoint = type === 'notice' ? '/notices' : '/events';
    const data = await fetchJSON(endpoint);
    const item = data.find(d => d._id === id);
    
    if (!item) {
      document.getElementById('articleContent').innerHTML = 
        '<div class="card"><p class="muted">Article not found. Please go back to <a href="./news.html">News</a>.</p></div>';
      return;
    }
    
    if (type === 'notice') {
      renderNoticeDetail(item);
    } else {
      renderEventDetail(item);
    }
  } catch (err) {
    console.error('Error loading article:', err);
    document.getElementById('articleContent').innerHTML = 
      '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load article. Please check your connection.</p></div>';
  }
};

const renderNoticeDetail = (notice) => {
  const titleEl = document.getElementById('detailTitle');
  const contentEl = document.getElementById('articleContent');
  
  if (titleEl) {
    titleEl.textContent = notice.title;
  }
  
  const date = formatDate(notice.date);
  
  contentEl.innerHTML = `
    <div class="article-header">
      <div style="display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;">
        <span class="pill ${notice.category || 'general'}">NOTICE</span>
        <span class="pill" style="background: var(--primary-light); color: #fff;">${(notice.category || 'general').toUpperCase()}</span>
      </div>
      <h1 style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--text);">${notice.title}</h1>
      <div class="article-meta">
        <span>📅 Published: ${date}</span>
      </div>
    </div>
    
    <div class="article-content">
      ${notice.content ? notice.content.split('\n').map(para => para.trim() ? `<p>${para}</p>` : '').join('') : '<p class="muted">No content available.</p>'}
    </div>
    
    ${notice.pdfFile ? `
      <div style="margin-top: 2rem; padding-top: 2rem; border-top: 2px solid var(--border);">
        <a href="http://localhost:5000${notice.pdfFile}" target="_blank" class="btn">
          📄 View PDF Document
        </a>
      </div>
    ` : ''}
  `;
  
  // Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = notice.title + ' - Ratna Rajya S.S';
  }
  
  document.title = notice.title + ' - Ratna Rajya S.S';
};

const renderEventDetail = (event) => {
  const titleEl = document.getElementById('detailTitle');
  const contentEl = document.getElementById('articleContent');
  
  if (titleEl) {
    titleEl.textContent = event.title;
  }
  
  const date = formatDate(event.eventDate);
  
  contentEl.innerHTML = `
    <div class="article-header">
      <div style="display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;">
        <span class="pill" style="background: var(--secondary); color: #fff;">EVENT</span>
        <span class="pill" style="background: var(--accent); color: #fff;">${(event.eventType || 'event').toUpperCase()}</span>
        ${event.isUpcoming ? '<span class="pill" style="background: #10b981; color: #fff;">UPCOMING</span>' : ''}
      </div>
      <h1 style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--text);">${event.title}</h1>
      <div class="article-meta">
        <span>📅 Event Date: ${date}</span>
        ${event.venue ? `<span>📍 Venue: ${event.venue}</span>` : ''}
      </div>
    </div>
    
    ${event.images && event.images.length > 0 ? `
      <div style="margin: 2rem 0;">
        <img src="http://localhost:5000${event.images[0]}" alt="${event.title}" class="article-image" onerror="this.style.display='none'">
      </div>
    ` : ''}
    
    <div class="article-content">
      ${event.description ? event.description.split('\n').map(para => para.trim() ? `<p>${para}</p>` : '').join('') : '<p class="muted">No description available.</p>'}
    </div>
    
    ${event.images && event.images.length > 1 ? `
      <div style="margin-top: 2rem; padding-top: 2rem; border-top: 2px solid var(--border);">
        <h3 style="margin-bottom: 1rem;">More Images</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
          ${event.images.slice(1).map(img => `
            <img src="http://localhost:5000${img}" alt="${event.title}" 
                 style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; cursor: pointer;"
                 onclick="window.open('http://localhost:5000${img}', '_blank')"
                 onerror="this.style.display='none'">
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;
  
  // Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = event.title + ' - Ratna Rajya S.S';
  }
  
  document.title = event.title + ' - Ratna Rajya S.S';
};

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('articleContent')) {
    loadNewsDetail();
  }
});
