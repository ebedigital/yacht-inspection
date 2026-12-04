/* Combined Yachting: mobile menu contains Dashboard, Weekly, Monthly, Logout only.
   Original functional buttons remain in the HTML; they are hidden from the mobile menu,
   not deleted. The original logout handler remains attached to #cyCloudLogout. */
(() => {
  'use strict';
  const styleId='cy-final-clean-menu-style';
  if (!document.getElementById(styleId)) {
    const s=document.createElement('style');s.id=styleId;
    s.textContent=`
      #cyUnifiedNavigation { display:none!important; }
      @media print {
        #cyUnifiedNavigation,#cyNextCloudPanel,#cy-mobile-logout { display:none!important; }
      }
      @media(max-width:767px) {
        header .cy-user-bar #cyCloudLogout { display:none!important; }
        header .cy-toolbar .actions > :not(.cy-navigation-menu-link):not(#cy-mobile-logout) { display:none!important; }
        header .cy-toolbar .actions > .cy-navigation-menu-link,
        header .cy-toolbar .actions > #cy-mobile-logout {
          display:flex!important;align-items:center!important;justify-content:center!important;
          width:100%!important;min-height:44px!important;box-sizing:border-box!important;
          white-space:normal!important;
        }
        header .cy-toolbar .actions > #cy-mobile-logout {border:1px solid #c33f4b!important;color:#ffc2c7!important;background:#2d202c!important;border-radius:9px!important;font-weight:700!important;}
      }
      @media(min-width:768px){#cy-mobile-logout{display:none!important}}
    `;
    document.head.append(s);
  }
  function setup(){
    const actions=document.querySelector('header .cy-toolbar .actions');
    if(!actions)return false;
    const navigation=[['Dashboard','./index.html'],['Weekly','./weekly.html'],['Monthly','./monthly.html']];
    for(const [label,href] of navigation){
      let link=[...actions.querySelectorAll('a')].find(a=>{
        try{return new URL(a.getAttribute('href'),location.href).pathname===new URL(href,location.href).pathname;}catch{return false;}
      });
      if(!link){link=document.createElement('a');link.href=href;link.textContent=label;actions.append(link);}
      link.classList.add('cy-navigation-menu-link');
    }
    document.getElementById('cyUnifiedNavigation')?.remove();
    if(!document.getElementById('cy-mobile-logout')){
      const logout=document.createElement('button');logout.id='cy-mobile-logout';logout.type='button';logout.textContent='Logout';
      logout.addEventListener('click',()=>{
        const original=document.getElementById('cyCloudLogout');
        if(original)original.click();else alert('Logout is not ready. Please try again.');
      });
      actions.append(logout);
    }
    return true;
  }
  const start=()=>{
    if(setup())return;
    let tries=0;const timer=setInterval(()=>{if(setup()||++tries>90)clearInterval(timer);},150);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
