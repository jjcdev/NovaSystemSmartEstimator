function changerOnglet(onglet) {
    let boutons = document.querySelectorAll('#navTabs .nav-link');
    let panneaux = document.querySelectorAll('.tab-pane');
    
    panneaux.forEach(function(panneau) {
        panneau.classList.remove('active');
    });
    
    boutons.forEach(function(bouton) {
        bouton.classList.remove('active');
    });
    
    let panneauCible = document.getElementById('tab-' + onglet);
    let boutonCible = document.querySelector('[data-tab="' + onglet + '"]');
    
    if (panneauCible) panneauCible.classList.add('active');
    if (boutonCible) boutonCible.classList.add('active');
}

document.addEventListener('DOMContentLoaded', function() {
    let boutonsOnglets = document.querySelectorAll('#navTabs .nav-link');
    
    boutonsOnglets.forEach(function(bouton) {
        bouton.addEventListener('click', function() {
            let onglet = bouton.getAttribute('data-tab');
            changerOnglet(onglet);
        });
    });
});