let isEditorActive = false;
let hoveredElement = null;
let currentCategoryIndex = null;
let currentCategoryName = "";

// Pile pour gérer le "Ctrl+Z" localement (historique de session)
let undoStack = []; 

function getUniqueSelector(el) {
  if (el.id) return '#' + el.id;
  let path = [];
  while (el.nodeType === Node.ELEMENT_NODE) {
    let selector = el.nodeName.toLowerCase();
    if (el.id) { selector += '#' + el.id; path.unshift(selector); break; }
    else {
      let sib = el, nth = 1;
      while (sib = sib.previousElementSibling) { if (sib.nodeName.toLowerCase() == selector) nth++; }
      if (nth != 1) selector += ":nth-of-type(" + nth + ")";
    }
    path.unshift(selector);
    el = el.parentNode;
  }
  return path.join(" > ");
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "activate_editor") {
    currentCategoryIndex = request.categoryIndex;
    currentCategoryName = request.categoryName;
    enableEditor();
    sendResponse({status: "ok"});
  }
});

function enableEditor() {
  if(isEditorActive) return;
  isEditorActive = true;
  document.body.style.cursor = 'crosshair';
  
  // Afficher le panneau d'instructions permanent
  showControlPanel();
}

function disableEditor() {
  isEditorActive = false;
  currentCategoryIndex = null;
  document.body.style.cursor = 'default';
  if(hoveredElement) hoveredElement.classList.remove('pc-highlight');
  hideControlPanel();
}

// --- GESTION DU SURVOL ---
document.addEventListener('mouseover', (e) => {
  if (!isEditorActive) return;
  e.stopPropagation();
  if (hoveredElement) hoveredElement.classList.remove('pc-highlight');
  hoveredElement = e.target;
  hoveredElement.classList.add('pc-highlight');
});

document.addEventListener('mouseout', (e) => {
  if (!isEditorActive) return;
  if(e.target) e.target.classList.remove('pc-highlight');
});

// --- GESTION CLAVIER (Ctrl+Z, Esc, Ctrl+X) ---
document.addEventListener('keydown', (e) => {
  if (!isEditorActive) return;

  // ESC -> Quitter
  if (e.key === "Escape") {
    e.preventDefault();
    disableEditor();
  }

  // Ctrl + Z -> Annuler (Undo)
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
    e.preventDefault();
    performUndo();
  }

  // Ctrl + X -> Masquer
  if (e.ctrlKey && (e.key === 'x' || e.key === 'X')) {
    if (hoveredElement) {
      e.preventDefault();
      hideAndSave(hoveredElement);
    }
  }
}, true);

// --- GESTION CLIC ---
document.addEventListener('click', (e) => {
  if (!isEditorActive) return;
  
  // Si on clique sur le panneau de contrôle, on ne fait rien
  if (e.target.closest('#pc-control-panel')) return;

  e.preventDefault();
  e.stopPropagation();
  hideAndSave(e.target);
}, true);

// --- FONCTIONS LOGIQUES ---

function hideAndSave(target) {
  const selector = getUniqueSelector(target);
  const host = window.location.hostname;

  // 1. Masquer visuellement
  target.style.display = 'none';
  target.classList.remove('pc-highlight');

  // 2. Ajouter à l'historique local pour le Ctrl+Z
  undoStack.push({ selector: selector, element: target });

  // 3. Sauvegarder dans le stockage
  chrome.storage.local.get([host], (result) => {
    let data = result[host];
    if (data && data.categories && currentCategoryIndex !== null) {
      const cat = data.categories[currentCategoryIndex];
      
      if (!cat.selectors.includes(selector)) {
        cat.selectors.push(selector);
        chrome.storage.local.set({ [host]: data }, () => {
          flashMessage(`Masqué !`);
        });
      }
    }
  });
}

function performUndo() {
  if (undoStack.length === 0) {
    flashMessage("Rien à annuler");
    return;
  }

  const lastAction = undoStack.pop();
  const host = window.location.hostname;

  // 1. Réafficher visuellement
  if (lastAction.element) {
    lastAction.element.style.display = ''; 
    // Note : Si persistence.js a déjà appliqué le CSS global, cela pourrait ne pas suffire, 
    // mais pour une session d'édition immédiate, ça marche.
  }

  // 2. Retirer du stockage
  chrome.storage.local.get([host], (result) => {
    let data = result[host];
    if (data && data.categories && currentCategoryIndex !== null) {
      const cat = data.categories[currentCategoryIndex];
      const idx = cat.selectors.indexOf(lastAction.selector);
      
      if (idx > -1) {
        cat.selectors.splice(idx, 1);
        chrome.storage.local.set({ [host]: data }, () => {
          // On demande à persistence.js de recharger le CSS global pour être sûr
          chrome.runtime.sendMessage({ action: "refresh_cleaning" });
          flashMessage("Annulé (Retour arrière)");
        });
      }
    }
  });
}

// --- UI : PANNEAU DE CONTRÔLE ---
let panelEl;

function showControlPanel() {
  if (!panelEl) {
    panelEl = document.createElement('div');
    panelEl.id = 'pc-control-panel';
    // Le style est défini dans le CSS, mais on injecte le HTML ici
    panelEl.innerHTML = `
      <div class="pc-panel-header">
        <span class="pc-icon">cleaning_services</span>
        <span>PageCleaner</span>
      </div>
      <div class="pc-panel-content">
        <div class="pc-row">Catégorie : <b>${currentCategoryName}</b></div>
        <div class="pc-divider"></div>
        <div class="pc-instruction"><span class="pc-key">Clic</span> pour masquer</div>
        <div class="pc-instruction"><span class="pc-key">Ctrl</span> + <span class="pc-key">Z</span> pour annuler</div>
        <div class="pc-instruction"><span class="pc-key">Échap</span> pour finir</div>
      </div>
      <div id="pc-flash-msg"></div>
    `;
    document.body.appendChild(panelEl);
  } else {
    // Mettre à jour le nom de la catégorie si on relance
    const content = panelEl.querySelector('.pc-panel-content');
    if(content) {
        content.querySelector('b').textContent = currentCategoryName;
    }
  }
  panelEl.style.display = 'block';
}

function hideControlPanel() {
  if(panelEl) panelEl.style.display = 'none';
}

function flashMessage(text) {
  const msgEl = document.getElementById('pc-flash-msg');
  if (msgEl) {
    msgEl.textContent = text;
    msgEl.style.opacity = '1';
    setTimeout(() => { msgEl.style.opacity = '0'; }, 2000);
  }
}