// ===== Données d'entraînement (21 espèces) =====
// [époque, précision test (%), perte entraînement]
var donnees = [
    [0, 47.6, 1.731],
    [2, 62.3, 0.896],
    [4, 65.9, 0.320],
    [6, 65.9, 0.197],
    [8, 69.2, 0.114],
    [10, 67.6, 0.362],
    [12, 68.3, 0.484],
    [14, 68.7, 0.069],
    [16, 71.6, 0.106],
    [18, 66.6, 0.204],
    [20, 69.4, 0.095],
    [22, 67.7, 0.039],
    [24, 70.6, 0.016],
    [26, 68.1, 0.198],
    [28, 71.1, 0.057]
];

var canvas = document.getElementById("courbe");
var ctx = canvas.getContext("2d");

var marge = 60;
var largeur = canvas.width;
var hauteur = canvas.height;
var epoqueMax = 28;
var precisionMax = 100;
var perteMax = 1.8;        // échelle de l'axe de droite (perte)


// ===== Conversions =====
function versX(epoque) {
    return marge + (epoque / epoqueMax) * (largeur - 2 * marge);
}

function versYprecision(precision) {
    return hauteur - marge - (precision / precisionMax) * (hauteur - 2 * marge);
}

function versYperte(perte) {
    return hauteur - marge - (perte / perteMax) * (hauteur - 2 * marge);
}


// ===== Axes + graduations =====
function dessinerAxes() {
    ctx.strokeStyle = "#9aa3b8";
    ctx.lineWidth = 1;

    // les deux axes verticaux + l'axe horizontal
    ctx.beginPath();
    ctx.moveTo(marge, marge);
    ctx.lineTo(marge, hauteur - marge);
    ctx.lineTo(largeur - marge, hauteur - marge);
    ctx.lineTo(largeur - marge, marge);
    ctx.stroke();

    ctx.font = "12px sans-serif";

    // graduations de GAUCHE : précision (bleu)
    for (var p = 0; p <= 100; p = p + 20) {
        var y = versYprecision(p);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.beginPath();
        ctx.moveTo(marge, y);
        ctx.lineTo(largeur - marge, y);
        ctx.stroke();
        ctx.fillStyle = "#4a90d9";
        ctx.fillText(p + " %", 16, y + 4);
    }

    // graduations de DROITE : perte (orange)
    for (var q = 0; q <= 1.8; q = q + 0.6) {
        var yq = versYperte(q);
        ctx.fillStyle = "#e08a3c";
        ctx.fillText(q.toFixed(1), largeur - marge + 10, yq + 4);
    }

    // graduations horizontales (époques)
    ctx.fillStyle = "#9aa3b8";
    for (var e = 0; e <= 28; e = e + 7) {
        var x = versX(e);
        ctx.fillText(e, x - 6, hauteur - marge + 22);
    }

    // titres des axes
    ctx.fillStyle = "#4a90d9";
    ctx.fillText("Précision test (%)", 16, marge - 18);
    ctx.fillStyle = "#e08a3c";
    ctx.fillText("Perte train", largeur - marge - 30, marge - 18);
    ctx.fillStyle = "#9aa3b8";
    ctx.fillText("Époque", largeur - marge - 10, hauteur - 16);
}


// ===== Une courbe (precision ou perte) jusqu'à une progression =====
function dessinerCourbe(progression, versY, colonne, champ) {
    ctx.strokeStyle = colonne;
    ctx.lineWidth = 3;
    ctx.beginPath();

    var nbSegments = (donnees.length - 1) * progression;

    for (var i = 0; i < donnees.length; i = i + 1) {
        var x = versX(donnees[i][0]);
        var y = versY(donnees[i][champ]);

        if (i === 0) {
            ctx.moveTo(x, y);
        } else if (i <= nbSegments) {
            ctx.lineTo(x, y);
        } else {
            var fraction = nbSegments - (i - 1);
            if (fraction > 0) {
                var xA = versX(donnees[i - 1][0]);
                var yA = versY(donnees[i - 1][champ]);
                ctx.lineTo(xA + (x - xA) * fraction, yA + (y - yA) * fraction);
            }
            break;
        }
    }
    ctx.stroke();
}


// ===== Animation =====
var progression = 0;

function animer() {
    ctx.clearRect(0, 0, largeur, hauteur);
    dessinerAxes();
    // champ 1 = précision, champ 2 = perte
    dessinerCourbe(progression, versYprecision, "#4a90d9", 1);
    dessinerCourbe(progression, versYperte, "#e08a3c", 2);

    progression = progression + 0.01;

    if (progression < 1) {
        requestAnimationFrame(animer);
    } else {
        dessinerCourbe(1, versYprecision, "#4a90d9", 1);
        dessinerCourbe(1, versYperte, "#e08a3c", 2);
    }
}

// ===== On lance l'animation seulement quand la courbe entre à l'écran =====
var dejaLance = false;

var observateurCourbe = new IntersectionObserver(function (entrees) {
    for (var i = 0; i < entrees.length; i = i + 1) {
        if (entrees[i].isIntersecting && dejaLance === false) {
            dejaLance = true;
            animer();
        }
    }
}, { threshold: 0.4 });

observateurCourbe.observe(canvas);