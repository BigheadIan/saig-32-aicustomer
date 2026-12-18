import { Converter } from '/api/widget/bagong-cn.js?v=3';

export const cn=Converter({from:'tw',to:'cn'});
const labels=['title','aria-label','aria-description','placeholder','alt'];
const ignore='script,style,textarea,[contenteditable=true],[data-verbatim],.timux-message.user,code,pre';
const convert=s=>s&&/[\u3400-\u9fff]/u.test(s)?cn(s):s;

// Shared components, modal portals and transient notifications use one locale.
// Never touch input values, API payloads, identifiers, URLs or user-authored text.
export function localize(){
  const doc=document.documentElement,original=doc.lang,title=document.title;
  const admin=!document.querySelector('#guest');
  if(admin)doc.lang='zh-Hans';
  function label(node,key){
    const value=node.getAttribute(key),out=convert(value);
    if(value!==out)node.setAttribute(key,out);
  }
  function visit(node){
    if(node.nodeType===Node.TEXT_NODE){
      if(node.parentElement?.closest(ignore))return;
      const out=convert(node.data);
      if(node.data!==out)node.data=out;
    }else if(node.nodeType===Node.ELEMENT_NODE){
      for(const key of labels)if(node.hasAttribute(key))label(node,key);
      if(node.matches(ignore))return;
      for(const child of node.childNodes)visit(child);
    }
  }
  const observer=new MutationObserver(events=>{
    for(const change of events){
      if(change.type==='childList')change.addedNodes.forEach(visit);
      else if(change.type==='attributes')label(change.target,change.attributeName);
      else visit(change.target);
    }
  });
  // Native dialogs are outside the document tree. Restore them on sign-out.
  const dialogs=['alert','confirm','prompt'].map(key=>{
    const original=window[key];
    const localized=(message,...args)=>original.call(window,convert(message),...args);
    window[key]=localized;
    return ()=>{if(window[key]===localized)window[key]=original;};
  });
  visit(document.body);
  document.title=convert(title);
  const opts={subtree:true,childList:true,characterData:true,attributeFilter:labels};
  observer.observe(document.body,opts);
  observer.observe(document.querySelector('title'),opts);
  return ()=>{observer.disconnect();dialogs.forEach(reset=>reset());doc.lang=original;document.title=title};
}
