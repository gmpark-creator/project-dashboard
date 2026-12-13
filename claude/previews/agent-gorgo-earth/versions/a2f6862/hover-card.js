// 장소·선박 위에 마우스를 올리면 뜨는 상세 카드(박사 지시 2·4, 2026-11-10).
// 내용: {badge(번호 등 큰 글자), title, sub, preview:{src,alt}, desc, facts:[[라벨,값]], works:[업무], tag, accent}
// attachHover(el, ()=>content) 로 요소에 붙인다. 터치에는 호버가 없으므로 마우스·펜·키보드 포커스에서만 보인다.
const CSS_ID='hover-card-css';
let card=null,current=null,hideTimer=0;
function ensure(){
  if(!document.getElementById(CSS_ID)){
    const l=document.createElement('link');l.id=CSS_ID;l.rel='stylesheet';l.href='hover-card.css';
    l.addEventListener('load',()=>{if(current)moveHoverCard(current);},{once:true});document.head.append(l);
  }
  if(card)return card;card=document.createElement('aside');card.id='hover-card';card.setAttribute('role','tooltip');card.hidden=true;document.body.append(card);return card;
}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
function paint(c){
  card.replaceChildren();card.style.setProperty('--hc-accent',c.accent||'#2f6f58');card.dataset.kind=c.kind||'place';
  const head=el('div','hc-head');if(c.badge!=null&&c.badge!=='')head.append(el('b','hc-badge',String(c.badge)));
  const t=el('div','hc-titles');t.append(el('strong','hc-title',c.title||''));if(c.sub)t.append(el('small','hc-sub',c.sub));head.append(t);card.append(head);
  if(c.preview){
    const preview=el('img','hc-preview');preview.alt=c.preview.alt;
    preview.addEventListener('error',()=>{preview.remove();if(current)moveHoverCard(current);},{once:true});
    preview.src=c.preview.src;card.append(preview);
  }
  if(c.tag)card.append(el('div','hc-tag',c.tag));
  if(c.desc)card.append(el('p','hc-desc',c.desc));
  if(c.facts?.length){const dl=el('dl','hc-facts');for(const [k,v] of c.facts){if(v==null||v==='')continue;dl.append(el('dt',null,k),el('dd',null,v));}card.append(dl);}
  if(c.works?.length){card.append(el('div','hc-works-title','안에서 하는 업무'));const ul=el('ul','hc-works');for(const w of c.works)ul.append(el('li',null,w));card.append(ul);}
}
function place(rect){
  const pad=12,w=card.offsetWidth,h=card.offsetHeight,W=innerWidth,H=innerHeight;
  let x=rect.right+14,y=rect.top+rect.height/2-h/2;
  if(x+w>W-pad)x=rect.left-w-14;            // 오른쪽에 자리가 없으면 왼쪽
  if(x<pad){x=Math.min(Math.max(pad,rect.left+rect.width/2-w/2),W-w-pad);y=rect.bottom+12;if(y+h>H-pad)y=rect.top-h-12;} // 좌우 모두 좁으면(모바일) 위·아래
  card.style.left=Math.round(Math.max(pad,x))+'px';card.style.top=Math.round(Math.min(Math.max(pad,y),H-h-pad))+'px';
}
export function showHoverCard(anchor,content){
  ensure();clearTimeout(hideTimer);current=anchor;paint(content);card.hidden=false;card.classList.remove('on');
  place(anchor.getBoundingClientRect());requestAnimationFrame(()=>card.classList.add('on'));
}
export function hideHoverCard(anchor){
  if(!card||(anchor&&anchor!==current))return;
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(anchor&&anchor!==current)return;card.classList.remove('on');card.hidden=true;current=null;},60);
}
export function moveHoverCard(anchor){if(card&&!card.hidden&&anchor===current)place(anchor.getBoundingClientRect());}
// anchorOf: 카드를 붙일 기준 요소(기본은 node 자신). 선박 표지처럼 눈에 안 보이는 이름표까지 node에 들어 있을 때 쓴다.
export function attachHover(node,getContent,anchorOf){
  if(node.__hover)return;node.__hover=true;const anchor=()=>anchorOf?.()||node;
  const on=e=>{if(e.pointerType==='touch')return;const c=getContent();if(c)showHoverCard(anchor(),c);};
  node.addEventListener('pointerenter',on);node.addEventListener('pointerleave',()=>hideHoverCard(anchor()));
  node.addEventListener('focus',()=>{const c=getContent();if(c)showHoverCard(anchor(),c);});node.addEventListener('blur',()=>hideHoverCard(anchor()));
  const close=()=>hideHoverCard(anchor());
  node.addEventListener('pointerdown',close);node.addEventListener('click',close);
}
