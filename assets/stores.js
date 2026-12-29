// Quel store pour cet appareil ? iPhone/iPad -> App Store, Android -> Google Play,
// ailleurs -> aucun : les liens gardent leur adresse (akikoi.fr/app, qui montre
// les deux badges). Aperçu : ?ios=1 ou ?android=1 simule l'appareil.
(function () {
  "use strict";
  var APP_STORE = "https://apps.apple.com/app/id6822337850";
  var PLAY = "https://play.google.com/store/apps/details?id=com.cyriltosi.objetspretes";

  var ua = navigator.userAgent || "";
  var q = location.search;
  // iPadOS se présente comme un Mac : on le reconnaît à l'écran tactile
  var ios = /[?&]ios=1(&|$)/.test(q) ||
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = !ios && (/[?&]android=1(&|$)/.test(q) || /Android/i.test(ua));

  // D'où vient le lien ? On ne transmet au store qu'une famille, prise dans cette
  // liste fermée : jamais le ?src= tel quel, jamais le fragment (#…), donc rien de
  // ce que la personne a saisi. Une famille large passe aussi plus vite le seuil
  // d'Apple (5 téléchargements par campagne avant d'afficher quoi que ce soit).
  var FAMILLES = [
    [/^partage/, "partage"],
    [/^crea/, "createurs"],
    [/^ig/, "instagram"],
    [/^fb/, "facebook"],
    [/^reddit/, "reddit"],
    [/^(yt|pin|tt|tiktok)/, "videos"],
    [/^seo/, "guides"],
    [/^(art|presse)/, "presse"],
    [/^asso/, "associations"],
    [/^(perso|linkedin|qvct|yoga|staps)/, "reseau"]
  ];
  // Jeton Apple des liens de campagne (App Store Connect > Analyses > Campagnes).
  // Le même pour les deux applis ; vide, le lien App Store reste nu.
  var APPLE_PT = "129609367";

  // Sans ?src= : les pages ouvertes depuis un message (/e, /o, /objets, /p) sont du partage
  var DEFAUT = /^\/(e|o|objets|p)(\/|$)/.test(location.pathname) ? "partage" : "site";

  function famille() {
    var m = /[?&]src=([\w.-]+)/.exec(q);
    var src = m ? m[1].toLowerCase() : "";
    for (var i = 0; i < FAMILLES.length; i++) if (FAMILLES[i][0].test(src)) return FAMILLES[i][1];
    if (src) return "autre";
    return DEFAUT;
  }
  var source = famille();
  var appStoreUrl = APPLE_PT
    ? APP_STORE.replace("/app/", "/app/apple-store/") + "?pt=" + APPLE_PT + "&ct=" + source + "&mt=8"
    : APP_STORE;
  var playUrl = PLAY + "&referrer=" +
    encodeURIComponent("utm_source=" + source + "&utm_medium=lien&utm_campaign=" + source);

  var store = window.AKIKOI_STORE = {
    appStore: APP_STORE,
    play: PLAY,
    platform: ios ? "ios" : android ? "android" : null,
    source: source,
    url: ios ? appStoreUrl : android ? playUrl : null
  };

  // Les liens d'installation (data-store-link) vont droit au store de l'appareil
  function apply() {
    // Les badges portent la source sur tous les appareils, chacun vers son store
    var badges = document.querySelectorAll("a.store-badge");
    for (var j = 0; j < badges.length; j++) {
      if (badges[j].href.indexOf("apps.apple.com") > -1) badges[j].href = appStoreUrl;
      else if (badges[j].href.indexOf("play.google.com") > -1) badges[j].href = playUrl;
    }
    if (!store.url) return;
    var links = document.querySelectorAll("a[data-store-link]");
    for (var i = 0; i < links.length; i++) links[i].href = store.url;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
})();
