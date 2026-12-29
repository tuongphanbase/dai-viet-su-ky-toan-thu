(function(){
'use strict';
const $=s=>document.querySelector(s), SU=window.SU, sach=$('#sach');
const CD={diem:'Điềm lạ',thientai:'Thiên tai',chien:'Đánh trận',banggiao:'Đi sứ, giao thiệp',nhasu:'Việc nhà vua',phat:'Chùa và sư',xay:'Xây dựng',luat:'Luật lệ',tien:'Tiền, thuế, lương'};
const TEN={H:'Lê Văn Hưu',L:'Ngô Sĩ Liên'};
const ANH='https://commons.wikimedia.org/w/index.php?title=File:NDL776355_%E5%A4%A7%E8%B6%8A%E5%8F%B2%E8%A8%98%E5%85%A8%E6%9B%B8_%EF%BC%93,%EF%BC%94_%E6%9C%AC%E7%B4%80%E5%85%A8%E6%9B%B8_part1.pdf&page=';
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nho=s=>s.replace(/〔[^〕]*〕/g,x=>'<span class="nho">'+x+'</span>');
const bo=s=>s.toLowerCase().normalize('NFC').replace(/[^\u0000-\u007f]/g,c=>c==='đ'?'d':(c.normalize('NFD')[0]||c));
const luu={doc(k){try{return localStorage.getItem('dvsk-'+k)}catch(e){return null}},ghi(k,v){try{localStorage.setItem('dvsk-'+k,v)}catch(e){}}};

// ---- bày sách ----
const muc=[], nam=[]; const daCo={};
let html='';
SU.forEach((d,di)=>{
  const ns=d.nam.map(y=>y[0]).filter(Boolean);
  html+=`<div class="doi" id="doi-${di+1}"><h2>${d.ten} <span class="dau" lang="zh-Hant">${d.han}</span></h2><p>Bản kỷ quyển ${d.q}, ${ns[0]===ns[ns.length-1]?'năm '+ns[0]:'năm '+ns[0]+' đến '+ns[ns.length-1]}</p></div>`;
  d.nam.forEach(([n,han,vi,ms])=>{
    let id; if(n){daCo[n]=(daCo[n]||0)+1; id='nam-'+n+(daCo[n]>1?'-'+daCo[n]:'')} else id='truoc-'+(di+1);
    const N={n,id,di,vi,chu:0,h:0,l:0,mm:[]}; nam.push(N);
    // cắt thành đoạn: mỗi đoạn có tối đa một lời bàn của mỗi người
    const doan=[]; let cur=null;
    ms.forEach((m,i)=>{
      const k=m[0];
      if(!cur||((k==='H'||k==='L')&&cur.co[k])){
        const moi={co:{},it:[],r:0};
        if(cur&&(k==='H'||k==='L')){ // kéo việc đứng ngay trước theo lời bàn, nếu việc ấy chưa có ai bàn
          const c=cur.it[cur.it.length-1]; if(c&&c.k==='C'&&cur.it.length>1){cur.it.pop();moi.it.push(c);moi.r=1;c.r=1}
        }
        doan.push(moi);cur=moi;
      }
      if(k==='H'||k==='L')cur.co[k]=1; else cur.r++;
      cur.it.push({k,m,i,r:Math.max(cur.r,1)});
    });
    let t=`<section class="nam" id="${id}"><h3>${n?`<a href="#${id}">${n}</a><span>${nho(esc(vi))}</span>`:`<span>${d.nam.length>1&&ms.every(m=>m[0]==='T')?'Tóm tắt cả đời':'Trước khi lên ngôi'}</span>`}</h3>`;
    doan.forEach(o=>{
      const R=Math.max(1,...o.it.map(x=>x.r));
      t+=`<div class="doan" style="grid-template-rows:repeat(${R},auto) 1fr">`;
      o.it.forEach(({k,m,i,r},j)=>{
        const id2=muc.length, tag=m[4]||[], chu=m[5]||[];
        const M={i:id2,k,vi:m[2],z:m[1],p:m[3],tag,N}; muc.push(M); N.mm.push(M); N.chu+=m[2].length; if(k==='H')N.h++; if(k==='L')N.l++;
        const bi=k==='C'&&ms[i+1]&&'HL'.includes(ms[i+1][0]);
        t+=`<article class="m ${k}${bi?' bi':''}" id="m${id2}" style="--r:${r}">${TEN[k]?`<p class="ai">${TEN[k]} bàn</p>`:''}<p>${nho(esc(m[2]))} <button class="hanb" aria-expanded="false" aria-label="Chữ Hán và ảnh trang sách" lang="zh-Hant">漢</button></p>`
          +(tag.includes('diem')&&k==='C'?'<p class="phu sach">Chuyện lạ, theo lời sách</p>':'')
          +chu.map(c=>`<p class="phu">Người dịch: ${esc(c)}</p>`).join('')+'</article>';
      });
      t+='</div>';
    });
    html+=t+'</section>';
  });
});
sach.innerHTML=html;
muc.forEach(M=>{M.el=document.getElementById('m'+M.i);M.pp=M.el.querySelector(TEN[M.k]?'p:nth-of-type(2)':'p');M.kd=bo(M.vi)});
muc.forEach((M,i)=>{ // lời bàn đi theo việc đứng trước nó
  M.theo=M; if(M.k==='H'||M.k==='L'){let j=i;while(j>0&&'HL'.includes(muc[j].k))j--;if(muc[j].N===M.N)M.theo=muc[j]}
});
nam.forEach(N=>N.el=document.getElementById(N.id));
const dem=k=>muc.filter(M=>M.k===k).length;
$('#dem').textContent=`${muc.length} đoạn, trong đó ${dem('H')} lời bàn của Lê Văn Hưu và ${dem('L')} lời bàn của Ngô Sĩ Liên`;

sach.addEventListener('click',e=>{
  const b=e.target.closest('.hanb'); if(!b)return;
  const M=muc[+b.closest('.m').id.slice(1)], mo=b.getAttribute('aria-expanded')==='true';
  let g=M.el.querySelector('.goc');
  if(!g){g=document.createElement('div');g.className='goc';g.innerHTML=`<p lang="zh-Hant">${esc(M.z)}</p><a href="${ANH+M.p}" target="_blank" rel="noopener">Ảnh trang sách in năm 1885</a>`;M.pp.after(g)}
  g.hidden=mo;b.setAttribute('aria-expanded',String(!mo));
});

// ---- thước năm ----
const D0=968,D1=1138,SO=D1-D0+1,thuoc=$('#thuoc'),lop=[];
for(let n=D0;n<=D1;n++){const a=nam.filter(N=>N.n===n);lop.push({n,a,chu:a.reduce((s,N)=>s+N.chu,0),h:a.reduce((s,N)=>s+N.h,0),l:a.reduce((s,N)=>s+N.l,0)})}
const MAX=Math.max(...lop.map(x=>x.chu)); let dang=0, hop=null; // hop: tập mục đang lọc
const DOI=[['Đinh',968,980],['Tiền Lê',981,1009],['Lý Thái Tổ',1010,1028],['Lý Thái Tông',1029,1054],['Lý Thánh Tông',1055,1072],['Lý Nhân Tông',1073,1127],['Lý Thần Tông',1128,1138]];
const but=document.createElement('canvas').getContext('2d'),rong=t=>{if(!but)return t.length*7;but.font='500 12.5px Commissioner,sans-serif';return but.measureText(t).width};
function ve(){
  const W=thuoc.clientWidth-parseFloat(getComputedStyle(thuoc).paddingLeft)*2||300,b=W/SO,cao=24,day=38;let s='';
  lop.forEach((x,i)=>{
    const X=i*b,h=Math.max(1.5,Math.pow(x.chu/MAX,.6)*cao);
    const k=hop?x.a.reduce((q,N)=>q+N.mm.reduce((z,M)=>z+(hop.has(M)?M.vi.length:0),0),0):x.chu, hk=!k?0:hop?Math.max(8,h):h; // đang lọc: cả cột năm ấy đậm lên, thấp nhất 8px cho dễ thấy
    if(hop)s+=`<rect x="${X}" y="${day-h}" width="${Math.max(1,b-1)}" height="${h}" fill="var(--ke)" opacity=".55"/>`;
    s+=`<rect x="${X}" y="${day-hk}" width="${Math.max(1,b-1)}" height="${hk}" fill="var(--${i===dang?'muc':'cot'})"/>`;
    if(x.h)s+=`<circle cx="${X+b/2-.5}" cy="${day-h-5}" r="${Math.max(1.5,Math.min(2.6,b/2))}" fill="var(--huu)"/>`;
    if(x.l)s+=`<circle cx="${X+b/2-.5}" cy="${day-h-5-(x.h?6:0)}" r="${Math.max(1.5,Math.min(2.6,b/2))}" fill="var(--lien)"/>`;
  });
  s+=`<rect x="${dang*b-1}" y="${day+1}" width="${b+1}" height="3" fill="var(--muc)"/>`;
  // tên đời dưới thước: đủ chỗ thì ghi cả, chật thì bỏ chữ Lý từ vua thứ hai, chật nữa thì chỉ ghi tên nhà. Tên cuối được lấn sang lề phải một chút
  const kieu=[DOI.map(x=>x[0]),DOI.map((x,i)=>i>2?x[0].replace('Lý ',''):x[0]),DOI.map((x,i)=>i>2?'':x[0].replace(/^Lý .*/,'Lý'))];
  const ten=kieu.find(k=>k.every((t,i)=>{const cuoi=k.findIndex((u,j)=>j>i&&u),den=cuoi<0?SO:DOI[cuoi][1]-D0;return rong(t)+(i?9:5)-(cuoi<0?15:0)<=(den-DOI[i][1]+D0)*b}))||kieu[2];
  DOI.forEach(([,a],i)=>{const X=(a-D0)*b;s+=(ten[i]?`<text x="${X+(i?4:0)}" y="${day+15}" font-size="12.5" font-weight="500" font-family="Commissioner,sans-serif" fill="var(--mo)">${ten[i]}</text>`:'')+(i?`<line x1="${X-.5}" x2="${X-.5}" y1="${day+4}" y2="${day+(ten[i]?16:9)}" stroke="var(--mo)"/>`:'')});
  thuoc.innerHTML=`<svg aria-hidden="true">${s}</svg>`;
}
function ghi(N){
  if(!N)return; const nn=N.n||SU[N.di].nam.find(y=>y[0])[0],i=nn-D0; // đoạn đầu mỗi đời: chỉ vào năm đầu đời ấy
  const d=SU[N.di].ten, vi=N.vi.replace(/〔.*$/,'').trim();
  $('#dang').innerHTML=N.n?`<b>${N.n}</b> ${esc(vi)}, ${d}`:`<b>${d}</b>`;
  thuoc.setAttribute('aria-valuenow',nn);thuoc.setAttribute('aria-valuetext',(N.n?'Năm '+N.n+', ':'')+d);
  if(i!==dang){dang=i;ve()}
}
const dem0=()=>{if(getComputedStyle($('#thanh')).position==='sticky')document.documentElement.style.setProperty('--bu',$('#thanh').offsetHeight+14+'px')};
const toi=N=>{if(!N)return;if(N.el.classList.contains('an'))boLoc();dem0();try{history.replaceState(null,'','#'+N.id)}catch(e){}
  const c=()=>N.el.scrollIntoView({block:'start'});c();setTimeout(()=>{c();theo()},60)};
let keo=false,chon=null;
const tai=e=>{const r=thuoc.getBoundingClientRect(),i=Math.max(0,Math.min(SO-1,Math.floor((e.clientX-r.left)/r.width*SO)));
  // năm đang có chữ gần nhất
  let j=i;for(let k=0;k<SO;k++){const a=lop[i-k],b=lop[i+k],ok=x=>x&&x.a.some(N=>!N.el.classList.contains('an'));if(ok(a)){j=i-k;break}if(ok(b)){j=i+k;break}}
  return lop[j].a.find(N=>!N.el.classList.contains('an'))};
thuoc.addEventListener('pointerdown',e=>{keo=true;chon=tai(e);ghi(chon);try{thuoc.setPointerCapture(e.pointerId)}catch(_){}});
thuoc.addEventListener('pointermove',e=>{if(keo){chon=tai(e);ghi(chon)}});
thuoc.addEventListener('pointerup',()=>{if(keo){keo=false;toi(chon)}});
thuoc.addEventListener('pointercancel',()=>{keo=false;theo()});
thuoc.addEventListener('keydown',e=>{
  const b={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];
  let i=e.key==='Home'?0:e.key==='End'?SO-1:b?Math.max(0,Math.min(SO-1,dang+b-(b>0&&cuoi&&!cuoi.n?1:0))):-1; if(i<0)return; e.preventDefault();
  const huong=b<0||e.key==='End'?-1:1; while(lop[i]&&!lop[i].a.some(N=>!N.el.classList.contains('an')))i+=huong; if(lop[i])toi(lop[i].a.find(N=>!N.el.classList.contains('an')));
});
let cho=0,cuoi=null;
function theo(){cho=0;if(keo)return;const y=$('#thanh').getBoundingClientRect().bottom+30;let t=null;
  for(const N of nam){if(N.el.classList.contains('an'))continue;const r=N.el.getBoundingClientRect();if(r.top<=y)t=N;else break}
  t=t||nam.find(N=>N.n);if(t!==cuoi){cuoi=t;ghi(t);if(scrollY>600&&t.n)luu.ghi('nam',t.id)}}
addEventListener('scroll',()=>{if(!cho)cho=requestAnimationFrame(theo)},{passive:true});
addEventListener('resize',()=>{ve()});

// ---- giọng ----
[['gC','khongchep'],['gH','khonghuu'],['gL','khonglien']].forEach(([id,c])=>$('#'+id).addEventListener('click',e=>{
  const b=e.currentTarget,giu=cuoi,bat=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(bat));document.body.classList.toggle(c,!bat);
  if(!['gC','gH','gL'].some(x=>$('#'+x).getAttribute('aria-pressed')==='true')){$('#gC').setAttribute('aria-pressed','true');document.body.classList.remove('khongchep')}
  const doc=giu&&$('#thanh').getBoundingClientRect().top<=1;loc();
  if(doc){const N=nam.slice(nam.indexOf(giu)).find(N=>!N.el.classList.contains('an'))||nam.filter(N=>!N.el.classList.contains('an')).pop();if(N){dem0();N.el.scrollIntoView({block:'start'})}}
}));

// ---- tìm và lọc ----
let cd=null,q='';
// mở, đóng ô tìm làm thanh trên cao, thấp đi: giữ đoạn đang đọc ở ngay dưới thanh, không để thanh che
const giuCho=f=>{const T=$('#thanh'),dinh=T.getBoundingClientRect().top<=1,day=T.getBoundingClientRect().bottom;
  const M=dinh&&muc.find(M=>M.el.offsetParent&&M.el.getBoundingClientRect().bottom>day),cach=M?M.el.getBoundingClientRect().top-day:0;
  const R=document.documentElement.style;R.overflowAnchor='none'; // tắt neo cuộn của trình duyệt trong lúc đổi, tự bù cho đúng
  f();dem0();if(M)scrollBy(0,M.el.getBoundingClientRect().top-T.getBoundingClientRect().bottom-cach);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{R.overflowAnchor=''}))};
$('#moloc').addEventListener('click',e=>{const b=e.currentTarget,m=$('#loc').hidden;giuCho(()=>{$('#loc').hidden=!m;b.setAttribute('aria-expanded',String(m))});if(m)$('#tim').focus({preventScroll:true})});
$('#chude').innerHTML=Object.keys(CD).map(k=>`<button class="nut" data-cd="${k}" aria-pressed="false">${CD[k]}</button>`).join('');
$('#chude').addEventListener('click',e=>{const b=e.target.closest('[data-cd]');if(!b)return;cd=cd===b.dataset.cd?null:b.dataset.cd;document.querySelectorAll('[data-cd]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.cd===cd)));loc(true)});
let hen=0;$('#tim').addEventListener('input',e=>{clearTimeout(hen);hen=setTimeout(()=>{q=e.target.value.trim().replace(/\s+/g,' ');loc(true)},180)});
const danh=(M,q)=>{const kd=bo(q)===q.toLowerCase(),a=kd?M.kd:M.vi.toLowerCase(),x=q.toLowerCase();let s='',i=0,j;
  while((j=a.indexOf(x,i))>=0){s+=esc(M.vi.slice(i,j))+'\u0001'+esc(M.vi.slice(j,j+x.length))+'\u0002';i=j+x.length}
  return nho(s+esc(M.vi.slice(i))).replace(/\u0001/g,'<mark>').replace(/\u0002/g,'</mark>')};
let daDanh=[];
function boLoc(){q='';cd=null;$('#tim').value='';document.querySelectorAll('[data-cd]').forEach(x=>x.setAttribute('aria-pressed','false'));
  ['gC','gH','gL'].forEach(x=>$('#'+x).setAttribute('aria-pressed','true'));document.body.classList.remove('khongchep','khonghuu','khonglien');loc()}
function loc(nhay){
  const viecTat=$('#gC').getAttribute('aria-pressed')!=='true',H=$('#gH').getAttribute('aria-pressed')==='true',L=$('#gL').getAttribute('aria-pressed')==='true';
  const hien=M=>M.k==='H'?H:M.k==='L'?L:!viecTat;
  daDanh.forEach(M=>{const b=M.pp.querySelector('.hanb');M.pp.innerHTML=nho(esc(M.vi))+' ';M.pp.append(b)});daDanh=[];
  const x=q.toLowerCase(),kd=bo(q)===x,han=/[\u2e80-\u9fff\u{20000}-\u{3ffff}]/u.test(q);
  const khopQ=M=>!q||(han?M.z.replace(/黄/g,'黃').includes(q.replace(/黄/g,'黃')):(kd?M.kd:M.vi.toLowerCase()).includes(x));
  const co=!!(q||cd);hop=co?new Set():null;let so=0;
  muc.forEach(M=>{const ok=!co||(khopQ(M)&&(!cd||M.theo.tag.includes(cd)||M.tag.includes(cd))&&hien(M));if(co&&ok){hop.add(M);so++;if(q&&!han){const b=M.pp.querySelector('.hanb');M.pp.innerHTML=danh(M,q)+' ';M.pp.append(b);daDanh.push(M)}}});
  muc.forEach(M=>{let ok=!co||hop.has(M); if(!ok&&viecTat&&M.k==='C')ok=muc.some((K,j)=>j>M.i&&j<M.i+4&&K.theo===M&&K!==M&&hop.has(K)); M.el.classList.toggle('an',!ok)});
  nam.forEach(N=>{const con=N.mm.some(M=>(!co||hop.has(M))&&hien(M));N.el.classList.toggle('an',!con)});
  SU.forEach((d,i)=>document.getElementById('doi-'+(i+1)).classList.toggle('an',!nam.some(N=>N.di===i&&!N.el.classList.contains('an'))));
  $('#kq').textContent=!co?'':so?`${so} đoạn${q?` có "${q}"`:''}${cd?`, chủ đề ${CD[cd].toLowerCase()}`:''}. Cột đậm trên thước là những năm có.`:`Không thấy đoạn nào${q?` có "${q}"`:''}${cd?` trong chủ đề ${CD[cd].toLowerCase()}`:''} ở ba quyển này.`;
  $('#moloc').classList.toggle('co',co);
  ve();if(nhay){dem0();const N=co?nam.find(N=>!N.el.classList.contains('an')):cuoi;if(N)N.el.scrollIntoView({block:'start'})}
  cuoi=null;theo();
}

// ---- vào trang ----
const cu=luu.doc('nam'),Ncu=cu&&nam.find(N=>N.id===cu);
if(Ncu&&Ncu.n>968){const a=document.createElement('a');a.className='nut';a.href='#'+cu;a.textContent='Đọc tiếp năm '+Ncu.n;a.style.marginLeft='8px';$('#bd').after(a)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#nam-"]');if(!a)return;const N=nam.find(N=>'#'+N.id===a.getAttribute('href'));if(N){e.preventDefault();toi(N)}});
const vao=()=>{const N=nam.find(N=>'#'+N.id===location.hash);if(N)toi(N)};
addEventListener('hashchange',vao);ve();ghi(nam.find(N=>N.n));vao();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{ve();vao()});
window.__dvsk={muc,nam,lop};
})();
