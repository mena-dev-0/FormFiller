const PROFILE_KEYS = [
  'firstName', 'lastName', 'email', 'phone', 'address', 'city', 'country',
  'university', 'faculty', 'gpa', 'graduationYear', 'linkedin', 'github',
  'portfolio', 'cv', 'gender', 'dateOfBirth', 'nationality', 'idNumber'
];

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initFillTab();
  initCopyTab();
  initProfileTab();
  refreshFillTab();
});

function initTabs() {
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      if (tab.dataset.tab === 'copy') buildCopyList();
      if (tab.dataset.tab === 'fill') refreshFillTab();
    });
  });
}

function getActiveTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      resolve(tabs[0]);
    });
  });
}

async function ensureContentScript(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
    await new Promise(r => setTimeout(r, 100));
  } catch {
    throw new Error('Cannot inject into this page (restricted URL).');
  }
}

function sendMessageToTab(tabId, msg) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, msg, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

async function messageTab(tabId, msg) {
  try {
    return await sendMessageToTab(tabId, msg);
  } catch (err) {
    if (err.message.includes('Receiving end does not exist') ||
        err.message.includes('Could not establish connection')) {
      await ensureContentScript(tabId);
      return await sendMessageToTab(tabId, msg);
    }
    throw err;
  }
}

function profileHasData(profile) {
  return Object.values(profile).some(v => v && v.trim());
}

function addCustomFieldRow(key, value) {
  const container = document.getElementById('custom-fields');
  const idx = container.children.length;
  const row = document.createElement('div');
  row.className = 'field-row';
  row.dataset.cfIndex = idx;
  row.innerHTML = `
    <input type="text" class="cf-key" placeholder="Field name (e.g. company)" value="${escHtml(key || '')}" />
    <input type="text" class="cf-value" placeholder="Value" value="${escHtml(value || '')}" />
    <button class="btn danger cf-remove" style="padding:4px 8px;font-size:13px;" title="Remove field">✕</button>
  `;
  row.querySelector('.cf-remove').addEventListener('click', () => row.remove());
  container.appendChild(row);
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderCustomFields(profile) {
  const container = document.getElementById('custom-fields');
  container.innerHTML = '';
  const customKeys = Object.keys(profile).filter(k => !PROFILE_KEYS.includes(k));
  customKeys.forEach(key => addCustomFieldRow(key, profile[key]));
}

async function refreshFillTab() {
  await Promise.all([
    updateFormFieldCount(),
    updateProfileBadge(),
    updateDetectedFields()
  ]);
}

async function updateFormFieldCount() {
  try {
    const tab = await getActiveTab();
    if (!tab || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('about:') || tab.url.startsWith('edge://') || tab.url.startsWith('chrome-extension://')) {
      document.getElementById('field-count').textContent = '—';
      return;
    }
    const result = await messageTab(tab.id, { action: 'getFormFieldCount' });
    const total = (result.inputs || 0) + (result.selects || 0) + (result.textareas || 0);
    document.getElementById('field-count').textContent = total;
  } catch {
    document.getElementById('field-count').textContent = '—';
  }
}

async function updateProfileBadge() {
  try {
    const profile = await loadProfile();
    const badge = document.getElementById('profile-status-badge');
    if (profileHasData(profile)) {
      const filled = Object.entries(profile).filter(([, v]) => v && v.trim()).length;
      badge.textContent = `${filled} fields`;
      badge.style.color = '#2e7d32';
      badge.style.fontSize = '14px';
    } else {
      badge.textContent = 'No data';
      badge.style.color = '#c62828';
      badge.style.fontSize = '14px';
    }
  } catch {
    document.getElementById('profile-status-badge').textContent = '—';
  }
}

async function updateDetectedFields() {
  const container = document.getElementById('detected-fields');
  try {
    const tab = await getActiveTab();
    const result = await messageTab(tab.id, { action: 'getFieldData' });
    if (!result.fields || result.fields.length === 0) {
      container.innerHTML = '';
      return;
    }
    const profile = await loadProfile();
    const hasData = profileHasData(profile);

    let html = '<div class="detected-list">';
    result.fields.forEach((f) => {
      let hasValue;
      if (f.isFilled) {
        hasValue = '✓';
      } else {
        const match = profile[f.type] || Object.keys(profile).find(k =>
          k.length >= 3 && (f.type.includes(k) || k.includes(f.type))
        );
        hasValue = match ? '↗' : '–';
      }
      html += `<div class="detected-item">
        <span class="det-type">${f.type}</span>
        <span class="det-label">${f.label.slice(0, 35)}</span>
        <span class="det-status">${hasValue}</span>
      </div>`;
    });
    html += '</div>';
    if (!hasData) {
      html += '<p class="hint warn">No profile data saved — enter your info in the Profile tab first.</p>';
    }
    container.innerHTML = html;
  } catch {
    container.innerHTML = '<p class="hint">Could not detect fields.</p>';
  }
}

function initFillTab() {
  document.getElementById('fill-btn').addEventListener('click', async () => {
    const resultEl = document.getElementById('fill-result');
    resultEl.className = 'result';
    resultEl.textContent = 'Filling form...';

    try {
      const profile = await loadProfile();
      if (!profileHasData(profile)) {
        resultEl.textContent = 'No profile data saved. Go to the Profile tab, enter your info, and click Save Profile.';
        resultEl.className = 'result error';
        return;
      }

      const tab = await getActiveTab();
      const result = await messageTab(tab.id, {
        action: 'fillForm',
        profile
      });

      let msg;
      if (result.total === 0) {
        msg = 'No form fields detected on this page.';
        resultEl.className = 'result error';
      } else if (result.filled === 0) {
        msg = `Found ${result.total} field(s) but none could be filled. Check that your profile has matching data.`;
        resultEl.className = 'result error';
      } else if (result.filled === result.total) {
        msg = `Filled all ${result.filled} field(s)!`;
        resultEl.className = 'result success';
      } else {
        msg = `Filled ${result.filled} of ${result.total} field(s).`;
        resultEl.className = 'result success';
      }
      resultEl.textContent = msg;
      updateDetectedFields();
    } catch (err) {
      resultEl.textContent = 'Error: ' + err.message;
      resultEl.className = 'result error';
    }
  });
}

async function buildCopyList() {
  const list = document.getElementById('copy-list');
  list.innerHTML = '';

  try {
    const profile = await loadProfile();
    const tab = await getActiveTab();
    const result = await messageTab(tab.id, { action: 'getFieldsForCopy' });

    if (!result.fields || result.fields.length === 0) {
      list.innerHTML = '<p class="hint">No form fields detected on this page.</p>';
      return;
    }

    result.fields.forEach((field) => {
      const matchedKey = profile[field.type] ? field.type : Object.keys(profile).find(k =>
        k.length >= 3 && (field.type.includes(k) || k.includes(field.type))
      );
      const value = matchedKey ? profile[matchedKey] : null;
      if (!value) return;

      const item = document.createElement('div');
      item.className = 'copy-item';

      const label = document.createElement('span');
      label.className = 'copy-label';
      label.textContent = field.label || field.type;
      item.appendChild(label);

      const valSpan = document.createElement('span');
      valSpan.className = 'copy-value';

      const MAX_LEN = 30;
      const displayVal = value.length > MAX_LEN ? value.slice(0, MAX_LEN) + '...' : value;
      valSpan.textContent = displayVal;
      item.appendChild(valSpan);

      item.addEventListener('click', () => {
        navigator.clipboard.writeText(value).then(() => {
          const original = item.innerHTML;
          item.innerHTML = '<span class="copy-label" style="color: #4caf50;">Copied!</span>';
          setTimeout(() => { item.innerHTML = original; }, 1500);
        }).catch(() => {
          const textarea = document.createElement('textarea');
          textarea.value = value;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        });
      });

      list.appendChild(item);
    });
  } catch {
    list.innerHTML = '<p class="hint">Could not communicate with the page. Try refreshing.</p>';
  }
}

function initCopyTab() {
}

function initProfileTab() {
  loadProfileIntoForm();

  document.getElementById('add-custom-btn').addEventListener('click', () => {
    addCustomFieldRow('', '');
  });

  document.getElementById('save-profile-btn').addEventListener('click', async () => {
    const profile = collectFormProfile();
    await saveProfile(profile);
    const status = document.getElementById('profile-status');
    status.textContent = 'Profile saved!';
    status.className = 'result success';
    refreshFillTab();
    setTimeout(() => { status.className = 'result'; }, 2000);
  });

  document.getElementById('export-profile-btn').addEventListener('click', () => {
    const profile = collectFormProfile();
    const json = JSON.stringify(profile, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formfiller-profile.json';
    a.click();
    URL.revokeObjectURL(url);
    const status = document.getElementById('profile-status');
    status.textContent = 'Profile exported!';
    status.className = 'result success';
    setTimeout(() => { status.className = 'result'; }, 2000);
  });

  document.getElementById('import-file-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const raw = JSON.parse(ev.target.result);
        if (typeof raw !== 'object' || raw === null) throw new Error();
        const profile = {};
        for (const key of Object.keys(raw)) {
          const val = raw[key];
          profile[key] = val != null ? String(val) : '';
        }
        PROFILE_KEYS.forEach((key) => {
          const el = document.getElementById(`pf-${key}`);
          if (el) el.value = profile[key] || '';
        });
        renderCustomFields(profile);
        await saveProfile(profile);
        refreshFillTab();
        const status = document.getElementById('profile-status');
        status.textContent = 'Profile imported and saved!';
        status.className = 'result success';
        setTimeout(() => { status.className = 'result'; }, 2000);
      } catch {
        const status = document.getElementById('profile-status');
        status.textContent = 'Invalid JSON file.';
        status.className = 'result error';
        setTimeout(() => { status.className = 'result'; }, 2000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('import-profile-btn').addEventListener('click', () => {
    document.getElementById('import-file-input').click();
  });

  document.getElementById('clear-profile-btn').addEventListener('click', () => {
    chrome.storage.local.remove('internfill_profile', () => {
      PROFILE_KEYS.forEach((key) => {
        const el = document.getElementById(`pf-${key}`);
        if (el) el.value = '';
      });
      document.getElementById('custom-fields').innerHTML = '';
      const status = document.getElementById('profile-status');
      status.textContent = 'Profile cleared!';
      status.className = 'result';
      refreshFillTab();
      setTimeout(() => { status.className = 'result'; }, 2000);
    });
  });
}

function collectFormProfile() {
  const profile = {};
  PROFILE_KEYS.forEach((key) => {
    const el = document.getElementById(`pf-${key}`);
    profile[key] = el ? el.value.trim() : '';
  });
  document.querySelectorAll('#custom-fields .field-row').forEach((row) => {
    const key = row.querySelector('.cf-key').value.trim();
    const value = row.querySelector('.cf-value').value.trim();
    if (key) profile[key] = value;
  });
  return profile;
}

function loadProfileIntoForm() {
  chrome.storage.local.get('internfill_profile', (data) => {
    const profile = data.internfill_profile || {};
    PROFILE_KEYS.forEach((key) => {
      const el = document.getElementById(`pf-${key}`);
      if (el) el.value = profile[key] || '';
    });
    renderCustomFields(profile);
  });
}

function saveProfile(profile) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ internfill_profile: profile }, resolve);
  });
}

function loadProfile() {
  return new Promise((resolve) => {
    chrome.storage.local.get('internfill_profile', (data) => {
      resolve(data.internfill_profile || {});
    });
  });
}
