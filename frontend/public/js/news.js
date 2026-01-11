const renderNewsList = async () => {
  const container = document.getElementById('newsContainer');
  if (!container) return;
  
  try {
    const [notices, events] = await Promise.all([
      fetchJSON('/notices'),
      fetchJSON('/events')
    ]);
    
    const allNews = [
      ...notices.filter(n => n.isActive !== false).map(n => ({ ...n, type: 'notice' })),
      ...events.filter(e => e.isActive !== false).map(e => ({ ...e, type: 'event' }))
    ].sort((a, b) => {
      const dateA = a.date || a.eventDate || '';
      const dateB = b.date || b.eventDate || '';
      return new Date(dateB) - new Date(dateA);
    });
    
    if (allNews.length === 0) {
      container.innerHTML = '<div class="card"><p class="muted">No news available at the moment.</p></div>';
      return;
    }
    
    setupFilters(allNews);
  } catch (err) {
    console.error('Error loading news:', err);
    container.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load news. Please check your connection.</p></div>';
  }
};

const renderNewsItems = (items) => {
  const container = document.getElementById('newsContainer');
  const filter = container.dataset.currentFilter || 'all';
  const filtered = filter === 'all' ? items : items.filter(item => item.type === filter);
  
  container.innerHTML = filtered.map(item => {
    if (item.type === 'notice') {
      return renderNoticeCard(item);
    } else {
      return renderEventCard(item);
    }
  }).join('');
};

const renderNoticeCard = (notice) => {
  const date = formatDate(notice.date);
  const excerpt = (notice.content || '').substring(0, 200);
  const hasMore = notice.content && notice.content.length > 200;
  
  return `
    <article class="card" style="cursor: pointer;" onclick="window.location.href='./news-detail.html?type=notice&id=${notice._id}'">
      <div style="display: flex; align-items: start; gap: 1rem; margin-bottom: 1rem;">
        <span class="pill ${notice.category || 'general'}">NOTICE</span>
        <span class="pill" style="background: var(--primary-light); color: #fff;">${(notice.category || 'general').toUpperCase()}</span>
      </div>
      <h3 style="margin-bottom: 0.75rem; color: var(--primary);">${notice.title}</h3>
      <p style="margin: 0.75rem 0; color: var(--text-light); line-height: 1.6;">
        ${excerpt}${hasMore ? '...' : ''}
      </p>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
        <div class="date">
          <span>📅</span>
          <span>${date}</span>
        </div>
        <a href="./news-detail.html?type=notice&id=${notice._id}" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;" onclick="event.stopPropagation();">Read More →</a>
      </div>
    </article>
  `;
};

const renderEventCard = (event) => {
  const date = formatDate(event.eventDate);
  const excerpt = (event.description || '').substring(0, 200);
  const hasMore = event.description && event.description.length > 200;
  
  return `
    <article class="card" style="cursor: pointer;" onclick="window.location.href='./news-detail.html?type=event&id=${event._id}'">
      <div style="display: flex; align-items: start; gap: 1rem; margin-bottom: 1rem;">
        <span class="pill" style="background: var(--secondary); color: #fff;">EVENT</span>
        <span class="pill" style="background: var(--accent); color: #fff;">${(event.eventType || 'event').toUpperCase()}</span>
        ${event.isUpcoming ? '<span class="pill" style="background: #10b981; color: #fff;">UPCOMING</span>' : ''}
      </div>
      ${event.images && event.images.length > 0 ? `
        <img src="http://localhost:5000${event.images[0]}" alt="${event.title}" 
             style="width: 100%; height: 250px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;" 
             onerror="this.style.display='none'">
      ` : ''}
      <h3 style="margin-bottom: 0.75rem; color: var(--primary);">${event.title}</h3>
      <p style="margin: 0.75rem 0; color: var(--text-light); line-height: 1.6;">
        ${excerpt}${hasMore ? '...' : ''}
      </p>
      ${event.venue ? `<div style="margin-top: 0.75rem; color: var(--text-light);">📍 ${event.venue}</div>` : ''}
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
        <div class="date">
          <span>📅</span>
          <span>${date}</span>
        </div>
        <a href="./news-detail.html?type=event&id=${event._id}" class="btn btn-outline" style="font-size: 0.875rem; padding: 0.5rem 1rem;" onclick="event.stopPropagation();">Read More →</a>
      </div>
    </article>
  `;
};

const setupFilters = (items) => {
  const container = document.getElementById('newsContainer');
  
  // Check for URL filter parameter
  const urlParams = new URLSearchParams(window.location.search);
  const urlFilter = urlParams.get('filter');
  const initialFilter = urlFilter || 'all';
  
  container.dataset.currentFilter = initialFilter;
  
  // Set active button based on URL or default to 'all'
  const buttons = document.querySelectorAll('.btn-filter');
  buttons.forEach(btn => {
    if (btn.dataset.filter === initialFilter) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
    
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      container.dataset.currentFilter = btn.dataset.filter;
      renderNewsItems(items);
      
      // Update URL without reload
      const newUrl = btn.dataset.filter === 'all' 
        ? window.location.pathname 
        : `${window.location.pathname}?filter=${btn.dataset.filter}`;
      window.history.pushState({}, '', newUrl);
    });
  });
  
  // Initial render with filter
  renderNewsItems(items);
};

// Add filter button styles
if (!document.querySelector('#filterStyles')) {
  const style = document.createElement('style');
  style.id = 'filterStyles';
  style.textContent = `
    .btn-filter {
      background: var(--bg-section);
      color: var(--text);
      border: 2px solid var(--border);
      padding: 0.5rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-weight: 500;
    }
    
    .btn-filter:hover {
      border-color: var(--primary);
      background: var(--primary-light);
      color: #fff;
    }
    
    .btn-filter.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    
    article.card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    
    article.card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }
  `;
  document.head.appendChild(style);
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('newsContainer')) {
    renderNewsList();
  }
});
