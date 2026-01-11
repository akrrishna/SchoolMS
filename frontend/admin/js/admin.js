const apiBase = 'http://localhost:5000/api';
const loginForm = document.getElementById('loginForm');
const msg = document.getElementById('msg');
const page = document.body?.dataset?.page || '';

const token = () => localStorage.getItem('token');

const requireToken = () => {
  if (!token()) window.location.href = './login.html';
};

const authHeaders = (extra = {}) =>
  token() ? { ...extra, Authorization: `Bearer ${token()}` } : extra;

const setMessage = (text, isError = false) => {
  if (!msg) return;
  msg.textContent = text;
  msg.className = isError ? 'error' : 'success';
};

// ---------- LOGIN ----------
const handleLogin = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(loginForm));
  setMessage('Signing in...');
  try {
    const res = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Login failed');
    }
    const json = await res.json();
    localStorage.setItem('token', json.token);
    setMessage('Login successful');
    window.location.href = './dashboard.html';
  } catch (error) {
    setMessage(error.message, true);
  }
};
if (loginForm) loginForm.addEventListener('submit', handleLogin);

// ---------- HELPERS ----------
const fetchJSON = async (path, opts = {}) => {
  const res = await fetch(`${apiBase}${path}`, {
    ...opts,
    headers: authHeaders({ 'Content-Type': 'application/json', ...(opts.headers || {}) }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed: ${res.status}`);
  }
  return res.json();
};

const fetchForm = async (path, formData, method = 'POST') => {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: authHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed: ${res.status}`);
  }
  return res.json();
};

// ---------- DASHBOARD ----------
const loadDashboard = async () => {
  requireToken();
  const cards = {
    noticesCount: document.getElementById('noticesCount'),
    resultsCount: document.getElementById('resultsCount'),
    facultyCount: document.getElementById('facultyCount'),
    eventsCount: document.getElementById('eventsCount'),
  };
  try {
    const [notices, results, faculty, events] = await Promise.all([
      fetchJSON('/notices'),
      fetchJSON('/results'),
      fetchJSON('/faculty'),
      fetchJSON('/events'),
    ]);
    if (cards.noticesCount) cards.noticesCount.textContent = notices.length;
    if (cards.resultsCount) cards.resultsCount.textContent = results.length;
    if (cards.facultyCount) cards.facultyCount.textContent = faculty.length;
    if (cards.eventsCount) cards.eventsCount.textContent = events.length;
  } catch (err) {
    console.error(err);
  }
};

// ---------- NOTICES ----------
const noticeForm = document.getElementById('noticeForm');
const noticesList = document.getElementById('noticesList');
let editingNoticeId = null;

const loadNotices = async () => {
  requireToken();
  if (!noticesList) return;
  try {
    const data = await fetchJSON('/notices');
    if (!data || data.length === 0) {
      noticesList.innerHTML = '<div class="card"><p class="muted">No notices found. Create your first notice above.</p></div>';
      return;
    }
    noticesList.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Date</th>
            <th>Content Preview</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.map((n) => `
            <tr>
              <td><strong>${n.title}</strong></td>
              <td><span class="pill ${n.category || 'general'}">${(n.category || 'general').toUpperCase()}</span></td>
              <td>${n.date || 'N/A'}</td>
              <td class="muted" style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${(n.content || '').substring(0, 80)}${n.content && n.content.length > 80 ? '...' : ''}
              </td>
              <td>
                <div class="actions">
                  <button class="btn btn-outline" data-edit="${n._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Edit</button>
                  <button class="btn btn-danger" data-del="${n._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    noticesList.querySelectorAll('button[data-del]').forEach((btn) =>
      btn.addEventListener('click', () => deleteNotice(btn.dataset.del, btn))
    );
    noticesList.querySelectorAll('button[data-edit]').forEach((btn) =>
      btn.addEventListener('click', () => editNotice(btn.dataset.edit))
    );
  } catch (err) {
    console.error(err);
    noticesList.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load notices. Please refresh the page.</p></div>';
  }
};

const editNotice = async (id) => {
  try {
    const notice = await fetchJSON(`/notices/${id}`);
    editingNoticeId = id;
    
    // Populate form
    noticeForm.querySelector('input[name="title"]').value = notice.title || '';
    noticeForm.querySelector('textarea[name="content"]').value = notice.content || '';
    noticeForm.querySelector('select[name="category"]').value = notice.category || 'general';
    noticeForm.querySelector('input[name="date"]').value = notice.date || '';
    
    // Show current PDF if exists
    const pdfInput = noticeForm.querySelector('input[name="pdf"]');
    const pdfLabel = pdfInput.closest('label');
    if (notice.pdfFile) {
      let pdfInfo = pdfLabel.querySelector('.current-pdf');
      if (!pdfInfo) {
        pdfInfo = document.createElement('div');
        pdfInfo.className = 'current-pdf';
        pdfInfo.style.marginTop = '0.5rem';
        pdfInfo.style.padding = '0.5rem';
        pdfInfo.style.background = 'var(--bg-section)';
        pdfInfo.style.borderRadius = '6px';
        pdfInfo.style.fontSize = '0.875rem';
        pdfLabel.appendChild(pdfInfo);
      }
      pdfInfo.innerHTML = `
        <strong>Current PDF:</strong> 
        <a href="http://localhost:5000${notice.pdfFile}" target="_blank" style="color: var(--primary);">View PDF</a>
        <span class="muted" style="margin-left: 0.5rem;">(Upload a new file to replace)</span>
      `;
    } else {
      const pdfInfo = pdfLabel.querySelector('.current-pdf');
      if (pdfInfo) pdfInfo.remove();
    }
    
    // Change form title and button
    const pageHeader = document.querySelector('.page-header h2');
    if (pageHeader) pageHeader.textContent = 'Edit Notice';
    const pageDesc = document.querySelector('.page-header p');
    if (pageDesc) pageDesc.textContent = 'Update the notice details below';
    const submitBtn = noticeForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Update Notice';
    
    // Add cancel button if not exists
    let cancelBtn = noticeForm.querySelector('button[data-cancel]');
    if (!cancelBtn) {
      cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.setAttribute('data-cancel', 'true');
      cancelBtn.addEventListener('click', cancelEdit);
      submitBtn.parentElement.appendChild(cancelBtn);
    }
    
    // Scroll to form
    noticeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Failed to load notice: ' + (err.message || 'Unknown error'));
  }
};

const cancelEdit = () => {
  editingNoticeId = null;
  noticeForm.reset();
  
  // Remove current PDF info
  const pdfLabel = noticeForm.querySelector('input[name="pdf"]').closest('label');
  const pdfInfo = pdfLabel.querySelector('.current-pdf');
  if (pdfInfo) pdfInfo.remove();
  
  // Reset form title and button
  const pageHeader = document.querySelector('.page-header h2');
  if (pageHeader) pageHeader.textContent = 'Create New Notice';
  const pageDesc = document.querySelector('.page-header p');
  if (pageDesc) pageDesc.textContent = 'Fill in the details below to post a new notice';
  const submitBtn = noticeForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'Create Notice';
  const cancelBtn = noticeForm.querySelector('button[data-cancel]');
  if (cancelBtn) cancelBtn.remove();
};

const deleteNotice = async (id, btnElement) => {
  if (!confirm('Are you sure you want to delete this notice? This action cannot be undone.')) {
    return;
  }
  
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.textContent = 'Deleting...';
  }
  
  try {
    await fetchJSON(`/notices/${id}`, { method: 'DELETE' });
    await loadNotices();
  } catch (err) {
    alert('Failed to delete notice: ' + (err.message || 'Unknown error'));
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.textContent = 'Delete';
    }
  }
};

const submitNotice = async (e) => {
  e.preventDefault();
  const submitBtn = noticeForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = editingNoticeId ? 'Updating...' : 'Creating...';
  
  try {
    const fd = new FormData(noticeForm);
    if (editingNoticeId) {
      // Update existing notice
      await fetchForm(`/notices/${editingNoticeId}`, fd, 'PUT');
      alert('Notice updated successfully!');
    } else {
      // Create new notice
      await fetchForm('/notices', fd, 'POST');
      alert('Notice created successfully!');
    }
    cancelEdit();
    await loadNotices();
  } catch (err) {
    alert('Failed to ' + (editingNoticeId ? 'update' : 'create') + ' notice: ' + (err.message || 'Unknown error'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
};
if (noticeForm) {
  requireToken();
  noticeForm.addEventListener('submit', submitNotice);
  loadNotices();
}

// ---------- RESULTS ----------
const resultForm = document.getElementById('resultForm');
const resultsList = document.getElementById('resultsList');

const loadResults = async () => {
  requireToken();
  const data = await fetchJSON('/results');
  if (!resultsList) return;
  resultsList.innerHTML = data
    .map(
      (r) => `
      <div class="card row">
        <div><strong>${r.title}</strong> ${r.examType || ''} ${r.year || ''} — ${r.program || ''}</div>
        <div class="actions">
          <button data-del="${r._id}">Delete</button>
        </div>
      </div>`
    )
    .join('');
  resultsList.querySelectorAll('button[data-del]').forEach((btn) =>
    btn.addEventListener('click', () => deleteResult(btn.dataset.del))
  );
};

const deleteResult = async (id) => {
  await fetchJSON(`/results/${id}`, { method: 'DELETE' });
  await loadResults();
};

const submitResult = async (e) => {
  e.preventDefault();
  const fd = new FormData(resultForm);
  await fetchForm('/results', fd, 'POST');
  resultForm.reset();
  await loadResults();
};
if (resultForm) {
  requireToken();
  resultForm.addEventListener('submit', submitResult);
  loadResults();
}

// ---------- FACULTY ----------
const facultyForm = document.getElementById('facultyForm');
const facultyList = document.getElementById('facultyList');
let editingFacultyId = null;

const loadFaculty = async () => {
  requireToken();
  if (!facultyList) return;
  try {
    // Load all faculty (including inactive for admin view)
    const data = await fetchJSON('/faculty');
    if (!data || data.length === 0) {
      facultyList.innerHTML = '<div class="card"><p class="muted">No faculty members found. Add your first faculty member above.</p></div>';
      return;
    }
    facultyList.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Photo</th>
            <th>Name</th>
            <th>Designation</th>
            <th>Department</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.map((f) => `
            <tr>
              <td>
                ${f.photo ? `<img src="http://localhost:5000${f.photo}" alt="${f.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 50%; border: 2px solid var(--border);" onerror="this.style.display='none'">` : '<div style="width: 50px; height: 50px; border-radius: 50%; background: var(--bg-section); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">👤</div>'}
              </td>
              <td><strong>${f.name}</strong></td>
              <td>${f.designation || 'N/A'}</td>
              <td>${f.department || 'N/A'}</td>
              <td>${f.email || 'N/A'}</td>
              <td>${f.phone || 'N/A'}</td>
              <td>
                <div class="actions">
                  <button class="btn btn-outline" data-edit="${f._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Edit</button>
                  <button class="btn btn-danger" data-del="${f._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    facultyList.querySelectorAll('button[data-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this faculty member? This action cannot be undone.')) {
          deleteFaculty(btn.dataset.del, btn);
        }
      })
    );
    facultyList.querySelectorAll('button[data-edit]').forEach((btn) =>
      btn.addEventListener('click', () => editFaculty(btn.dataset.edit))
    );
  } catch (err) {
    console.error(err);
    facultyList.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load faculty. Please refresh the page.</p></div>';
  }
};

const editFaculty = async (id) => {
  try {
    const faculty = await fetchJSON(`/faculty/${id}`);
    editingFacultyId = id;
    
    // Populate form
    facultyForm.querySelector('input[name="name"]').value = faculty.name || '';
    facultyForm.querySelector('input[name="designation"]').value = faculty.designation || '';
    facultyForm.querySelector('input[name="department"]').value = faculty.department || '';
    facultyForm.querySelector('input[name="qualification"]').value = faculty.qualification || '';
    facultyForm.querySelector('input[name="experience"]').value = faculty.experience || '';
    facultyForm.querySelector('input[name="email"]').value = faculty.email || '';
    facultyForm.querySelector('input[name="phone"]').value = faculty.phone || '';
    facultyForm.querySelector('input[name="joinDate"]').value = faculty.joinDate || '';
    facultyForm.querySelector('input[name="subjects"]').value = Array.isArray(faculty.subjects) ? faculty.subjects.join(', ') : '';
    
    // Show current photo if exists
    const photoInput = facultyForm.querySelector('input[name="photo"]');
    const photoLabel = photoInput.closest('label');
    if (faculty.photo) {
      let photoInfo = photoLabel.querySelector('.current-photo');
      if (!photoInfo) {
        photoInfo = document.createElement('div');
        photoInfo.className = 'current-photo';
        photoInfo.style.marginTop = '0.5rem';
        photoInfo.style.padding = '0.5rem';
        photoInfo.style.background = 'var(--bg-section)';
        photoInfo.style.borderRadius = '6px';
        photoInfo.style.fontSize = '0.875rem';
        photoLabel.appendChild(photoInfo);
      }
      photoInfo.innerHTML = `
        <strong>Current Photo:</strong><br/>
        <img src="http://localhost:5000${faculty.photo}" alt="${faculty.name}" 
             style="width: 100px; height: 100px; object-fit: cover; border-radius: 50%; border: 2px solid var(--border); margin-top: 0.5rem;" 
             onerror="this.style.display='none'">
        <div class="muted" style="margin-top: 0.5rem;">(Upload a new file to replace)</div>
      `;
    } else {
      const photoInfo = photoLabel.querySelector('.current-photo');
      if (photoInfo) photoInfo.remove();
    }
    
    // Change form title and button
    const pageHeader = document.querySelector('.page-header h2');
    if (pageHeader) pageHeader.textContent = 'Edit Faculty Member';
    const pageDesc = document.querySelector('.page-header p');
    if (pageDesc) pageDesc.textContent = 'Update the faculty member details below';
    const submitBtn = facultyForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Update Faculty Member';
    
    // Add cancel button if not exists
    let cancelBtn = facultyForm.querySelector('button[data-cancel]');
    if (!cancelBtn) {
      cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.setAttribute('data-cancel', 'true');
      cancelBtn.addEventListener('click', cancelEditFaculty);
      submitBtn.parentElement.appendChild(cancelBtn);
    }
    
    // Scroll to form
    facultyForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Failed to load faculty member: ' + (err.message || 'Unknown error'));
  }
};

const cancelEditFaculty = () => {
  editingFacultyId = null;
  facultyForm.reset();
  
  // Remove current photo info
  const photoLabel = facultyForm.querySelector('input[name="photo"]').closest('label');
  const photoInfo = photoLabel.querySelector('.current-photo');
  if (photoInfo) photoInfo.remove();
  
  // Reset form title and button
  const pageHeader = document.querySelector('.page-header h2');
  if (pageHeader) pageHeader.textContent = 'Add New Faculty Member';
  const pageDesc = document.querySelector('.page-header p');
  if (pageDesc) pageDesc.textContent = 'Fill in the details below to add a new faculty member';
  const submitBtn = facultyForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'Add Faculty Member';
  const cancelBtn = facultyForm.querySelector('button[data-cancel]');
  if (cancelBtn) cancelBtn.remove();
};

const deleteFaculty = async (id, btnElement) => {
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.textContent = 'Deleting...';
  }
  
  try {
    await fetchJSON(`/faculty/${id}`, { method: 'DELETE' });
    await loadFaculty();
  } catch (err) {
    alert('Failed to delete faculty member: ' + (err.message || 'Unknown error'));
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.textContent = 'Delete';
    }
  }
};

const submitFaculty = async (e) => {
  e.preventDefault();
  const submitBtn = facultyForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = editingFacultyId ? 'Updating...' : 'Adding...';
  
  try {
    const fd = new FormData(facultyForm);
    
    // Handle subjects - convert comma-separated string to array
    const subjectsInput = fd.get('subjects');
    if (subjectsInput) {
      fd.delete('subjects');
      const subjectsArray = subjectsInput.split(',').map(s => s.trim()).filter(s => s);
      subjectsArray.forEach(subject => {
        fd.append('subjects', subject);
      });
    }
    
    if (editingFacultyId) {
      await fetchForm(`/faculty/${editingFacultyId}`, fd, 'PUT');
      alert('Faculty member updated successfully!');
    } else {
      await fetchForm('/faculty', fd, 'POST');
      alert('Faculty member added successfully!');
    }
    cancelEditFaculty();
    await loadFaculty();
  } catch (err) {
    alert('Failed to ' + (editingFacultyId ? 'update' : 'add') + ' faculty member: ' + (err.message || 'Unknown error'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
};
if (facultyForm) {
  requireToken();
  facultyForm.addEventListener('submit', submitFaculty);
  loadFaculty();
}

// ---------- EVENTS ----------
const eventForm = document.getElementById('eventForm');
const eventsList = document.getElementById('eventsList');
let editingEventId = null;

const loadEvents = async () => {
  requireToken();
  if (!eventsList) return;
  try {
    const data = await fetchJSON('/events');
    if (!data || data.length === 0) {
      eventsList.innerHTML = '<div class="card"><p class="muted">No events found. Create your first event above.</p></div>';
      return;
    }
    eventsList.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Date</th>
            <th>Venue</th>
            <th>Description Preview</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.map((e) => `
            <tr>
              <td><strong>${e.title}</strong></td>
              <td><span class="pill" style="background: var(--secondary); color: #fff;">${(e.eventType || 'other').toUpperCase()}</span></td>
              <td>${e.eventDate || 'N/A'}</td>
              <td>${e.venue || 'N/A'}</td>
              <td class="muted" style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${(e.description || '').substring(0, 80)}${e.description && e.description.length > 80 ? '...' : ''}
              </td>
              <td>
                <div class="actions">
                  <button class="btn btn-outline" data-edit="${e._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Edit</button>
                  <button class="btn btn-danger" data-del="${e._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    eventsList.querySelectorAll('button[data-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
          deleteEvent(btn.dataset.del, btn);
        }
      })
    );
    eventsList.querySelectorAll('button[data-edit]').forEach((btn) =>
      btn.addEventListener('click', () => editEvent(btn.dataset.edit))
    );
  } catch (err) {
    console.error(err);
    eventsList.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load events. Please refresh the page.</p></div>';
  }
};

const editEvent = async (id) => {
  try {
    const event = await fetchJSON(`/events/${id}`);
    editingEventId = id;
    
    // Populate form
    eventForm.querySelector('input[name="title"]').value = event.title || '';
    eventForm.querySelector('textarea[name="description"]').value = event.description || '';
    eventForm.querySelector('select[name="eventType"]').value = event.eventType || 'other';
    eventForm.querySelector('input[name="eventDate"]').value = event.eventDate || '';
    eventForm.querySelector('input[name="venue"]').value = event.venue || '';
    
    // Show current images if exist
    const imagesInput = eventForm.querySelector('input[name="images"]');
    const imagesLabel = imagesInput.closest('label');
    if (event.images && event.images.length > 0) {
      let imagesInfo = imagesLabel.querySelector('.current-images');
      if (!imagesInfo) {
        imagesInfo = document.createElement('div');
        imagesInfo.className = 'current-images';
        imagesInfo.style.marginTop = '0.5rem';
        imagesInfo.style.padding = '0.5rem';
        imagesInfo.style.background = 'var(--bg-section)';
        imagesInfo.style.borderRadius = '6px';
        imagesInfo.style.fontSize = '0.875rem';
        imagesLabel.appendChild(imagesInfo);
      }
      imagesInfo.innerHTML = `
        <strong>Current Images (${event.images.length}):</strong><br/>
        ${event.images.map((img, idx) => 
          `<a href="http://localhost:5000${img}" target="_blank" style="color: var(--primary); margin-right: 1rem;">Image ${idx + 1}</a>`
        ).join('')}
        <div class="muted" style="margin-top: 0.5rem;">(Upload new images to replace)</div>
      `;
    } else {
      const imagesInfo = imagesLabel.querySelector('.current-images');
      if (imagesInfo) imagesInfo.remove();
    }
    
    // Change form title and button
    const pageHeader = document.querySelector('.page-header h2');
    if (pageHeader) pageHeader.textContent = 'Edit Event';
    const pageDesc = document.querySelector('.page-header p');
    if (pageDesc) pageDesc.textContent = 'Update the event details below';
    const submitBtn = eventForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Update Event';
    
    // Add cancel button if not exists
    let cancelBtn = eventForm.querySelector('button[data-cancel]');
    if (!cancelBtn) {
      cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.setAttribute('data-cancel', 'true');
      cancelBtn.addEventListener('click', cancelEditEvent);
      submitBtn.parentElement.appendChild(cancelBtn);
    }
    
    // Scroll to form
    eventForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Failed to load event: ' + (err.message || 'Unknown error'));
  }
};

const cancelEditEvent = () => {
  editingEventId = null;
  eventForm.reset();
  
  // Remove current images info
  const imagesLabel = eventForm.querySelector('input[name="images"]').closest('label');
  const imagesInfo = imagesLabel.querySelector('.current-images');
  if (imagesInfo) imagesInfo.remove();
  
  // Reset form title and button
  const pageHeader = document.querySelector('.page-header h2');
  if (pageHeader) pageHeader.textContent = 'Create New Event';
  const pageDesc = document.querySelector('.page-header p');
  if (pageDesc) pageDesc.textContent = 'Fill in the details below to create a new event';
  const submitBtn = eventForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'Create Event';
  const cancelBtn = eventForm.querySelector('button[data-cancel]');
  if (cancelBtn) cancelBtn.remove();
};

const deleteEvent = async (id, btnElement) => {
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.textContent = 'Deleting...';
  }
  
  try {
    await fetchJSON(`/events/${id}`, { method: 'DELETE' });
    await loadEvents();
  } catch (err) {
    alert('Failed to delete event: ' + (err.message || 'Unknown error'));
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.textContent = 'Delete';
    }
  }
};

const submitEvent = async (e) => {
  e.preventDefault();
  const submitBtn = eventForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = editingEventId ? 'Updating...' : 'Creating...';
  
  try {
    const fd = new FormData(eventForm);
    if (editingEventId) {
      await fetchForm(`/events/${editingEventId}`, fd, 'PUT');
      alert('Event updated successfully!');
    } else {
      await fetchForm('/events', fd, 'POST');
      alert('Event created successfully!');
    }
    cancelEditEvent();
    await loadEvents();
  } catch (err) {
    alert('Failed to ' + (editingEventId ? 'update' : 'create') + ' event: ' + (err.message || 'Unknown error'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
};
if (eventForm) {
  requireToken();
  eventForm.addEventListener('submit', submitEvent);
  loadEvents();
}

// ---------- GALLERY ----------
const galleryForm = document.getElementById('galleryForm');
const galleryList = document.getElementById('galleryList');
let editingGalleryId = null;

const loadGallery = async () => {
  requireToken();
  if (!galleryList) return;
  try {
    const data = await fetchJSON('/gallery');
    if (!data || data.length === 0) {
      galleryList.innerHTML = '<div class="card"><p class="muted">No gallery entries found. Create your first entry above.</p></div>';
      return;
    }
    galleryList.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Event Date</th>
            <th>Images</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.map((g) => `
            <tr>
              <td><strong>${g.title}</strong></td>
              <td><span class="pill">${(g.category || 'gallery').toUpperCase()}</span></td>
              <td>${g.eventDate || 'N/A'}</td>
              <td>${g.images && g.images.length > 0 ? `${g.images.length} image(s)` : 'No images'}</td>
              <td>
                <div class="actions">
                  <button class="btn btn-outline" data-edit="${g._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Edit</button>
                  <button class="btn btn-danger" data-del="${g._id}" style="padding: 0.4rem 0.8rem; font-size: 0.875rem;">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    galleryList.querySelectorAll('button[data-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this gallery entry? This action cannot be undone.')) {
          deleteGallery(btn.dataset.del, btn);
        }
      })
    );
    galleryList.querySelectorAll('button[data-edit]').forEach((btn) =>
      btn.addEventListener('click', () => editGallery(btn.dataset.edit))
    );
  } catch (err) {
    console.error(err);
    galleryList.innerHTML = '<div class="card"><p class="muted" style="color: var(--danger);">Failed to load gallery. Please refresh the page.</p></div>';
  }
};

const editGallery = async (id) => {
  try {
    const gallery = await fetchJSON(`/gallery/${id}`);
    editingGalleryId = id;
    
    // Populate form
    galleryForm.querySelector('input[name="title"]').value = gallery.title || '';
    galleryForm.querySelector('select[name="category"]').value = gallery.category || 'events';
    galleryForm.querySelector('input[name="eventDate"]').value = gallery.eventDate || '';
    
    // Show current images if exist
    const imagesInput = galleryForm.querySelector('input[name="images"]');
    const imagesLabel = imagesInput.closest('label');
    if (gallery.images && gallery.images.length > 0) {
      let imagesInfo = imagesLabel.querySelector('.current-images');
      if (!imagesInfo) {
        imagesInfo = document.createElement('div');
        imagesInfo.className = 'current-images';
        imagesInfo.style.marginTop = '0.5rem';
        imagesInfo.style.padding = '0.5rem';
        imagesInfo.style.background = 'var(--bg-section)';
        imagesInfo.style.borderRadius = '6px';
        imagesInfo.style.fontSize = '0.875rem';
        imagesLabel.appendChild(imagesInfo);
      }
      imagesInfo.innerHTML = `
        <strong>Current Images (${gallery.images.length}):</strong><br/>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 0.5rem; margin-top: 0.5rem;">
          ${gallery.images.map((img, idx) => `
            <div style="text-align: center;">
              <a href="http://localhost:5000${img.url || img}" target="_blank">
                <img src="http://localhost:5000${img.url || img}" alt="${img.caption || `Image ${idx + 1}`}" 
                     style="width: 100%; height: 80px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border);" 
                     onerror="this.style.display='none'">
              </a>
              ${img.caption ? `<div class="muted" style="font-size: 0.75rem; margin-top: 0.25rem;">${img.caption}</div>` : ''}
            </div>
          `).join('')}
        </div>
        <div class="muted" style="margin-top: 0.5rem;">(Upload new images to replace)</div>
      `;
    } else {
      const imagesInfo = imagesLabel.querySelector('.current-images');
      if (imagesInfo) imagesInfo.remove();
    }
    
    // Change form title and button
    const pageHeader = document.querySelector('.page-header h2');
    if (pageHeader) pageHeader.textContent = 'Edit Gallery Entry';
    const pageDesc = document.querySelector('.page-header p');
    if (pageDesc) pageDesc.textContent = 'Update the gallery entry details below';
    const submitBtn = galleryForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = 'Update Gallery Entry';
    
    // Add cancel button if not exists
    let cancelBtn = galleryForm.querySelector('button[data-cancel]');
    if (!cancelBtn) {
      cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.setAttribute('data-cancel', 'true');
      cancelBtn.addEventListener('click', cancelEditGallery);
      submitBtn.parentElement.appendChild(cancelBtn);
    }
    
    // Scroll to form
    galleryForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Failed to load gallery entry: ' + (err.message || 'Unknown error'));
  }
};

const cancelEditGallery = () => {
  editingGalleryId = null;
  galleryForm.reset();
  
  // Remove current images info
  const imagesLabel = galleryForm.querySelector('input[name="images"]').closest('label');
  const imagesInfo = imagesLabel.querySelector('.current-images');
  if (imagesInfo) imagesInfo.remove();
  
  // Reset form title and button
  const pageHeader = document.querySelector('.page-header h2');
  if (pageHeader) pageHeader.textContent = 'Create New Gallery Entry';
  const pageDesc = document.querySelector('.page-header p');
  if (pageDesc) pageDesc.textContent = 'Fill in the details below to create a new gallery entry';
  const submitBtn = galleryForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = 'Create Gallery Entry';
  const cancelBtn = galleryForm.querySelector('button[data-cancel]');
  if (cancelBtn) cancelBtn.remove();
};

const deleteGallery = async (id, btnElement) => {
  if (btnElement) {
    btnElement.disabled = true;
    btnElement.textContent = 'Deleting...';
  }
  
  try {
    await fetchJSON(`/gallery/${id}`, { method: 'DELETE' });
    await loadGallery();
  } catch (err) {
    alert('Failed to delete gallery entry: ' + (err.message || 'Unknown error'));
    if (btnElement) {
      btnElement.disabled = false;
      btnElement.textContent = 'Delete';
    }
  }
};

const submitGallery = async (e) => {
  e.preventDefault();
  const submitBtn = galleryForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = editingGalleryId ? 'Updating...' : 'Creating...';
  
  try {
    const fd = new FormData(galleryForm);
    if (editingGalleryId) {
      await fetchForm(`/gallery/${editingGalleryId}`, fd, 'PUT');
      alert('Gallery entry updated successfully!');
    } else {
      await fetchForm('/gallery', fd, 'POST');
      alert('Gallery entry created successfully!');
    }
    cancelEditGallery();
    await loadGallery();
  } catch (err) {
    alert('Failed to ' + (editingGalleryId ? 'update' : 'create') + ' gallery entry: ' + (err.message || 'Unknown error'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
};
if (galleryForm) {
  requireToken();
  galleryForm.addEventListener('submit', submitGallery);
  loadGallery();
}

// ---------- LOGOUT ----------
const logout = () => {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('token');
    window.location.href = './login.html';
  }
};

// Expose logout to global scope for onclick handlers
const admin = { logout };

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  if (page === 'dashboard') loadDashboard();
});

