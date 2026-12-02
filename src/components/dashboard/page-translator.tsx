import {useEffect} from 'react';
import {phrases} from '@/lib/locales/phrases';

const ATTRS=['placeholder','title','aria-label'] as const;
const originals=new WeakMap<Node,string>();
const attrOriginals=new WeakMap<Element,Record<string,string>>();

/** Translates exact-match fixed English UI sentences in the rendered page; user-entered values never match a fixed phrase key. */
export function translateText(lang:string,text:string):string|undefined{
  const key=text.trim();if(!key)return undefined;
  const hit=phrases[lang]?.[key];
  return hit?text.replace(key,hit):undefined;
}

function apply(lang:string,root:Node){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  for(let n:Node|null=root;n;n=walker.nextNode()){
    if(n.nodeType===Node.TEXT_NODE){
      const parent=n.parentElement;if(!parent||parent.closest('input,textarea,script,style,[contenteditable]'))continue;
      const current=n.nodeValue??'';
      const base=originals.get(n);
      const english=base!==undefined&&phrases[lang]?.[base.trim()]===current.trim()?base:(base!==undefined&&Object.values(phrases).some(p=>p[base.trim()]===current.trim())?base:current);
      originals.set(n,english);
      const next=lang==='en'?english:(translateText(lang,english)??english);
      if(next!==current)n.nodeValue=next;
    }else if(n instanceof Element){
      for(const a of ATTRS){const v=n.getAttribute(a);if(v==null)continue;const store=attrOriginals.get(n)??{};const english=store[a]&&Object.values(phrases).some(p=>p[store[a]!]===v)?store[a]!:v;store[a]=english;attrOriginals.set(n,store);const next=lang==='en'?english:(translateText(lang,english)??english);if(next!==v)n.setAttribute(a,next);}
    }
  }
}

export function PageTranslator({lang}:{lang:string}){
  useEffect(()=>{
    apply(lang,document.body);
    let busy=false;
    const obs=new MutationObserver(records=>{if(busy)return;busy=true;for(const r of records){if(r.type==='characterData')apply(lang,r.target);else if(r.type==='attributes')apply(lang,r.target);else r.addedNodes.forEach(n=>apply(lang,n));}obs.takeRecords();busy=false;});
    obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...ATTRS]});
    return()=>obs.disconnect();
  },[lang]);
  return null;
}
