/* P245 · antes de pintar: marca la página con el diseño «luz y vidrio» y recupera claro u oscuro. No toca la preferencia anterior (dp6.theme). */
(function(){var h=document.documentElement;window.__LUZ=true;h.setAttribute('data-theme','dark');try{if(localStorage.getItem('lz.claro')==='1')h.classList.add('lz-claro')}catch(e){}})();
