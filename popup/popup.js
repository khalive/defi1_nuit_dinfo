// Utilitaire pour extraire le domaine
function getDomain(url) {
  try { return new URL(url).hostname; } catch (e) { return url; }
}

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Récupération de l'onglet actif
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Sécurité : ne pas exécuter sur les pages système
  if (!tab || !tab.url || tab.url.startsWith('chrome://')) {
    document.body.innerHTML = '<div style="padding:20px;text-align:center;color:#666;">ClearView ne fonctionne pas ici.</div>';
    return;
  }

  const domain = getDomain(tab.url);
  
  // 2. Sélection des éléments du DOM
  const currentDomainEl = document.getElementById('currentDomain');
  if (currentDomainEl) currentDomainEl.textContent = domain;

  const toggleSite = document.getElementById('toggleSite');
  const list = document.getElementById('categoryList');
  const addCategoryBtn = document.getElementById('addCategoryBtn');
  const openOptions = document.getElementById('openOptions');
  const categoriesSection = document.querySelector('.categories-section');
  
  // Éléments optionnels (s'ils sont ajoutés au HTML plus tard)
  const disabledState = document.getElementById('disabledState'); 
  const statusDot = document.querySelector('.status-dot');

  // --- 3. GESTION DU BOUTON AIDE ---
  // Note : On cible title="Aide" car c'est ce qui est écrit dans votre HTML
  const helpBtn = document.querySelector('[title="Aide"]'); 
  if (helpBtn) {
    helpBtn.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL("help/help.html") });
    });
  }

  // --- MISE À JOUR DE L'INTERFACE (UI) ---
  function updateUIState(isEnabled) {
    if (isEnabled) {
      // SI ACTIVÉ : Montrer la liste
      if (categoriesSection) categoriesSection.style.display = 'block';
      if (disabledState) disabledState.style.display = 'none';
      if (statusDot) statusDot.style.background = '#10b981'; // Vert
    } else {
      // SI DÉSACTIVÉ : Cacher la liste
      if (categoriesSection) categoriesSection.style.display = 'none';
      if (disabledState) disabledState.style.display = 'flex';
      if (statusDot) statusDot.style.background = '#cbd5e1'; // Gris
    }
  }

  // --- CHARGEMENT DES DONNÉES ---
  loadData();

  function loadData() {
    chrome.storage.local.get([domain], (res) => {
      let data = res[domain];
      
      if (!data) {
        data = { enabled: true, categories: [{name: "General", enabled: true, selectors: []}] };
        chrome.storage.local.set({ [domain]: data });
      } else if (!data.categories) {
        data.categories = [{name: "General", enabled: true, selectors: data.selectors || []}];
      }
      
      if (toggleSite) toggleSite.checked = data.enabled;
      
      // Appliquer l'état visuel immédiatement
      updateUIState(data.enabled);
      
      renderList(data.categories);
    });
  }

  // --- ÉVÉNEMENTS PRINCIPAUX ---

  if (toggleSite) {
    toggleSite.addEventListener('change', (e) => {
      const isEnabled = e.target.checked;
      updateUIState(isEnabled);
      updateGlobalState(domain, isEnabled);
    });
  }

  if (addCategoryBtn) {
    addCategoryBtn.addEventListener('click', () => {
      const name = prompt("Nom de la nouvelle catégorie :");
      if (name) addCategory(domain, name);
    });
  }

  if (openOptions) {
    openOptions.addEventListener('click', () => {
      if (chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
      else window.open(chrome.runtime.getURL('options/options.html'));
    });
  }

  // --- RENDU DE LA LISTE ---

  function renderList(categories) {
    if (!list) return;
    list.innerHTML = '';
    
    categories.forEach((cat, index) => {
      const li = document.createElement('li');
      li.className = 'category-item';
      
      li.innerHTML = `
        <span class="cat-name">${cat.name}</span>
        <div class="cat-actions">
          <button class="btn-mini add-to-cat" data-idx="${index}" title="Ajouter un élément">
            <span class="material-symbols-rounded" style="font-size: 18px;">add</span>
          </button>

          <button class="btn-mini delete delete-cat" data-idx="${index}" title="Supprimer la catégorie" style="color:#ef4444; margin-right:5px;">
            <span class="material-symbols-rounded" style="font-size: 18px;">delete</span>
          </button>
          
          <label class="switch" style="width: 40px; height: 22px;">
            <input type="checkbox" class="cat-toggle" data-idx="${index}" ${cat.enabled ? 'checked' : ''}>
            <span class="slider round"></span>
          </label>
        </div>
      `;
      list.appendChild(li);
    });

    attachListEvents(categories);
  }

  function attachListEvents(categories) {
    // 1. Bouton +
    document.querySelectorAll('.add-to-cat').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.closest('button').dataset.idx;
        const catName = categories[idx].name;
        
        chrome.tabs.sendMessage(tab.id, { 
          action: "activate_editor", 
          categoryIndex: parseInt(idx),
          categoryName: catName
        }, () => window.close());
      });
    });

    // 2. Bouton Supprimer
    document.querySelectorAll('.delete-cat').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.closest('button').dataset.idx;
        const catName = categories[idx].name;
        
        if (confirm(`Supprimer la catégorie "${catName}" ?`)) {
          deleteCategory(domain, parseInt(idx));
        }
      });
    });

    // 3. Switch Catégorie
    document.querySelectorAll('.cat-toggle').forEach(t => {
      t.addEventListener('change', (e) => {
        const idx = e.target.dataset.idx;
        updateCategoryState(domain, idx, e.target.checked);
      });
    });
  }

  // --- FONCTIONS DE DONNÉES ---

  function addCategory(host, name) {
    chrome.storage.local.get([host], (res) => {
      const data = res[host] || { enabled: true, categories: [] };
      data.categories.push({ name: name, enabled: true, selectors: [] });
      chrome.storage.local.set({ [host]: data }, () => loadData());
    });
  }

  function deleteCategory(host, index) {
    chrome.storage.local.get([host], (res) => {
      const data = res[host];
      if (data && data.categories) {
        data.categories.splice(index, 1);
        chrome.storage.local.set({ [host]: data }, () => {
          loadData();
          chrome.tabs.sendMessage(tab.id, { action: "refresh_cleaning" });
        });
      }
    });
  }

  function updateCategoryState(host, index, enabled) {
    chrome.storage.local.get([host], (res) => {
      const data = res[host];
      if (data.categories[index]) {
        data.categories[index].enabled = enabled;
        chrome.storage.local.set({ [host]: data }, () => {
           chrome.tabs.sendMessage(tab.id, { action: "refresh_cleaning" });
        });
      }
    });
  }

  function updateGlobalState(host, enabled) {
    chrome.storage.local.get([host], (res) => {
      const data = res[host] || { categories: [] };
      data.enabled = enabled;
      chrome.storage.local.set({ [host]: data }, () => {
        chrome.tabs.sendMessage(tab.id, { action: "refresh_cleaning" });
      });
    });
  }
});