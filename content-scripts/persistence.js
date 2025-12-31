const HOST = window.location.hostname;

function applyCleaning() {
  chrome.storage.local.get([HOST], (result) => {
    const data = result[HOST];
    
    // Nettoyage ancien style
    const existingStyle = document.getElementById('page-cleaner-style');
    if (existingStyle) existingStyle.remove();

    if (!data || !data.enabled || !data.categories) return;

    // Récupérer les sélecteurs de toutes les catégories ACTIVÉES
    let allSelectors = [];

    data.categories.forEach(cat => {
      if (cat.enabled && cat.selectors) {
        allSelectors = allSelectors.concat(cat.selectors);
      }
    });

    if (allSelectors.length > 0) {
      const styleTag = document.createElement('style');
      styleTag.id = 'page-cleaner-style';
      styleTag.textContent = allSelectors.join(', ') + ' { display: none !important; }';
      document.head.appendChild(styleTag);
    }
  });
}

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === "refresh_cleaning") {
    applyCleaning();
  }
});

applyCleaning();