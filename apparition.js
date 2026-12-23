// ===== Faire apparaître les sections au défilement =====

// on récupère toutes les sections à animer
var aAnimer = document.querySelectorAll(".apparait");

// la fonction appelée quand une section entre (ou sort) de l'écran
function quandVisible(entrees, observateur) {
    for (var i = 0; i < entrees.length; i = i + 1) {
        var entree = entrees[i];
        if (entree.isIntersecting) {
            var section = entree.target;

            // on parcourt les enfants directs pour leur donner un délai croissant
            var enfants = section.children;
            for (var k = 0; k < enfants.length; k = k + 1) {
                var delai = k * 0.12;   // 0.12 seconde de plus à chaque enfant
                enfants[k].style.transitionDelay = delai + "s";
            }

            section.classList.add("visible");
            observateur.unobserve(section);
        }
    }
}

// on crée l'observateur avec un réglage
var observateur = new IntersectionObserver(quandVisible, {
    threshold: 0.15
});

// on lui demande de surveiller chaque section
for (var j = 0; j < aAnimer.length; j = j + 1) {
    observateur.observe(aAnimer[j]);
}