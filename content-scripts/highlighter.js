// Affiche une bordure autour des zones qui sont nettoyées (pour info)
function highlightCleanedZones() {
    document.querySelectorAll('.mwc-hidden').forEach(el => {
        el.style.border = "2px solid orange";
        el.style.opacity = "0.5";
    });
}