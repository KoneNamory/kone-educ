#!/usr/bin/env python3
"""Supports imprimés KONE.EDUC : affiche « site », prospectus et affiches de recrutement.

Usage : python3 tools/supports-impression.py
(nécessite le module Python qrcode et Playwright côté Node, avec Chromium)
Les fichiers sont écrits dans communication/10-Affiche-site-prospectus-recrutement/.
"""
import base64, io, json, os, pathlib, subprocess, sys, tempfile
import qrcode, qrcode.image.svg

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'communication' / '10-Affiche-site-prospectus-recrutement'
TEL = '01 61 70 13 61'
SITE = 'www.kone-educ.com'


def b64(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode((ROOT / path).read_bytes()).decode())


LOGO = b64('assets/logo/kone-educ-embleme.jpg', 'image/jpeg')
PHOTO = b64('assets/hero-tutor.jpg', 'image/jpeg')


def qr(url):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, border=1,
                      error_correction=qrcode.constants.ERROR_CORRECT_M)
    s = img.to_string(encoding='unicode')
    return s[s.index('<svg'):].replace('<svg ', '<svg class="qr" ', 1)


QR_SITE = qr('https://www.kone-educ.com/reserver')
QR_RECRUT = qr('https://www.kone-educ.com/recrutement')

CSS = r"""
@page{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Inter','Inter Display',Arial,sans-serif;color:#0f1f45;background:#fff}
.page{position:relative;overflow:hidden;page-break-after:always;break-after:page}
.page:last-child{page-break-after:auto;break-after:auto}
.d{font-family:'Inter Display','Inter',Arial,sans-serif;letter-spacing:-.02em}
.qr{display:block;width:100%;height:100%}
.qr path{fill:#0f1f45}
.logo{display:inline-flex;align-items:center;gap:12px;padding:8px 22px 8px 8px;border-radius:999px;background:#fff;box-shadow:0 10px 28px rgba(5,15,40,.28)}
.logo img{width:54px;height:54px;border-radius:50%;object-fit:cover}
.logo b{font:900 30px 'Inter Display',Arial;letter-spacing:-.03em;color:#0f1f45}
.logo b i{font-style:normal;color:#fa7518}
.chip{display:inline-block;padding:7px 16px;border-radius:999px;font-weight:800}
.navy{background:radial-gradient(120% 70% at 100% 0%,rgba(250,117,24,.55),transparent 60%),radial-gradient(90% 60% at 0% 100%,rgba(21,89,235,.55),transparent 65%),linear-gradient(160deg,#0b1a3e,#13306f 55%,#0b1a3e);color:#fff}
.orange{background:radial-gradient(90% 60% at 0% 0%,#ffb066,transparent 60%),linear-gradient(170deg,#ff9a3d,#fa7518 60%,#e8640a);color:#0f1f45}
.tabs{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));background:#fff;border-top:3px dashed #0f1f45}
.tabs::before{content:'✂';position:absolute;left:10px;top:-17px;font-size:22px;color:#0f1f45;background:transparent}
.tab{min-width:0;overflow:hidden;height:100%;display:flex;align-items:center;justify-content:center;border-left:2px dashed #8a96b3}
.tab:first-child{border-left:0}
.tab div{transform:rotate(-90deg);white-space:nowrap;text-align:center;line-height:1.15;color:#0f1f45}
.tab b{display:block;font:900 15px 'Inter Display',Arial}
.tab span{display:block;font:800 17px 'Inter Display',Arial}
.tab small{display:block;font:600 11px Inter,Arial;color:#3c4a6b}
"""


def tabs(h, l1, l2, l3):
    one = '<div class="tab"><div><b>%s</b><span>%s</span><small>%s</small></div></div>' % (l1, l2, l3)
    return '<div class="tabs" style="height:%dpx">%s</div>' % (h, one * 6)


# ---------------------------------------------------------------------------
# 1. Affiche de rue « Tout se passe sur le site » (A4 = 794 × 1123 px)
# ---------------------------------------------------------------------------
def affiche_site(languettes):
    H = 1123
    zone = H - (205 if languettes else 0)
    return f"""
<section class="page navy" style="width:794px;height:{H}px">
 <div style="height:{zone}px;display:flex;flex-direction:column;align-items:center;padding:40px 46px 30px;text-align:center">
  <div class="logo"><img src="{LOGO}" alt=""><b>KONE<i>.EDUC</i></b></div>
  <p style="margin-top:22px;font:800 17px Inter;letter-spacing:.16em;text-transform:uppercase;color:#ffb066">Cours à domicile et en ligne · Côte d’Ivoire</p>
  <h1 class="d" style="margin-top:8px;font-weight:900;font-size:{58 if languettes else 70}px;line-height:1.02">Un enseignant vérifié<br>pour votre enfant</h1>
  <p style="margin-top:{8 if languettes else 14}px;font:600 22px Inter;color:#dbe6ff">Réservez en 2 minutes sur notre site :</p>
  <div style="margin-top:{10 if languettes else 16}px;width:100%;padding:{12 if languettes else 24}px 14px;border-radius:26px;background:#fff;box-shadow:0 18px 40px rgba(0,0,0,.35);border:5px solid #fa7518">
   <div class="d" style="font-weight:900;font-size:{58 if languettes else 62}px;line-height:1;white-space:nowrap;color:#0f1f45">www.<span style="color:#fa7518">kone-educ</span>.com</div>
  </div>
  <div style="margin-top:{14 if languettes else 28}px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;width:100%">
   {''.join(f'<div style="padding:12px 10px;border-radius:20px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22)"><div class="d" style="margin:0 auto 8px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:#fa7518;color:#fff;font-weight:900;font-size:24px">{n}</div><div style="font:800 19px Inter;line-height:1.25">{t}</div></div>' for n, t in [(1, 'Ouvrez<br>kone-educ.com'), (2, 'Indiquez matières,<br>niveau et quartier'), (3, 'Un enseignant<br>vérifié vient chez vous')])}
  </div>
  <div style="margin-top:{12 if languettes else 26}px;display:flex;flex-wrap:wrap;justify-content:center;gap:9px">
   {''.join(f'<span class="chip" style="background:#fa7518;color:#fff;font-size:19px">{x}</span>' for x in ['CEPE', 'BEPC', 'BAC', 'ENSEA', 'INPHB'])}
  </div>
  <p style="margin-top:8px;font:700 19px Inter;color:#dbe6ff">Primaire · Collège · Lycée · Supérieur · Toutes matières</p>
  <div style="margin-top:auto;width:100%;display:flex;align-items:center;gap:22px;padding:{12 if languettes else 16}px 18px {12 if languettes else 16}px 26px;border-radius:24px;background:#fff;color:#0f1f45;text-align:left">
   <div style="flex:1">
    <p style="font:800 19px Inter">📱 Scannez pour réserver · 📞 Appel et WhatsApp</p>
    <p class="d" style="font-weight:900;font-size:{50 if languettes else 62}px;line-height:1.05;margin-top:2px">{TEL}</p>
    <p style="font:600 15px Inter;color:#3c4a6b;margin-top:2px">Paiement avec reçu : Wave · Orange · MTN · Moov</p>
   </div>
   <div style="flex:none;width:{126 if languettes else 160}px;height:{126 if languettes else 160}px">{QR_SITE}</div>
  </div>
 </div>
 {tabs(205, 'kone-educ.com', TEL, 'Cours à domicile') if languettes else ''}
</section>"""


# ---------------------------------------------------------------------------
# 2. Prospectus A5 recto-verso (559 × 794 px)
# ---------------------------------------------------------------------------
def prospectus_recto():
    checks = ['Enseignants vérifiés (pièce d’identité, diplômes)', 'Compte rendu après chaque séance', 'Bilan chaque mois pour les parents', 'Cours à domicile ou en ligne']
    return f"""
<section class="page navy" style="width:559px;height:794px;display:flex;flex-direction:column;padding:28px 30px 24px">
 <div><div class="logo" style="padding:6px 18px 6px 6px"><img src="{LOGO}" alt="" style="width:42px;height:42px"><b style="font-size:24px">KONE<i>.EDUC</i></b></div></div>
 <h1 class="d" style="margin-top:20px;font-weight:900;font-size:44px;line-height:1.04">Votre enfant mérite<br><span style="color:#ffb066">le bon enseignant.</span></h1>
 <p style="margin-top:10px;font:500 16px/1.45 Inter;color:#dbe6ff">Cours particuliers à domicile et en ligne, du primaire au supérieur, partout en Côte d’Ivoire.</p>
 <div style="margin-top:16px;height:200px;border-radius:22px;background:url('{PHOTO}') 62% 40%/cover;box-shadow:0 16px 34px rgba(0,0,0,.35);border:3px solid rgba(255,255,255,.85)"></div>
 <ul style="list-style:none;margin-top:16px;display:grid;gap:8px">
  {''.join(f'<li style="display:flex;gap:10px;align-items:center;font:700 15.5px Inter"><span style="flex:none;width:24px;height:24px;border-radius:50%;background:#fa7518;display:grid;place-items:center;font-size:13px">✓</span>{c}</li>' for c in checks)}
 </ul>
 <div style="margin-top:auto;display:flex;align-items:center;gap:14px;padding:12px 12px 12px 18px;border-radius:20px;background:#fff;color:#0f1f45">
  <div style="flex:1">
   <p style="font:700 13px Inter;color:#3c4a6b">Réservez sur</p>
   <p class="d" style="font-weight:900;font-size:27px;line-height:1.05">www.<span style="color:#fa7518">kone-educ</span>.com</p>
   <p style="font:800 17px Inter;margin-top:4px">📞 {TEL} <span style="font-weight:600;font-size:13px;color:#3c4a6b">appel · WhatsApp</span></p>
  </div>
  <div style="flex:none;width:96px;height:96px">{QR_SITE}</div>
 </div>
</section>"""


def prospectus_verso():
    def bloc(titre, contenu):
        return f'<div style="margin-top:14px"><h2 class="d" style="font-weight:900;font-size:19px;color:#0f1f45;margin-bottom:7px"><span style="display:inline-block;width:6px;height:18px;border-radius:3px;background:#fa7518;margin-right:8px;vertical-align:-2px"></span>{titre}</h2>{contenu}</div>'
    etapes = ''.join(f'<div style="display:flex;gap:10px;align-items:flex-start;margin-top:6px"><span class="d" style="flex:none;width:28px;height:28px;border-radius:50%;background:#1559eb;color:#fff;display:grid;place-items:center;font-weight:900;font-size:15px">{n}</span><p style="font:500 14px/1.4 Inter;color:#26365c"><b style="color:#0f1f45">{a}</b> {b}</p></div>'
                     for n, a, b in [(1, 'Réservez', 'sur www.kone-educ.com ou par WhatsApp : matières, niveau, quartier, jours.'),
                                     (2, 'Nous choisissons', 'un enseignant vérifié, proche de chez vous, adapté au niveau de l’enfant.'),
                                     (3, 'Suivez les progrès', 'dans votre espace parent : séances, comptes rendus, bilans, factures et reçus.')])
    puce = lambda x, c='#eaf1ff', t='#1559eb': f'<span class="chip" style="background:{c};color:{t};font-size:13px;padding:5px 11px;margin:0 4px 5px 0">{x}</span>'
    matieres = ''.join(puce(x) for x in ['Maths', 'Français', 'Anglais', 'Physique-chimie', 'SVT', 'Philosophie', 'Histoire-géo', 'Espagnol', 'Allemand', 'Arabe', 'Comptabilité', 'Informatique', 'Aide aux devoirs'])
    examens = ''.join(puce(x, '#fff1e6', '#c2540a') for x in ['CEPE', 'BEPC', 'BAC', 'ENSEA', 'INPHB', 'Concours'])
    paiement = ''.join(f'<span style="display:inline-block;padding:6px 10px;margin:0 5px 5px 0;border-radius:10px;border:1px solid #d7e1f2;font:800 13px Inter;color:#0f1f45">{x}</span>' for x in ['Wave', 'Orange Money', 'MTN MoMo', 'Moov Money'])
    return f"""
<section class="page" style="width:559px;height:794px;display:flex;flex-direction:column;padding:26px 30px 22px;background:linear-gradient(180deg,#fff 0%,#f4f8ff 100%)">
 <div style="display:flex;align-items:center;justify-content:space-between">
  <p class="d" style="font-weight:900;font-size:26px">Comment ça marche ?</p>
  <img src="{LOGO}" alt="" style="width:44px;height:44px;border-radius:50%">
 </div>
 {etapes}
 {bloc('Toutes les matières', matieres)}
 {bloc('Préparation aux examens et concours', examens + '<p style="font:500 13px Inter;color:#3c4a6b;margin-top:2px">Primaire au Supérieur · Systèmes ivoirien, technique, français, anglophone, franco-arabe</p>')}
 {bloc('Payez simplement, avec reçu', paiement + '<p style="font:500 13px/1.4 Inter;color:#3c4a6b">Facture chaque mois et reçu numéroté pour chaque paiement.</p>')}
 {bloc('Aussi sur KONE.EDUC', '<p style="font:500 14px/1.45 Inter;color:#26365c"><b style="color:#0f1f45">La boutique scolaire</b> : manuels, annales, fournitures. <b style="color:#0f1f45">Les cours en ligne</b> avec tableau blanc, sans rien installer.</p>')}
 <div style="margin-top:auto;padding:14px 18px;border-radius:18px;background:#0f1f45;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px">
  <div><p style="font:700 12px Inter;color:#ffb066;letter-spacing:.08em;text-transform:uppercase">Appel · WhatsApp</p><p class="d" style="font-weight:900;font-size:30px;line-height:1.05">{TEL}</p></div>
  <p class="d" style="font-weight:900;font-size:19px;text-align:right;line-height:1.2">www.kone-educ.com<br><span style="font:600 12px Inter;color:#dbe6ff">Abidjan et toute la Côte d’Ivoire</span></p>
 </div>
</section>"""


def planche(face):
    """Deux prospectus A5 sur une feuille A4 paysage (1123 × 794 px), traits de coupe au centre."""
    inner = face().replace('class="page', 'class="pp', 1)
    return f"""
<section class="page" style="width:1123px;height:794px;display:flex;background:#fff">
 <div style="flex:none;width:561.5px;display:flex;justify-content:center">{inner}</div>
 <div style="flex:none;width:561.5px;display:flex;justify-content:center;border-left:1px dashed #9aa6c2">{inner}</div>
</section>"""


# ---------------------------------------------------------------------------
# 3. Recrutement des enseignants
# ---------------------------------------------------------------------------
AVANTAGES = [('📍', 'Des élèves près de chez vous', 'selon vos quartiers'),
             ('🗓️', 'Vous choisissez vos jours', 'et vos horaires'),
             ('💸', 'Paiement chaque mois', 'par mobile money'),
             ('💻', 'À domicile ou en ligne', 'tableau blanc inclus'),
             ('🏅', 'Badges et classement', 'votre sérieux mis en avant'),
             ('📈', 'Préparation aux examens', 'CEPE, BEPC, BAC, concours')]


def recrutement(languettes):
    H = 1123
    zone = H - (205 if languettes else 0)
    cartes = ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:#fff;box-shadow:0 8px 20px rgba(120,40,0,.18);text-align:left"><span style="flex:none;font-size:30px">{i}</span><span><b style="display:block;font:800 18px/1.2 Inter;color:#0f1f45">{a}</b><span style="font:600 14px Inter;color:#4a5878">{b}</span></span></div>' for i, a, b in AVANTAGES)
    matieres = ' · '.join(['Maths', 'Français', 'Anglais', 'Physique-chimie', 'SVT', 'Philosophie', 'Langues', 'et plus'])
    return f"""
<section class="page orange" style="width:794px;height:{H}px">
 <div style="height:{zone}px;display:flex;flex-direction:column;align-items:center;padding:38px 46px 28px;text-align:center">
  <div class="logo"><img src="{LOGO}" alt=""><b>KONE<i>.EDUC</i></b></div>
  <p class="d" style="margin-top:{18 if languettes else 26}px;display:inline-block;padding:8px 26px;border-radius:999px;background:#0f1f45;color:#fff;font-weight:900;font-size:30px;letter-spacing:.06em">ON RECRUTE</p>
  <h1 class="d" style="margin-top:10px;font-weight:900;font-size:{96 if languettes else 104}px;line-height:.95;color:#0f1f45">ENSEIGNANTS</h1>
  <p class="d" style="margin-top:8px;font-weight:800;font-size:{27 if languettes else 30}px;color:#0f1f45">Abidjan et toute la Côte d’Ivoire</p>
  <div style="margin-top:{16 if languettes else 22}px;width:100%;padding:14px 18px;border-radius:22px;background:#0f1f45;color:#fff">
   <p style="font:800 20px Inter">{matieres}</p>
   <p style="margin-top:6px;font:600 17px Inter;color:#ffcf9e">Primaire · Collège · Lycée · Supérieur — du Bac au Doctorat, débutants acceptés</p>
  </div>
  <div style="margin-top:{14 if languettes else 20}px;display:grid;grid-template-columns:1fr 1fr;gap:{10 if languettes else 12}px;width:100%">{cartes}</div>
  <div style="margin-top:auto;width:100%;display:flex;align-items:center;gap:20px;padding:16px 18px 16px 26px;border-radius:24px;background:#fff;color:#0f1f45;text-align:left;border:4px solid #0f1f45">
   <div style="flex:1">
    <p style="font:800 18px Inter">✍️ Postulez en 5 minutes sur</p>
    <p class="d" style="font-weight:900;font-size:{34 if languettes else 37}px;line-height:1.1;white-space:nowrap">kone-educ.com<span style="color:#fa7518">/recrutement</span></p>
    <p style="font:800 22px Inter;margin-top:4px">📞 {TEL} <span style="font:600 15px Inter;color:#4a5878">· WhatsApp</span></p>
    <p style="font:600 14px Inter;color:#4a5878;margin-top:4px">Prévoir : pièce d’identité, diplôme, photo. Chaque dossier est vérifié.</p>
   </div>
   <div style="flex:none;width:{140 if languettes else 156}px;height:{140 if languettes else 156}px">{QR_RECRUT}</div>
  </div>
 </div>
 {tabs(205, 'Recrutement', TEL, 'kone-educ.com/recrutement') if languettes else ''}
</section>"""


def recrutement_social():
    cartes = ''.join(f'<div style="display:flex;gap:16px;align-items:center;padding:18px 20px;border-radius:24px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);text-align:left"><span style="font-size:42px">{i}</span><span><b style="display:block;font:800 27px/1.2 Inter">{a}</b><span style="font:600 21px Inter;color:#ffcf9e">{b}</span></span></div>' for i, a, b in AVANTAGES)
    return f"""
<section class="page navy" style="width:1080px;height:1350px;display:flex;flex-direction:column;align-items:center;padding:60px 64px 54px;text-align:center">
 <div class="logo" style="transform:scale(1.25);transform-origin:top center"><img src="{LOGO}" alt=""><b>KONE<i>.EDUC</i></b></div>
 <p class="d" style="margin-top:46px;padding:10px 34px;border-radius:999px;background:#fa7518;font-weight:900;font-size:40px;letter-spacing:.06em">ON RECRUTE</p>
 <h1 class="d" style="margin-top:12px;font-weight:900;font-size:138px;line-height:.95">ENSEIGNANTS</h1>
 <p style="margin-top:14px;font:700 32px Inter;color:#dbe6ff">Toutes matières · Primaire au Supérieur · Côte d’Ivoire</p>
 <div style="margin-top:34px;display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%">{cartes}</div>
 <p style="margin-top:26px;font:800 22px Inter;letter-spacing:.14em;text-transform:uppercase;color:#ffb066">Matières recherchées</p>
 <div style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px">{''.join(f'<span class="chip" style="background:#fa7518;color:#fff;font-size:22px;padding:7px 16px">{x}</span>' for x in ['Maths', 'Français', 'Anglais', 'Physique-chimie', 'SVT', 'Philosophie', 'Histoire-géo', 'Espagnol', 'Allemand', 'Arabe', 'Informatique', 'Comptabilité'])}</div>
 <div style="margin-top:auto;width:100%;display:flex;align-items:center;gap:28px;padding:22px 26px 22px 34px;border-radius:32px;background:#fff;color:#0f1f45;text-align:left">
  <div style="flex:1"><p style="font:800 26px Inter">Postulez sur</p><p class="d" style="font-weight:900;font-size:50px;line-height:1.08;white-space:nowrap">kone-educ.com<span style="color:#fa7518">/recrutement</span></p><p style="font:800 30px Inter;margin-top:6px">📞 {TEL} · WhatsApp</p></div>
  <div style="flex:none;width:190px;height:190px">{QR_RECRUT}</div>
 </div>
</section>"""


def doc(*pages):
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>' + CSS + '.pp{position:relative;overflow:hidden}</style></head><body>' + ''.join(pages) + '</body></html>'


# nom → (html, format PDF ou None, échelle, png ?)
TRAVAUX = [
    ('KONE-EDUC-affiche-site-A4', doc(affiche_site(True)), 'A4', 1, True),
    ('KONE-EDUC-affiche-site-A3', doc(affiche_site(True)), 'A3', 1.4142, False),
    ('KONE-EDUC-affiche-site-sans-languettes-A4', doc(affiche_site(False)), 'A4', 1, True),
    ('KONE-EDUC-affiche-site-sans-languettes-A3', doc(affiche_site(False)), 'A3', 1.4142, False),
    ('KONE-EDUC-prospectus-A5-recto-verso', doc(prospectus_recto(), prospectus_verso()), 'A5', 1, True),
    ('KONE-EDUC-prospectus-2-par-feuille-A4', doc(planche(prospectus_recto), planche(prospectus_verso)), 'A4-paysage', 1, False),
    ('KONE-EDUC-recrutement-enseignants-A4', doc(recrutement(True)), 'A4', 1, True),
    ('KONE-EDUC-recrutement-enseignants-A3', doc(recrutement(True)), 'A3', 1.4142, False),
    ('KONE-EDUC-recrutement-enseignants-sans-languettes-A4', doc(recrutement(False)), 'A4', 1, True),
    ('KONE-EDUC-recrutement-enseignants-sans-languettes-A3', doc(recrutement(False)), 'A3', 1.4142, False),
    ('KONE-EDUC-recrutement-reseaux-sociaux-1080x1350', doc(recrutement_social()), None, 1, True),
]

RENDU = r"""
const { chromium } = require(process.env.PW || 'playwright');
const jobs = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const j of jobs) {
    const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.png ? 2 : 1 });
    await p.goto('file://' + j.html); await p.evaluate(() => document.fonts.ready);
    if (j.pdf) {
      const o = { path: j.out + '.pdf', printBackground: true, scale: j.scale, preferCSSPageSize: false, margin: { top: 0, right: 0, bottom: 0, left: 0 } };
      if (j.pdf === 'A4-paysage') { o.format = 'A4'; o.landscape = true; } else o.format = j.pdf;
      await p.pdf(o);
    }
    if (j.png) await p.screenshot({ path: j.out + (j.pdf ? '-apercu' : '') + '.png', clip: { x: 0, y: 0, width: j.w, height: j.h } });
    await p.close();
  }
  await b.close();
})();
"""

TAILLES = {'A4': (794, 1123), 'A3': (794, 1123), 'A5': (559, 794), 'A4-paysage': (1123, 794), None: (1080, 1350)}

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(tempfile.mkdtemp())
    jobs = []
    for nom, html, fmt, scale, png in TRAVAUX:
        f = tmp / (nom + '.html'); f.write_text(html, encoding='utf-8')
        w, h = TAILLES[fmt]
        jobs.append({'html': str(f), 'out': str(OUT / nom), 'pdf': fmt, 'scale': scale, 'png': png, 'w': w, 'h': h})
    (tmp / 'jobs.json').write_text(json.dumps(jobs))
    (tmp / 'rendu.js').write_text(RENDU)
    env = dict(os.environ)
    if 'PW' not in env:
        try:
            env['PW'] = subprocess.check_output(['npm', 'root', '-g'], text=True).strip() + '/playwright'
        except Exception:
            pass
    env.setdefault('CHROMIUM', '/opt/pw-browsers/chromium')
    subprocess.check_call(['node', str(tmp / 'rendu.js'), str(tmp / 'jobs.json')], env=env)
    print('Supports écrits dans', OUT)
