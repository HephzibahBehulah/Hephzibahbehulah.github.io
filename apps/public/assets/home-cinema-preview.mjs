// Opt-in local design preview; original homepage HTML remains unchanged.
const layer=document.createElement('div');layer.className='home-cinema-layer';layer.setAttribute('aria-hidden','true');
const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;video.poster='/assets/entrance/city-aerial.jpg';video.src='/assets/entrance/city-wide.mp4';layer.append(video);document.body.prepend(layer);document.body.classList.add('home-cinema-preview');
const controls=document.createElement('details');controls.className='home-cinema-controls';controls.innerHTML='<summary aria-label="Background scene settings" title="Background scene settings">◈</summary><label>Background scene <select><option value="city-wide">Chicago skyline</option><option value="city-night">Night city</option><option value="nature-bay">Turquoise bay</option></select></label><button type="button">Pause background</button>';
document.body.append(controls);let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;const button=controls.querySelector('button');function sync(){document.body.classList.toggle('home-cinema-motion-paused',paused||document.hidden);button.textContent=paused?'Resume background':'Pause background';button.setAttribute('aria-pressed',String(paused));if(paused||document.hidden)video.pause();else video.play().then(()=>layer.classList.remove('fallback')).catch(e=>{if(e.name!=='AbortError')layer.classList.add('fallback')})}button.addEventListener('click',()=>{paused=!paused;sync()});controls.querySelector('select').addEventListener('change',e=>{video.src='/assets/entrance/'+e.target.value+'.mp4';sync()});document.addEventListener('visibilitychange',sync);sync();

video.addEventListener('playing',()=>layer.classList.remove('fallback'));

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{paused=e.matches;sync()});
// Animate only visible surfaces; all existing content and hit targets stay intact.
const livingCards=document.querySelectorAll('.home-main article,.home-main .home-section,.home-main .home-capability,.home-main .home-brand-card,.home-main .ai-card,.home-main .os-panel');
const visibility=new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('is-in-view',entry.isIntersecting)},{threshold:.03});
for(const [i,card]of livingCards.entries()){card.classList.add('home-living-card');card.style.setProperty('--living-delay',`${-(i%6)*2}s`);visibility.observe(card)}
const tree=document.querySelector('.home-network');if(tree)visibility.observe(tree);
