const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.24,.68,.23,1)';

export function enterMotion(element,{duration=260,distance=5,opacity=.65}={}) {
  if (!element?.animate || reducedMotion.matches) return;
  const id='odraz-enter';
  element.getAnimations().find(animation=>animation.id===id)?.cancel();
  element.animate([
    {opacity,transform:distance ? `translateY(${distance}px)` : 'none'},
    {opacity:1,transform:'none'}
  ],{id,duration,easing});
}

export function fillMotion(element,from,to) {
  if (!element?.animate || reducedMotion.matches || from===to) return;
  element.animate([
    {transform:`scaleX(${from})`},
    {transform:`scaleX(${to})`}
  ],{duration:350,easing});
}

export function setSegment(group,active) {
  if (!group) return;
  const buttons=[...group.querySelectorAll('button[aria-pressed]')];
  const index=buttons.indexOf(active);
  if (index<0) return;
  group.style.setProperty('--segment',index);
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===active)));
}
