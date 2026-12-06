/* ============ « MES TIRAGES » : garder, rouvrir et ne pas répéter les épreuves tirées ============
   Commun aux applis ECM, HG et Français (même fichier dans les trois ; source : Applis-Griot-Boussole/commun/tirages.js).
   Chaque appli décrit son générateur dans TIRAGES_APPLI, à la fin de son epreuves.js :
     app            'ecm' | 'hg' | 'fr' (nom de la mémoire : tirages_<app>)
     render, tirer, retirer   noms des fonctions du générateur (elles sont enveloppées ici)
     vue()          l'élément qui contient le générateur
     courant()      { e, lv, cfg } : l'épreuve affichée, son niveau, ses réglages (type, trimestre, durée…)
     ouvrir(t)      remet un tirage gardé (niveau, réglages, épreuve) SANS réafficher : tirages.js réaffiche
     niveau()       niveau affiché (pour ne montrer que ses tirages)
     cles(e)        clés des situations / questions / textes utilisés par une épreuve
     filtrer(deja, lv)  retire de la réserve ce qui est dans « deja » ; renvoie une fonction qui la remet
     manques(e)     parties restées vides après un tirage filtré (on les retire alors dans toute la réserve)
     relier(e)      après réouverture, remplace les copies par les objets de la réserve (pour « Autre … »)
     resume(t)      une ligne de description ; nomParDefaut(c) ; quoiEviter (texte de la case)
     classes        { principal, leger, note, actions } : classes CSS des boutons de l'appli
     message(txt)   petit message en bas de l'écran
   Tout est gardé sur ce téléphone (localStorage) ; « Exporter » en fait un fichier, « Importer » le remet. */
(function () {
  const A = window.TIRAGES_APPLI;
  if (!A) return;
  const CLE = 'tirages_' + A.app, CLE_EVITER = 'tirages_eviter_' + A.app;
  const C = A.classes;
  let ouvert = null, ouvertEmpreinte = null; // tirage rouvert, tant qu'on ne le modifie pas

  const lire = () => { try { const l = JSON.parse(localStorage.getItem(CLE)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const ecrire = l => {
    try { localStorage.setItem(CLE, JSON.stringify(l)); return true; }
    catch (e) { A.message('La mémoire du téléphone est pleine : exporte tes tirages, puis supprime les plus anciens.'); return false; }
  };
  const eviter = () => { try { return localStorage.getItem(CLE_EVITER) !== 'non'; } catch (e) { return true; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copie = o => JSON.parse(JSON.stringify(o));
  const empreinte = e => { try { return JSON.stringify(e); } catch (x) { return ''; } };
  const dateCourte = t => new Date(t).toLocaleDateString('fr-FR');
  const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Ce qui a déjà été gardé pour ce niveau (sauf le tirage rouvert lui-même)
  function dejaUtilise(lv) {
    const s = new Set();
    lire().forEach(t => { if (t.lv === lv && t.id !== ouvert) (A.cles(t.e) || []).forEach(k => s.add(k)); });
    return s;
  }

  // ---------- Tirage : on évite d'abord ce qui est déjà dans « Mes tirages » ----------
  function avecFiltre(fn, lv, args) {
    if (!eviter()) return fn.apply(null, args);
    const deja = dejaUtilise(lv);
    if (!deja.size) return fn.apply(null, args);
    const remettre = A.filtrer(deja, lv);
    let r;
    try { r = fn.apply(null, args); } finally { remettre(); }
    // une partie restée vide (tout avait déjà été tiré) : on la retire dans toute la réserve
    const c = A.courant();
    if (c.e) {
      const vise = args[0];
      const manque = A.manques(c.e).filter(p => !vise || p === vise);
      if (manque.length) {
        manque.forEach(p => origRetirer(p));
        const reste = A.manques(A.courant().e);
        if (manque.some(p => !reste.includes(p))) A.message('Tout avait déjà été tiré : une partie de ce sujet reprend un de tes tirages gardés.');
      }
    }
    return r;
  }
  const origTirer = window[A.tirer], origRetirer = window[A.retirer], origRender = window[A.render];
  window[A.tirer] = function () { ouvert = null; return avecFiltre(origTirer, A.niveau(), arguments); };
  window[A.retirer] = function (partie) { const c = A.courant(); return avecFiltre(origRetirer, c.lv || A.niveau(), [partie]); };
  window[A.render] = function () { const r = origRender.apply(this, arguments); try { apresRendu(); } catch (e) { console.error(e); } return r; };

  // ---------- Affichage ----------
  const style = document.createElement('style');
  style.textContent = `
    .tir-item{border:1px solid #E3DED0;border-radius:10px;padding:10px 12px;margin-top:8px;background:#fff}
    .tir-nom{font-weight:700}
    .tir-infos{font-size:12.5px;color:#6b6b6b;margin-top:2px;line-height:1.5}
    .tir-donnee{font-size:12.5px;color:#2f6b3a;font-weight:600;margin-top:2px}
    .tir-item .tir-boutons{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
    .tir-item .tir-boutons button{padding:6px 10px;font-size:13px}
    .tir-ouvert{border-color:#2f6b3a;box-shadow:0 0 0 2px rgba(47,107,58,.15)}
    .tir-garde{display:inline-block;font-size:13px;color:#2f6b3a;font-weight:700;padding:8px 0}
    .tir-case{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:4px 0 6px}
    .tir-case input{margin-top:3px}`;
  document.head.appendChild(style);

  function apresRendu() {
    const vue = A.vue(); if (!vue) return;
    const c = A.courant();
    if (ouvert && c.e && empreinte(c.e) !== ouvertEmpreinte) ouvert = null; // modifié : ce n'est plus le tirage gardé
    const liste = lire();

    // Bouton « Garder ce tirage » dans la carte du sujet
    const feuille = vue.querySelector('.ep-feuille');
    const carte = feuille && feuille.closest('.card');
    if (carte && c.e) {
      const zone = document.createElement('div');
      zone.className = C.actions;
      const t = ouvert && liste.find(x => x.id === ouvert);
      zone.innerHTML = t
        ? `<span class="tir-garde">✓ Gardé dans « Mes tirages » : ${esc(t.nom)}</span>`
        : `<button class="${C.principal}" data-tir="garder">💾 Garder ce tirage</button>`;
      const titre = carte.querySelector('h3');
      titre ? titre.insertAdjacentElement('afterend', zone) : carte.prepend(zone);
      const b = zone.querySelector('[data-tir=garder]');
      if (b) b.onclick = garder;
    }

    // Carte « Mes tirages »
    const lv = A.niveau();
    const ici = liste.filter(t => t.lv === lv).sort((a, b) => b.cree - a.cree);
    const autres = liste.length - ici.length;
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<h3>Mes tirages${A.app === 'fr' ? '' : ' — ' + esc(lv)}</h3>
      <p class="${C.note}">Les épreuves gardées restent sur ce téléphone : tu peux les rouvrir telles quelles, retélécharger le sujet et le corrigé, et noter quand tu les as données.</p>
      <label class="tir-case"><input type="checkbox" data-tir="eviter" ${eviter() ? 'checked' : ''}><span>Aux prochains tirages, éviter ${esc(A.quoiEviter)} de mes tirages gardés</span></label>
      ${ici.length ? '' : `<p class="${C.note}">Aucun tirage gardé${A.app === 'fr' ? '' : ' pour la ' + esc(lv)} pour l'instant. Tire une épreuve, puis touche « 💾 Garder ce tirage ».</p>`}
      <div data-tir="liste"></div>
      ${autres ? `<p class="${C.note}">${autres} autre${autres > 1 ? 's' : ''} tirage${autres > 1 ? 's' : ''} gardé${autres > 1 ? 's' : ''} dans les autres niveaux.</p>` : ''}
      <div class="${C.actions}"><button class="${C.leger}" data-tir="exporter">⬇ Exporter mes tirages</button><button class="${C.leger}" data-tir="importer">⬆ Importer</button></div>
      <input type="file" accept=".json,application/json" data-tir="fichier" hidden>`;
    const zl = div.querySelector('[data-tir=liste]');
    ici.forEach(t => {
      const it = document.createElement('div');
      it.className = 'tir-item' + (t.id === ouvert ? ' tir-ouvert' : '');
      it.innerHTML = `<div class="tir-nom">${esc(t.nom)}</div>
        <div class="tir-infos">${esc(A.resume(t))} · gardé le ${dateCourte(t.cree)}</div>
        ${t.donnee ? `<div class="tir-donnee">Donnée : ${esc(t.donnee)}</div>` : ''}
        <div class="tir-boutons">
          <button class="${C.principal}" data-a="ouvrir">Ouvrir</button>
          <button class="${C.leger}" data-a="donnee">${t.donnee ? 'Changer « donnée »' : 'Noter « donnée »'}</button>
          <button class="${C.leger}" data-a="renommer">Renommer</button>
          <button class="${C.leger}" data-a="supprimer">Supprimer</button>
        </div>`;
      it.querySelector('[data-a=ouvrir]').onclick = () => rouvrir(t.id);
      it.querySelector('[data-a=donnee]').onclick = () => {
        const v = prompt('Quand et dans quelle classe as-tu donné cette épreuve ?\n(ex. : le 12/12 en 5e A)', t.donnee || '');
        if (v !== null) maj(t.id, { donnee: v.trim() });
      };
      it.querySelector('[data-a=renommer]').onclick = () => {
        const v = prompt('Nouveau nom :', t.nom);
        if (v && v.trim()) maj(t.id, { nom: v.trim().slice(0, 80) });
      };
      it.querySelector('[data-a=supprimer]').onclick = () => {
        if (!confirm('Supprimer « ' + t.nom + ' » de tes tirages ?\nCela ne peut pas être annulé (sauf si tu as exporté tes tirages).')) return;
        ecrire(lire().filter(x => x.id !== t.id));
        if (ouvert === t.id) ouvert = null;
        origRender();
        apresRendu();
      };
      zl.appendChild(it);
    });
    div.querySelector('[data-tir=eviter]').onchange = ev => { try { localStorage.setItem(CLE_EVITER, ev.target.checked ? 'oui' : 'non'); } catch (e) {} };
    div.querySelector('[data-tir=exporter]').onclick = exporter;
    const fichier = div.querySelector('[data-tir=fichier]');
    div.querySelector('[data-tir=importer]').onclick = () => fichier.click();
    fichier.onchange = () => { if (fichier.files[0]) importer(fichier.files[0]); };
    vue.appendChild(div);
  }

  function rafraichir() { origRender(); apresRendu(); }

  function garder() {
    const c = A.courant(); if (!c.e) return;
    const nom = prompt('Nom de ce tirage (ex. : DST n°1 – 5e A) :', A.nomParDefaut(c));
    if (nom === null) return;
    const t = { id: nouvelId(), nom: (nom.trim() || A.nomParDefaut(c)).slice(0, 80), cree: Date.now(), lv: c.lv, cfg: copie(c.cfg), donnee: '', e: copie(c.e) };
    const l = lire(); l.push(t);
    if (!ecrire(l)) return;
    ouvert = t.id; ouvertEmpreinte = empreinte(c.e);
    A.message('Tirage gardé dans « Mes tirages » ✓');
    rafraichir();
  }
  function maj(id, champs) {
    const l = lire(), t = l.find(x => x.id === id); if (!t) return;
    Object.assign(t, champs); ecrire(l); rafraichir();
  }
  function rouvrir(id) {
    const t = lire().find(x => x.id === id); if (!t) return;
    const e = copie(t.e);
    try { A.relier(e); } catch (x) {}
    ouvert = t.id; ouvertEmpreinte = empreinte(e);
    A.ouvrir(Object.assign({}, t, { e }));         // l'appli remet niveau, réglages et épreuve (sans réafficher)
    rafraichir();
    const vue = A.vue(), f = vue && vue.querySelector('.ep-feuille');
    if (f) f.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function exporter() {
    const l = lire();
    if (!l.length) { A.message('Aucun tirage à exporter'); return; }
    const blob = new Blob([JSON.stringify({ appli: A.app, exporte: new Date().toISOString(), tirages: l })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mes-tirages-' + A.app + '-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    A.message(l.length + ' tirage(s) exporté(s) (dossier Téléchargements) ✓');
  }
  function importer(f) {
    const r = new FileReader();
    r.onload = () => {
      let d;
      try { d = JSON.parse(r.result); } catch (e) { A.message('Ce fichier n\'est pas un fichier de tirages'); return; }
      const arr = Array.isArray(d) ? d : d && d.tirages;
      if (!Array.isArray(arr) || (d.appli && d.appli !== A.app)) { A.message('Ce fichier ne vient pas de cette appli'); return; }
      const l = lire(), ids = new Set(l.map(t => t.id));
      let n = 0;
      arr.forEach(t => { if (t && t.id && t.e && t.lv && !ids.has(t.id)) { l.push(t); ids.add(t.id); n++; } });
      if (ecrire(l)) { A.message(n + ' tirage(s) ajouté(s) ✓'); rafraichir(); }
    };
    r.readAsText(f);
  }
})();
