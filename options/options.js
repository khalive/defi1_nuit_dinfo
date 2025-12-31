function getDomain(url) {
  try { return new URL(url).hostname; } catch (e) { return url; }
}

let isSelectMode = false;

document.addEventListener('DOMContentLoaded', () => {
  renderSiteList();

  const addBtn = document.getElementById('addSiteBtn');
  if(addBtn) {
    addBtn.addEventListener('click', () => {
      const input = document.getElementById('newSiteInput');
      const rawUrl = input.value.trim();
      if (!rawUrl) return alert("Veuillez entrer une URL valide.");
      const domain = getDomain(rawUrl.startsWith('http') ? rawUrl : 'https://' + rawUrl);
      chrome.storage.local.get([domain], (res) => {
        if (!res[domain]) {
          chrome.storage.local.set({ [domain]: { enabled: true, selectors: [] } }, () => {
            renderSiteList(); input.value = '';
          });
        } else { alert("Ce site est déjà configuré."); }
      });
    });
  }

  const btnSelect = document.getElementById('btnSelectMode');
  const btnBulkDelete = document.getElementById('btnBulkDelete');
  if(btnSelect) {
    btnSelect.addEventListener('click', () => {
      isSelectMode = !isSelectMode;
      if (isSelectMode) {
        btnSelect.innerHTML = '<span class="material-symbols-rounded">check_box</span> Annuler';
        btnSelect.style.backgroundColor = '#e3f2fd'; btnSelect.style.color = '#2196f3';
        btnBulkDelete.style.display = 'flex';
      } else {
        btnSelect.innerHTML = '<span class="material-symbols-rounded">check_box_outline_blank</span> Sélectionner';
        btnSelect.style.backgroundColor = ''; btnSelect.style.color = '';
        btnBulkDelete.style.display = 'none';
      }
      renderSiteList();
    });
  }

  if(btnBulkDelete) {
    btnBulkDelete.addEventListener('click', () => {
      const checkboxes = document.querySelectorAll('.site-checkbox:checked');
      if (checkboxes.length === 0) return alert("Aucun site sélectionné.");
      if (confirm(`Supprimer ${checkboxes.length} sites ?`)) {
        const keysToRemove = Array.from(checkboxes).map(cb => cb.dataset.domain);
        chrome.storage.local.remove(keysToRemove, () => {
          isSelectMode = false; btnSelect.click(); renderSiteList();
        });
      }
    });
  }

  const btnImport = document.getElementById('btnImport');
  const fileInput = document.getElementById('importFile');
  if(btnImport && fileInput) {
    btnImport.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target.result);
          chrome.storage.local.set(json, () => { alert("Importation réussie !"); renderSiteList(); });
        } catch (err) { alert("Fichier JSON invalide."); }
      };
      reader.readAsText(file);
    });
  }
});

function renderSiteList() {
  const list = document.getElementById('siteList');
  if(!list) return;
  list.innerHTML = '';
  chrome.storage.local.get(null, (items) => {
    const domains = Object.keys(items);
    if (domains.length === 0) {
      list.innerHTML = '<p style="text-align:center; padding:20px; color:#999;">Aucun site configuré.</p>';
      return;
    }
    domains.forEach(domain => {
      const data = items[domain];
      const li = document.createElement('li');
      li.className = 'site-item';
      let checkHtml = isSelectMode ? `<input type="checkbox" class="site-checkbox" data-domain="${domain}" style="margin-right:16px; transform:scale(1.2);">` : '';
      li.innerHTML = `
        <div class="site-name">
          ${checkHtml}
          <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=32" class="site-favicon">
          <span>${domain}</span>
        </div>
        <div class="site-actions">
           ${!isSelectMode ? `<span class="material-symbols-rounded icon-delete" data-domain="${domain}">delete</span>` : ''}
        </div>
      `;
      list.appendChild(li);
    });
    if (!isSelectMode) {
      document.querySelectorAll('.icon-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const d = e.target.dataset.domain;
          if (confirm(`Supprimer ${d} ?`)) chrome.storage.local.remove(d, renderSiteList);
        });
      });
    }
  });
}