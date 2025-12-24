const API = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentUser = localStorage.getItem('user');
let isAdmin = localStorage.getItem('isAdmin') === 'true';

function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  fetch(API + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
    .then(r => r.json())
    .then(d => {
      if (d.token) {
        token = d.token;
        currentUser = d.user.username;
        isAdmin = d.user.is_admin;
        localStorage.setItem('token', token);
        localStorage.setItem('user', currentUser);
        localStorage.setItem('isAdmin', isAdmin);
        showScreen('app');
        loadTableList();
      } else {
        alert('❌ Wrong credentials');
      }
    })
    .catch(e => console.error('Login error:', e));
}

function logout() {
  localStorage.clear();
  token = null;
  currentUser = null;
  isAdmin = false;
  showScreen('login');
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

function view(viewId) {
  document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
  document.getElementById(viewId).style.display = 'block';
  
  if (viewId === 'tables') {
    loadTableList();
  }
}

async function loadTableList() {
  console.log('Loading tables, token:', token ? token.slice(0, 20) + '...' : 'none');
  
  const r = await fetch(API + '/admin/tables', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const d = await r.json();
  
  console.log('Tables response:', d);
  
  const select = document.getElementById('table');
  select.innerHTML = '';
  if (d.tables) {
    d.tables.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      select.appendChild(opt);
    });
  } else if (d.error) {
    console.error('Error:', d.error);
  }
}

async function loadTable() {
  const tableName = document.getElementById('table').value;
  if (!tableName) return;

  const r = await fetch(API + '/admin/table/' + tableName, {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const d = await r.json();
  
  if (d.data) {
    showTable(d.data, 'tableData', tableName);
  } else {
    document.getElementById('tableData').innerHTML = '<p>No data</p>';
  }
}

function showTable(data, containerId, tableName) {
  const container = document.getElementById(containerId);
  if (!data || data.length === 0) {
    container.innerHTML = '<p>No data</p>';
    return;
  }

  const keys = Object.keys(data[0]);
  let html = '<table><thead><tr>';
  keys.forEach(k => html += '<th>' + k + '</th>');
  if (tableName) html += '<th>Delete</th>';
  html += '</tr></thead><tbody>';

  data.forEach((row, idx) => {
    html += '<tr>';
    keys.forEach(k => html += '<td>' + (row[k] || '') + '</td>');
    if (tableName) {
      html += '<td><button onclick="deleteRow(\'' + tableName + '\', ' + row.id + ')">❌</button></td>';
    }
    html += '</tr>';
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

async function deleteRow(tableName, id) {
  if (!confirm('Delete?')) return;
  const r = await fetch(API + '/admin/delete/' + tableName + '/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const d = await r.json();
  if (d.success) {
    loadTable();
  }
}

function addRow() {
  alert('Add form coming soon');
}

async function loadReport(type) {
  const r = await fetch(API + '/reports/' + type, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const d = await r.json();
  
  if (d.data && d.data.length > 0) {
    showTable(d.data, 'reportData');
  } else {
    document.getElementById('reportData').innerHTML = '<p>No data</p>';
  }
}

function performSearch() {
  const q = document.getElementById('q').value;
  const type = document.getElementById('searchType').value;

  if (!q) {
    alert('Enter search query');
    return;
  }

  fetch(API + '/search?q=' + encodeURIComponent(q) + '&type=' + type, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
    .then(r => r.json())
    .then(d => {
      if (d.results) {
        showTable(d.results, 'searchData');
      } else {
        document.getElementById('searchData').innerHTML = '<p>No results</p>';
      }
    })
    .catch(e => console.error('Search error:', e));
}

if (token && currentUser) {
  showScreen('app');
  loadTableList();
} else {
  showScreen('login');
}
