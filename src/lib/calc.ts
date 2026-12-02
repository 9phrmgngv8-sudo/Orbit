/** Safely evaluates simple arithmetic typed by a user (digits, + - * / x ×, parentheses, commas). Returns null when invalid. */
export function evalAmount(input:string):number|null{
 const s=input.replace(/,/g,'').replace(/[x×]/gi,'*').replace(/÷/g,'/').replace(/\s+/g,'');if(!s||!/^[\d.+\-*/()]+$/.test(s))return null;
 let i=0;const num=():number=>{if(s[i]==='('){i++;const v=expr();if(s[i++]!==')')throw 0;return v;}if(s[i]==='-'){i++;return -num();}const m=/^\d*\.?\d+/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return Number(m[0]);};
 const term=():number=>{let v=num();while(s[i]==='*'||s[i]==='/'){const o=s[i++];const r=num();v=o==='*'?v*r:v/r;}return v;};
 const expr=():number=>{let v=term();while(s[i]==='+'||s[i]==='-'){const o=s[i++];const r=term();v=o==='+'?v+r:v-r;}return v;};
 try{const v=expr();return i===s.length&&Number.isFinite(v)?v:null;}catch{return null;}
}
