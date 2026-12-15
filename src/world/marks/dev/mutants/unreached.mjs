import fs from 'node:fs';
import { A } from './ast.mjs';
const pts=JSON.parse(fs.readFileSync(`${A}/points.json`,'utf8'));
const hit=new Map();
for(const l of fs.readFileSync(`${A}/${process.argv[2]??'cov.tsv'}`,'utf8').split('\n')){ if(!l)continue; const [t,f,i]=l.split('\t'); if(!hit.has(f))hit.set(f,new Set()); hit.get(f).add(+i);}
let tot=0,un=0; const rows=[];
for(const [f,p] of Object.entries(pts)){ const n=Array.isArray(p)?p.length:p.n??Object.keys(p).length; const h=hit.get(f)??new Set(); tot+=n; const miss=[]; for(let i=0;i<n;i++) if(!h.has(i)) miss.push(Array.isArray(p)?(p[i].line??p[i]):i); un+=miss.length; if(miss.length) rows.push(`${f} ${miss.length} of ${n}: lines ${[...new Set(miss)].join(',')}`);}
console.log(Object.keys(pts).length,'files',tot,'statements',un,'unreached'); console.log(rows.join('\n'));
