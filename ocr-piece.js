// KONE.EDUC – Lecture automatique du numéro d'une pièce d'identité sur sa photo (CNI, passeport…).
// La reconnaissance de texte (Tesseract) se fait dans le navigateur, uniquement quand une photo est choisie.
// Le numéro lu est proposé à la personne, qui le vérifie ; il est aussi gardé pour l'administration.
(function () {
  var LIB = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', charge = null;
  var lib = function () {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (!charge) charge = new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = LIB; s.onload = function () { ok(window.Tesseract); }; s.onerror = function () { ko(new Error('Lecture indisponible')); }; document.head.appendChild(s); });
    return charge;
  };
  // Agrandit et contraste l'image pour une meilleure lecture
  var preparer = function (src) {
    return new Promise(function (ok, ko) {
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function () { var k = Math.min(2.2, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.6)'; x.drawImage(img, 0, 0, c.width, c.height); ok(c); };
      img.onerror = function () { ko(new Error('Image illisible')); };
      img.src = typeof src === 'string' ? src : URL.createObjectURL(src);
    });
  };
  // Formats ivoiriens courants : CNI récente « CI00XXXXXXX », ancienne « C 0012 3456 78 », NNI à 11 chiffres, passeport « 20AB12345 »
  var extraire = function (txt) {
    var t = String(txt || '').toUpperCase().replace(/[|!]/g, 'I').replace(/\bC\s*[L1]\s*(?=[0-9O])/g, 'CI').replace(/[OQ](?=\d)/g, '0');
    var m, l = [];
    var pats = [/\bC\s*I\s*[0-9O](?:[\s.]*[0-9]){7,11}\b/g, /\bC\s?[0-9]{3,4}\s?[0-9]{3,4}\s?[0-9]{2,4}\b/g, /\b[0-9]{2}\s?[A-Z]{2}\s?[0-9]{5,6}\b/g, /\b[0-9]{11}\b/g, /\b[0-9]{9,10}\b/g];
    pats.forEach(function (re, rang) { while ((m = re.exec(t))) l.push({ v: m[0].replace(/[\s.]/g, ''), r: rang }); });
    l.sort(function (a, b) { return a.r - b.r; });
    return l.length ? l[0].v : '';
  };
  window.KE_extractIdNumber = extraire;
  // src : fichier choisi (File) ou adresse d'image ; renvoie '' si rien de fiable
  window.KE_readIdNumber = async function (src) {
    if (!src || (src.type && !/^image\//.test(src.type))) return '';
    var T = await lib(), c = await preparer(src);
    var w = await T.createWorker('eng');
    try { var r = await w.recognize(c); window.KE_OCR_TEXT = r.data && r.data.text; return extraire(window.KE_OCR_TEXT); } finally { w.terminate(); }
  };
  // Branche la lecture sur un champ fichier + un champ numéro ; affiche le résultat sous le champ
  window.KE_bindIdOcr = function (fileInput, numberInput, onRead) {
    if (!fileInput) return;
    fileInput.addEventListener('change', async function () {
      var f = fileInput.files && fileInput.files[0]; if (!f) return;
      var note = fileInput.parentNode.querySelector('.ke-ocr') || document.createElement('small'); note.className = 'ke-ocr'; fileInput.parentNode.appendChild(note);
      if (!/^image\//.test(f.type)) { note.textContent = 'PDF reçu : saisissez le numéro de la pièce.'; return; }
      note.textContent = '🔎 Lecture du numéro sur la photo…';
      try {
        var n = await KE_readIdNumber(f);
        if (onRead) onRead(n);
        if (n) { if (numberInput && !numberInput.value.trim()) numberInput.value = n; note.innerHTML = '✓ Numéro lu sur la photo : <b>' + n + '</b>. Vérifiez qu’il est exact.'; }
        else note.textContent = 'Numéro non lu automatiquement (photo floue ?) : saisissez-le.';
      } catch (e) { note.textContent = 'Lecture automatique indisponible : saisissez le numéro.'; }
    });
  };
})();
