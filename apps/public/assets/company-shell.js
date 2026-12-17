import('/assets/company-footer.mjs');
(()=>{
 const header=document.querySelector('.cinema-header'),menu=header?.querySelector('#public-menu'),utilities=header?.querySelector('.cinema-utilities');if(!menu||!utilities)return;
 const language=utilities.querySelector('.site-language'),account=utilities.querySelector('.account-indicator'),theme=utilities.querySelector('.site-theme');
 const settings=document.createElement('div');settings.className='home-menu-settings';menu.append(settings);
 const mobile=matchMedia('(max-width:970px)');
 function place(){if(mobile.matches){settings.append(language,account);settings.hidden=false;}else{utilities.insertBefore(language,theme);utilities.insertBefore(account,theme);settings.hidden=true;}}
 mobile.addEventListener('change',place);place();
 for(const a of document.querySelectorAll('#public-menu nav a,.footer-links a'))if(new URL(a.href).pathname===location.pathname&&!a.hash)a.setAttribute('aria-current','page');
})();
