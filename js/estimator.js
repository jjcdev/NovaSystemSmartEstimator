const onbord_estim=document.getElementById("onbord-estim");

const donnees = [
    { id: 1, x: 18, y: 3  },
    { id: 2, x: 22, y: 4  },
    { id: 3, x: 27, y: 5  },
    { id: 4, x: 31, y: 6  },
    { id: 5, x: 36, y: 7  },
    { id: 6, x: 42, y: 8  },
    { id: 7, x: 48, y: 10 },
    { id: 8, x: 53, y: 11 },
    { id: 9, x: 59, y: 12 },
    { id: 10, x: 64, y: 13 },
    { id: 11, x: 71, y: 15 },
    { id: 12, x: 78, y: 16 },
    { id: 13, x: 84, y: 18 },
    { id: 14, x: 91, y: 19 },
    { id: 15, x: 98, y: 21 }
];

onbord_estim.innerHTML=donnees.length

let compteurId = 16;
function formaterId(numero) {
    return String(numero).padStart(3, '0');
}

function sommeX() {
    let s = 0;
    for (let i = 0; i < donnees.length; i++) s += donnees[i].x;
    return s;
}

function sommeY() {
    let s = 0;
    for (let i = 0; i < donnees.length; i++) s += donnees[i].y;
    return s;
}

function calculerMoyennes() {
    const n = donnees.length;
    return {
        moyX: sommeX() / n,
        moyY: sommeY() / n
    };
}

function calculerCoefficients() {
    const { moyX, moyY } = calculerMoyennes();
    let num = 0, den = 0;
    for (let i = 0; i < donnees.length; i++) {
        num += (donnees[i].x - moyX) * (donnees[i].y - moyY);
        den += (donnees[i].x - moyX) ** 2;
    }
    const pente = num / den;
    const ordonnee = moyY - pente * moyX;
    return { pente, ordonnee, moyX, moyY };
}

function sommeResidus(pente, ordonnee) {
    let s = 0;
    for (let i = 0; i < donnees.length; i++) {
        s += (pente * donnees[i].x + ordonnee) - donnees[i].y;
    }
    return s;
}

function sommeCarresResidus(pente, ordonnee) {
    let sse = 0;
    for (let i = 0; i < donnees.length; i++) {
        const pred = pente * donnees[i].x + ordonnee;
        sse += (donnees[i].y - pred) ** 2;
    }
    return sse;
}

function erreurQuadMoyenne(pente, ordonnee) {
    return sommeCarresResidus(pente, ordonnee) / donnees.length;
}

function racineErreurQuadMoyenne(pente, ordonnee) {
    return Math.sqrt(erreurQuadMoyenne(pente, ordonnee));
}

function erreurAbsMoyenne(pente, ordonnee) {
    let mae = 0;
    for (let i = 0; i < donnees.length; i++) {
        const pred = pente * donnees[i].x + ordonnee;
        mae += Math.abs(donnees[i].y - pred);
    }
    return mae / donnees.length;
}

function coefficientR2(pente, ordonnee, moyY) {
    let ssRes = 0, ssTot = 0;
    for (let i = 0; i < donnees.length; i++) {
        const pred = pente * donnees[i].x + ordonnee;
        ssRes += (donnees[i].y - pred) ** 2;
        ssTot += (donnees[i].y - moyY) ** 2;
    }
    return 1 - (ssRes / ssTot);
}

function afficherTableau() {
    const tbody = document.getElementById('tableBody');
    const { pente, ordonnee, moyY } = calculerCoefficients();
    const r2 = coefficientR2(pente, ordonnee, moyY);

    tbody.innerHTML = donnees.map(item => `
        <tr>
            <td class="fw-bold">${formaterId(item.id)}</td>
            <td>${item.x}</td>
            <td>${item.y}</td>
            <td>${(item.y / item.x).toFixed(3)}</td>
        </tr>
    `).join('');

    document.getElementById('meanX').textContent = calculerMoyennes().moyX.toFixed(2);
    document.getElementById('meanY').textContent = moyY.toFixed(2);
    document.getElementById('correlation').textContent = (r2 * 100).toFixed(1) + '%';
}

function afficherEquation() {
    const { pente, ordonnee } = calculerCoefficients();
    document.getElementById('equationDisplay').textContent =
        `y = ${pente.toFixed(4)} · x + ${ordonnee.toFixed(4)}`;
}

function ajouterEnregistrement(x, y) {
    const nouvelId = compteurId++;
    donnees.push({ id: nouvelId, x: parseInt(x), y: parseInt(y) });
    afficherTableau();
    afficherEquation();
}

document.addEventListener('DOMContentLoaded', function() {
    afficherTableau();
    afficherEquation();

    document.getElementById('openAddFormBtn').addEventListener('click', function() {
        document.getElementById('addRecordForm').style.display = 'block';
        document.getElementById('newSampleId').value = formaterId(compteurId);
    });

    document.getElementById('cancelAddBtn').addEventListener('click', function() {
        document.getElementById('addRecordForm').style.display = 'none';
        document.getElementById('newSuspicious').value = '';
        document.getElementById('newConfirmed').value = '';
    });

    document.getElementById('saveRecordBtn').addEventListener('click', function() {
        const x = document.getElementById('newSuspicious').value;
        const y = document.getElementById('newConfirmed').value;
        if (!x || !y) {
            alert('Veuillez remplir tous les champs.');
            return;
        }
        ajouterEnregistrement(x, y);
        document.getElementById('addRecordForm').style.display = 'none';
        document.getElementById('newSuspicious').value = '';
        document.getElementById('newConfirmed').value = '';
    });

    document.getElementById('runEstimationBtn').addEventListener('click', function() {
        const xUti = parseFloat(document.getElementById('estSuspicious').value);
        const sortie = document.getElementById('estimationOutput');
        const quickX = document.getElementById('quickX');
        const quickY = document.getElementById('quickY');
        const errorDisplay = document.getElementById('errorDisplay');
        const quickError = document.getElementById('quickError');

        if (isNaN(xUti) || xUti < 0) {
            sortie.innerHTML = `<div class="text-center py-4"><p class="text-danger">Veuillez entrer un nombre valide.</p></div>`;
            quickX.textContent = '—';
            quickY.textContent = '—';
            errorDisplay.textContent = '';
            quickError.innerHTML = '';
            return;
        }

        const { pente, ordonnee, moyY } = calculerCoefficients();

        const sommeRes = sommeResidus(pente, ordonnee);
        const sse = sommeCarresResidus(pente, ordonnee);
        const mse = erreurQuadMoyenne(pente, ordonnee);
        const rmse = racineErreurQuadMoyenne(pente, ordonnee);
        const mae = erreurAbsMoyenne(pente, ordonnee);
        const r2 = coefficientR2(pente, ordonnee, moyY);

        const prediction = pente * xUti + ordonnee;
        const predictionArrondie = Math.round(prediction * 100) / 100;

        quickX.textContent = xUti;
        quickY.textContent = predictionArrondie;

        quickError.innerHTML = `
            <div class="mt-3">
                <table class="table table-sm table-borderless text-start small">
                    <thead>
                        <tr>
                            <th class="text-muted">Métrique</th>
                            <th class="text-muted">Valeur</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Somme des résidus</td>
                            <td class="text-warning fw-bold">${sommeRes.toExponential(6)}</td>
                        </tr>
                        <tr>
                            <td>SSE (somme des carrés)</td>
                            <td>${sse.toExponential(6)}</td>
                        </tr>
                        <tr>
                            <td>MSE (erreur quadratique moyenne)</td>
                            <td>${mse.toExponential(6)}</td>
                        </tr>
                        <tr>
                            <td>RMSE (racine de MSE)</td>
                            <td>${rmse.toExponential(6)}</td>
                        </tr>
                        <tr>
                            <td>MAE (erreur absolue moyenne)</td>
                            <td>${mae.toExponential(6)}</td>
                        </tr>
                        <tr>
                            <td>Coefficient de détermination R²</td>
                            <td>${r2.toFixed(6)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;

        sortie.innerHTML = `
            <div class="text-center py-4">
                <div class="mb-3">
                    <span class="text-muted">Entrée (x) :</span>
                    <span class="fw-bold ms-2">${xUti} activités suspectes</span>
                </div>
                <div class="result-value">${predictionArrondie}</div>
                <div class="text-muted">incidents confirmés prédits (y)</div>
                <div class="mt-3 result-detail">
                    <code>y = ${pente.toFixed(4)} × ${xUti} + (${ordonnee.toFixed(4)}) = ${predictionArrondie}</code>
                </div>
            </div>
        `;

        errorDisplay.innerHTML = `
            <strong>Erreur totale (somme des résidus) :</strong> ${sommeRes.toExponential(6)}
            <br><span class="text-muted small">(théoriquement nulle pour une régression linéaire)</span>
        `;
    });
});