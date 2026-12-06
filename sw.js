// Changer ce numéro à chaque mise à jour importante force le rechargement de tous les fichiers.
const CACHE_NAME = 'ecm-v30';
const ASSETS = [
  './',
  './index.html',
  './data.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './epreuves-3e.js',
  './epreuves-4e.js',
  './epreuves-5e.js',
  './epreuves-6e.js',
  './epreuves.js',
  './tirages.js',
  './lib/docx.umd.js',
  './lib/html2canvas.min.js',
  './lib/jspdf.umd.min.js',
  './images/3e_lecon1.png',
  './images/3e_lecon10.png',
  './images/3e_lecon11.png',
  './images/3e_lecon2.png',
  './images/3e_lecon5.png',
  './images/3e_lecon7.png',
  './images/3e_lecon8.png',
  './images/3e_lecon9.png',
  './images/3e_meteo_togo.jpg',
  './images/3e_pyramide_normes.jpg',
  './images/3e_vote_elections.jpg',
  './images/4e_classification_drogues.jpg',
  './images/4e_lecon1.png',
  './images/4e_lecon10.png',
  './images/4e_lecon11.png',
  './images/4e_lecon13.png',
  './images/4e_lecon14.png',
  './images/4e_lecon2.png',
  './images/4e_lecon3.png',
  './images/4e_lecon4.png',
  './images/4e_lecon6.png',
  './images/4e_lecon7.png',
  './images/4e_lecon8.png',
  './images/4e_lecon9.png',
  './images/4e_mlk_discours.jpg',
  './images/4e_mlk_portrait.jpg',
  './images/4e_partis_politiques.jpg',
  './images/5e_armoiries.jpg',
  './images/5e_drapeau.jpg',
  './images/5e_lecon1.png',
  './images/5e_lecon11.png',
  './images/5e_lecon13.png',
  './images/5e_lecon15.png',
  './images/5e_lecon2.png',
  './images/5e_lecon3.png',
  './images/5e_lecon4.png',
  './images/5e_lecon5.png',
  './images/5e_lecon6.png',
  './images/5e_lecon7.png',
  './images/5e_lecon8.png',
  './images/5e_lecon9.png',
  './images/5e_pollution_auto.jpg',
  './images/5e_types_violence.jpg',
  './images/6e_croquis_l1.png',
  './images/6e_croquis_l10.png',
  './images/6e_croquis_l11.png',
  './images/6e_croquis_l12.png',
  './images/6e_croquis_l13.png',
  './images/6e_croquis_l14.png',
  './images/6e_croquis_l15.png',
  './images/6e_croquis_l16.png',
  './images/6e_croquis_l17.png',
  './images/6e_croquis_l2.png',
  './images/6e_croquis_l3.png',
  './images/6e_croquis_l4.png',
  './images/6e_croquis_l6.png',
  './images/6e_croquis_l7.png',
  './images/6e_croquis_l8.png',
  './images/6e_croquis_l9.png',
  './images/6e_lecon5.png',
  './images/ep_3e_l11_ruines_agbodrafo.jpg',
  './images/ep_3e_l3_monument_independance.jpg',
  './images/ep_3e_l5_marche_hedzranawoe.jpg',
  './images/ep_4e_enfant_filature.jpg',
  './images/ep_4e_l13_fazao.jpg',
  './images/ep_4e_l15_civil_rights_act.jpg',
  './images/ep_4e_l15_marche_washington.jpg',
  './images/ep_4e_l1_formulaire_electeur.jpg',
  './images/ep_4e_l2_affiche_election.jpg',
  './images/ep_4e_l3_mairie_atakpame.jpg',
  './images/ep_4e_l5_assemblee.jpg',
  './images/ep_4e_l7_maison_esclaves.jpg',
  './images/ep_4e_l9_eleves_lampadaire.jpg',
  './images/ep_4e_marche_selma_1965.jpg',
  './images/ep_4e_navire_negrier_1789.jpg',
  './images/ep_4e_rosa_parks_1956.jpg',
  './images/ep_4e_salle_attente_segregation.jpg',
  './images/ep_5e_l10_armoiries.jpg',
  './images/ep_5e_l10_assemblee.jpg',
  './images/ep_5e_l11_cathedrale.jpg',
  './images/ep_5e_l11_mosquee.jpg',
  './images/ep_5e_l15_reboisement.jpg',
  './images/ep_5e_l2_depotoir.jpg',
  './images/ep_5e_l3_boulevard.jpg',
  './images/ep_5e_l5_passage_pieton.jpg',
  './images/ep_5e_l6_ceg_kara.jpg',
  './images/ep_5e_l8_mairie.jpg',
  './images/ep_6e_l10_college.jpg',
  './images/ep_6e_l12_colombe.jpg',
  './images/ep_6e_l12_guerre.jpg',
  './images/ep_6e_l13_tournoi.jpg',
  './images/ep_6e_l14_grenier.jpg',
  './images/ep_6e_l14_poissons_fumes.jpg',
  './images/ep_6e_l15_lavage_mains.jpg',
  './images/ep_6e_l16_caniveau_bouche.jpg',
  './images/ep_6e_l16_curage.jpg',
  './images/ep_6e_l17_jardin.jpg',
  './images/ep_6e_l17_parterres_gazon.jpg',
  './images/ep_6e_l1_salut_aines.jpg',
  './images/ep_6e_l2_poignee_main.jpg',
  './images/ep_6e_l3_pese_personne.jpg',
  './images/ep_6e_l3_toise.jpg',
  './images/ep_6e_l4_football.jpg',
  './images/ep_6e_l4_legumes.jpg',
  './images/ep_6e_l6_grand_mere.jpg',
  './images/ep_6e_l6_pere_mere_enfant.jpg',
  './images/ep_6e_l7_taches.jpg',
  './images/ep_6e_l8_maison_banco.jpg',
  './images/ep_6e_l8_maison_notse.jpg',
  './images/ep_6e_l9_cuisine.jpg',
  './images/ep_6e_plan_maison.png',
  './images/int_3e_bureau_de_vote.jpg',
  './images/int_3e_quartier_inonde_lome.jpg',
  './images/int_3e_rue_inondee_lome.jpg',
  './images/int_4e_civil_rights_act_1964.jpg',
  './images/int_4e_dudh_eleanor_roosevelt.jpg',
  './images/int_4e_mlk_washington_1963.jpg',
  './images/int_5e_drapeau_togo.png',
  './images/int_5e_ordures_brulees.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// On n'efface que les anciennes copies de l'ECM : l'appli HG (et d'autres) sont à la même adresse
// (florelramirez700-code.github.io) et partagent les mêmes caches ; tout effacer supprimait leur copie hors ligne.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('ecm-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Réseau d'abord : avec une connexion, on reçoit toujours la dernière version des
// fiches (et on met la copie hors ligne à jour) ; sans connexion, on sert la copie.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    // cache: 'no-cache' : on revérifie toujours auprès de GitHub (qui demande sinon de garder
    // les fichiers 10 minutes), pour que les mises à jour arrivent tout de suite.
    fetch(event.request, { cache: 'no-cache' }).then(response => {
      if (response && response.status === 200 && response.type === 'basic') {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
      }
      return response;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
