// ===== On attrape le canvas du réseau =====
var canvasReseau = document.getElementById("reseau");
var ctxR = canvasReseau.getContext("2d");

var largeurR = canvasReseau.width;
var hauteurR = canvasReseau.height;

// ===== Définition des couches =====
var couches = [
    { nom: "Entrée",  nbCercles: 20 },
    { nom: "Conv 1",  nbCercles: 16 },
    { nom: "Conv 2",  nbCercles: 14 },
    { nom: "Conv 3",  nbCercles: 12 },
    { nom: "Sortie",  nbCercles: 10 }
];


// ===== Calculer la position de chaque cercle =====
function calculerPositions() {
    var positions = [];
    var nbCouches = couches.length;

    for (var c = 0; c < nbCouches; c = c + 1) {
        var colonne = [];
        var x = 80 + c * ((largeurR - 160) / (nbCouches - 1));
        var nb = couches[c].nbCercles;

        for (var n = 0; n < nb; n = n + 1) {
            var y = 70 + n * ((hauteurR - 140) / (nb - 1));
            colonne.push({ x: x, y: y });
        }
        positions.push(colonne);
    }
    return positions;
}

var positions = calculerPositions();


// ===== Dessiner les connexions =====
// ===== Dessiner les connexions, illuminées selon la vague =====
function dessinerConnexions(positionVague) {
    for (var c = 0; c < positions.length - 1; c = c + 1) {
        // la connexion vit "entre" la couche c et c+1, donc à la position c + 0.5
        var distance = Math.abs((c + 0.5) - positionVague);
        var intensite = 1 - distance;
        if (intensite < 0) {
            intensite = 0;
        }

        // couleur : gris discret au repos, bleu lumineux quand la vague passe
        var opacite = 0.1 + intensite * 0.6;
        ctxR.strokeStyle = "rgba(120, 200, 255, " + opacite + ")";
        ctxR.lineWidth = 1 + intensite * 1.5;

        var colonneA = positions[c];
        var colonneB = positions[c + 1];
        for (var a = 0; a < colonneA.length; a = a + 1) {
            for (var b = 0; b < colonneB.length; b = b + 1) {
                ctxR.beginPath();
                ctxR.moveTo(colonneA[a].x, colonneA[a].y);
                ctxR.lineTo(colonneB[b].x, colonneB[b].y);
                ctxR.stroke();
            }
        }
    }
}


// ===== Dessiner les cercles, avec une intensité d'activation =====
// positionVague : entre 0 et (nbCouches - 1). Dit où en est la vague.
function dessinerCercles(positionVague) {
    for (var c = 0; c < positions.length; c = c + 1) {
        // distance entre cette couche et la vague
        var distance = Math.abs(c - positionVague);
        // intensité : 1 si la vague est pile dessus, 0 si loin
        var intensite = 1 - distance;
        if (intensite < 0) {
            intensite = 0;
        }

        var colonne = positions[c];
        for (var n = 0; n < colonne.length; n = n + 1) {
            // le rayon grossit un peu quand c'est activé
            var rayon = 10 + intensite * 6;

            // la couleur passe de bleu sombre à bleu clair lumineux
            var halo = ctxR.createRadialGradient(
                colonne[n].x, colonne[n].y, 0,
                colonne[n].x, colonne[n].y, rayon + intensite * 20
            );
            halo.addColorStop(0, "rgba(120, 200, 255, " + (0.3 + intensite * 0.7) + ")");
            halo.addColorStop(1, "rgba(120, 200, 255, 0)");

            // le halo lumineux
            ctxR.beginPath();
            ctxR.arc(colonne[n].x, colonne[n].y, rayon + intensite * 20, 0, 2 * Math.PI);
            ctxR.fillStyle = halo;
            ctxR.fill();

            // le cercle plein
            ctxR.beginPath();
            ctxR.arc(colonne[n].x, colonne[n].y, rayon, 0, 2 * Math.PI);
            var clarte = 74 + intensite * 180;
            ctxR.fillStyle = "rgb(74, " + Math.floor(clarte) + ", 217)";
            ctxR.fill();
        }
    }

    // noms des couches
    ctxR.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctxR.font = "13px sans-serif";
    for (var k = 0; k < couches.length; k = k + 1) {
        var x = positions[k][0].x;
        ctxR.fillText(couches[k].nom, x - 20, hauteurR - 20);
    }
}


// ===== L'animation =====
var tempsAnimation = 0;

function animerReseau() {
    // on efface
    ctxR.clearRect(0, 0, largeurR, hauteurR);

    // la vague avance : elle fait des allers de 0 à 4 en boucle
    var positionVague = tempsAnimation % (couches.length + 1);

    dessinerConnexions(positionVague);
    dessinerCercles(positionVague);

    // on avance le temps
    tempsAnimation = tempsAnimation + 0.012;

    requestAnimationFrame(animerReseau);
}

animerReseau();