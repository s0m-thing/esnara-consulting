async function loadData(path){const response=await fetch(path);if(!response.ok)throw new Error(path+': '+response.status);return response.json();}
(async function init(){
const [data,curriculum,photoData,modulePhotos]=await Promise.all(['courses','curriculum','photos','module-photos'].map(n=>loadData('./data/'+n+'.json')));


const pages=[['home','홈','HOME','새로운 배움, 새로운 가능성.','나에게 맞는 교육과정을 함께 찾아보세요.'],['조리','조리 교육과정','COOKING','조리의 기본부터 실무까지','요리 · 브런치 · 수제반찬'],['제과제빵','제과제빵 교육과정','BAKERY','빵과 디저트, 새로운 기술을 배우다','제과제빵 · 디저트 · 케이크'],['일반','일반 교육과정','REGULAR CLASS','내 일정에 맞는 배움','평일 저녁반 & 주말반 상시개강'],['guide','수강 안내','GUIDE','수강 전 안내사항','국비지원 및 수강신청 안내']];
let page='home',slot='전체',selected=null,selectedRate=55;
const $=id=>document.getElementById(id);
const money=v=>v.toLocaleString('ko-KR')+'원';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function rate(){return selectedRate}
function price(d){return d.category==='일반'?d.fee:Math.round(d.fee*rate()/100)}
function dates(d){return d.start&&d.end?[Number(d.start.replaceAll('-','')),Number(d.end.replaceAll('-',''))]:null}
function today(){let f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());let v=Object.fromEntries(f.map(x=>[x.type,x.value]));return Number(v.year+v.month+v.day)}
function status(d){let a=dates(d);if(!a)return '상시개강';let t=today();return t<a[0]?'개강 예정':t<=a[1]?'진행 중':'종료'}
function statusPill(d){return status(d)==='진행 중'?'<span class="pill live">진행 중</span>':''}
function listPrice(d){if(status(d)==='진행 중'||d.fee==null)return '문의';return money(price(d))+(d.category==='일반'?'':`<small>본인부담률 ${rate()}%</small>`)}

function describe(name){
 if(name.includes('한식 수제반찬'))return '다양한 한식 반찬을 직접 만들어 보며 재료 손질과 조리의 기본기를 익히는 과정입니다.';
 if(name.includes('집밥요리'))return '일상에서 활용하기 좋은 집밥과 가정식 반찬을 중심으로 조리 실습을 진행하는 과정입니다.';
 if(name.includes('브런치'))return '양식의 조리 기본기를 바탕으로 브런치 메뉴를 만들어 보며 실무 조리 역량을 기르는 과정입니다.';
 if(name.includes('한식조리기능사'))return name.includes('이론+실기')?'한식조리기능사 자격증 취득을 목표로 필기 이론과 실기 조리를 함께 준비하는 과정입니다.':'한식조리기능사 실기시험 대비를 위해 조리의 기본기와 시험 품목을 실습하는 과정입니다.';
 if(name.includes('양식조리기능사'))return '양식조리기능사 실기시험을 준비하며 양식의 기본 조리 기법과 시험 품목을 익히는 과정입니다.';
 if(name.includes('일식조리기능사'))return '일식조리기능사 실기시험을 준비하며 일식의 기본 조리 기법과 시험 품목을 익히는 과정입니다.';
 if(name.includes('유럽건강빵'))return '제빵기능사 자격증 취득 준비와 천연발효·비건 등 유럽건강빵 실습을 함께 진행하는 과정입니다.';
 if(name.includes('제과제빵기능사')&&name.includes('케이크디자이너'))return '제과·제빵기능사와 케이크디자이너 자격 취득을 목표로 제과제빵의 기본기와 케이크 제작을 함께 익히는 과정입니다.';
 if(name.includes('제과제빵기능사')&&name.includes('제과디저트'))return '제과·제빵기능사 자격증 취득 준비와 제과디저트 실무를 함께 배우는 과정입니다.';
 if(name.includes('제과기능사')&&name.includes('제과디저트'))return '제과기능사 자격증 취득 준비와 구움과자·케이크 등 다양한 제과디저트 실습을 함께 진행하는 과정입니다.';
 if(name.includes('제과기능사'))return '제과기능사 실기시험 대비를 중심으로 제과의 기본 작업과 시험 품목을 실습하는 과정입니다.';
 if(name.includes('제빵기능사'))return '제빵의 기본 작업과 자격증 시험에 필요한 실기 품목을 익히는 과정입니다.';
 if(name.includes('제과디저트'))return '구움과자와 케이크를 중심으로 다양한 디저트 제조를 실습하는 과정입니다.';
 if(name.includes('커스텀케이크'))return '케이크 제작과 디자인, 장식 표현을 익히는 과정입니다.';
 return '세부 교육내용은 학원에서 안내해 드립니다.';
}
function description(d){let names=d.name.split(' / ');return `<section class="description"><h3>교육과정 소개</h3>${names.map(n=>`<p>${names.length>1?`<strong>${esc(n)}</strong>`:''}${esc(describe(n))}</p>`).join('')}</section>`}



function modules(name){
 let a=[];
 if(name.includes('한식조리기능사'))a.push('korean');
 if(name.includes('양식조리기능사'))a.push('western');
 if(name.includes('일식조리기능사'))a.push('japanese');
 if(name.includes('제과제빵기능사'))a.push('pastry','bread');else{if(name.includes('제과기능사'))a.push('pastry');if(name.includes('제빵기능사'))a.push('bread');}
 if(name.includes('유럽건강빵'))a.push('healthy');if(name.includes('제과디저트'))a.push('dessert');if(name.includes('브런치'))a.push('brunch');if(name.includes('집밥요리'))a.push('homefood');if(name.includes('수제반찬'))a.push('side');if(name.includes('케이크디자이너')||name.includes('커스텀케이크'))a.push('cake');return a;
}


function photoLicense(l){if(l==='CC0')return 'https://creativecommons.org/publicdomain/zero/1.0/';let parts=l.split(' ');return 'https://creativecommons.org/licenses/'+parts[1].toLowerCase()+'/'+parts[2]+'/'+(parts[3]==='KR'?'kr/':'');}
function photoCard(id){let p=photoData[id],src='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);return `<figure class="food-photo"><a class="food-image" href="${src}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.label)} 사진 원본"><img src="${p.url}" alt="${esc(p.label)} 참고 사진" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="food-fallback">사진 원본 보기 ↗</span></a><figcaption><strong>${esc(p.label)}</strong><small><a href="${src}" target="_blank" rel="noopener noreferrer">${esc(p.author)} · Wikimedia Commons</a> · <a href="${photoLicense(p.license)}" target="_blank" rel="noopener noreferrer">${esc(p.license)}</a></small></figcaption></figure>`;}
function photoGallery(keys,expanded=false){let ids=[...new Set(keys.flatMap(k=>modulePhotos[k]||[]))];if(!ids.length)return '';if(!expanded&&ids.length>3){let first=keys.map(k=>modulePhotos[k]?.[0]).filter(Boolean);ids=[...new Set([...first,...ids])].slice(0,3);}return `<section class="food-gallery ${expanded?'expanded':''}"><div class="food-gallery-head"><h3>메뉴 참고 사진</h3><span>실제 학원 실습 작품 아님</span></div><div class="food-grid" style="--photo-cols:${Math.min(ids.length,3)}">${ids.map(photoCard).join('')}</div></section>`;}

const countItems=m=>m.groups.reduce((n,g)=>n+g.items.length,0);
function curriculumPreview(d){return `<section class="curriculum-summary"><h3>주요 교육내용</h3>${d.name.split(' / ').map((n,i)=>{let keys=modules(n);return `<div class="modulegroup">${d.group?`<h4>${esc(n)}</h4>`:''}${keys.map(k=>{let m=curriculum[k],count=countItems(m);return `<button class="modulebutton" data-module="${k}" data-candidate="${i}"><span><strong>${esc(m.title)}</strong><small>${m.kind==='exam'?`필기·실기 시험 안내 · 공개과제 ${count}종`:m.kind==='book'?`자체교재 목차 ${count}개`:'상세 교육내용 문의'}</small></span><span aria-hidden="true" class="arrow">↗</span></button>`}).join('')}</div>`}).join('')}<p class="currhint">교육내용을 선택하면 전체 실습 품목과 시험 정보를 볼 수 있습니다.</p></section><section class="recommend"><h3>추천 수강 대상</h3><div>${[...new Set(d.name.split(' / ').flatMap(n=>modules(n).flatMap(k=>curriculum[k].recommended)))].slice(0,5).map(x=>`<span>${esc(x)}</span>`).join('')}</div></section>`}
let activeModule=null,activeCandidate=0;
function openCurriculum(key,candidate=0){let d=data.find(x=>x.id===selected);if(!d)return;activeModule=key;activeCandidate=candidate;let m=curriculum[key],keys=modules(d.name.split(' / ')[candidate]||d.name),count=countItems(m),dialog=$('curriculum-dialog');$('dialog-course').textContent=d.name.split(' / ')[candidate]||d.name;$('dialog-title').textContent=m.title;
 $('module-tabs').innerHTML=keys.length>1?keys.map(k=>`<button data-dialog-module="${k}" class="${k===key?'on':''}" aria-pressed="${k===key}">${esc(curriculum[k].title)}</button>`).join(''):'';
 $('dialog-body').innerHTML=`<div class="moduleintro"><div class="eyebrow">${m.kind==='exam'?'NATIONAL CERTIFICATE':m.kind==='book'?'ACADEMY TEXTBOOK':'COURSE GUIDE'}</div><p>${esc(m.description)}</p></div>${photoGallery([key],true)}${m.kind==='exam'?`<section class="examgrid"><article><h3>필기시험</h3><p>${esc(m.field)}</p><strong>객관식 60문항 · 60분</strong><small>100점 만점 중 60점 이상</small></article><article><h3>실기시험</h3><p>${esc(m.practical)}</p><strong>공개과제 ${count}종</strong><small>100점 만점 중 60점 이상</small></article></section><p class="examnote">국가자격 시험 안내입니다. 실기 전용 수업에 필기 수업이 포함된다는 의미는 아닙니다. 2026년 공개과제 기준이며 이후 시험은 최신 공고를 확인해 주세요.</p>`:''}${m.groups.map(g=>`<section class="menusection"><h3>${esc(g.title)} <span>${g.items.length}개</span></h3><div class="menugrid ${m.kind==='book'?'bookgrid':''}">${g.items.map(([n,desc],i)=>`<article><span class="menunum">${String(i+1).padStart(2,'0')}</span><div><h4>${esc(n)}</h4>${desc?`<p>${esc(desc)}</p>`:''}</div></article>`).join('')}</div></section>`).join('')}${m.kind==='exam'?`<div class="sourcefoot">2026년 시험 정보 · <a target="_blank" rel="noopener noreferrer" href="${m.url}">Q-Net 종목 정보</a> · <a target="_blank" rel="noopener noreferrer" href="${m.public}">공개문제 원문</a> · <a target="_blank" rel="noopener noreferrer" href="${m.secondary}">품목 목록 참고</a><br>품목별 설명은 상담용 요약이며 공식 시험 요구사항은 공개문제 원문을 확인해 주세요.</div>`:m.kind==='book'?'<p class="sourcefoot">학원 자체교재 목차 기준 · 실제 수업 진행 순서와 실습 범위는 과정별로 달라질 수 있습니다.</p>':''}`;
 if(!dialog.open)dialog.showModal();$('dialog-body').scrollTop=0;}

function go(p){page=p;slot='전체';selected=null;render();$('courses').scrollTop=0;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0);document.querySelector('.main').scrollTop=0;}
function render(){
 const p=pages.find(x=>x[0]===page);
 document.querySelector('.main').classList.toggle('catalog-mode',page!=='home'&&page!=='guide');
 $('eyebrow').textContent=p[2];$('heading').textContent=p[3];$('sub').textContent=p[4];
 $('nav').innerHTML=pages.map(x=>`<button data-p="${x[0]}" class="${x[0]===page?'active':''}">${x[1]}</button>`).join('');
 $('home').classList.toggle('hidden',page!=='home');$('guide').classList.toggle('hidden',page!=='guide');$('catalog').classList.toggle('hidden',page==='home'||page==='guide');
 $('home').innerHTML=pages.slice(1).map(x=>`<button class="homecard" data-p="${x[0]}"><div class="eyebrow">${x[2]}</div><b>${x[1]} ↗</b><span>${x[4]}</span></button>`).join('');
 if(page==='home'||page==='guide')return;
 let base=data.filter(d=>d.category===page&&status(d)!=='종료');
 let filters=['전체',...['오전','오후','저녁','주말'].filter(s=>base.some(d=>d.slot===s))];
 $('tabs').innerHTML=page==='일반'?'':filters.map(s=>`<button data-s="${s}" class="${s===slot?'on':''}">${s}</button>`).join('');
 let rows=base.filter(d=>slot==='전체'||d.slot===slot);
 const priority=d=>status(d)==='진행 중'?1:0;
 rows.sort((a,b)=>priority(a)-priority(b)||(a.start||'').localeCompare(b.start||'')||a.id-b.id);
 if(!rows.some(d=>d.id===selected))selected=rows[0]?.id;
 $('count').textContent=rows.length+'개 일정';
 $('courses').innerHTML=rows.map((d,i)=>`${i>0&&priority(d)>priority(rows[i-1])?'<div class="sectionline" aria-hidden="true"></div>':''}<button class="course ${d.id===selected?'selected':''}" data-id="${d.id}"><div>${statusPill(d)}<strong>${esc(d.name).replaceAll(' / ', '<span class="candidate-divider"> / </span>')}</strong><small>${d.period} &nbsp; | &nbsp; ${d.days} · ${d.time}</small></div><span class="money">${listPrice(d)}</span></button>`).join('')||'<div class="empty">해당 일정 없음</div>';
 let d=rows.find(d=>d.id===selected);
 const live=d&&status(d)==='진행 중';
 const known=d&&d.fee!=null&&!live;
 let rateControl=known&&d.category!=='일반'?`<div class="ratechooser"><div class="ratelabel">본인부담률 선택</div><div class="ratebuttons" aria-label="본인부담률">${[0,20,32.5,55,100].map(r=>`<button data-rate="${r}" class="${r===rate()?'on':''}" aria-pressed="${r===rate()}">${r}%</button>`).join('')}</div><p class="hint">해당 부담률을 선택하면 예상 금액이 자동 계산됩니다.</p></div>`:'';
 $('detail').innerHTML=d?`<div class="detail-content">${statusPill(d)}<h2>${esc(d.name).replaceAll(' / ', '<span class="candidate-divider"> / </span>')}</h2><div class="detail-summary"><dl class="facts"><div><dt>교육기간</dt><dd>${d.period}</dd></div><div><dt>교육요일</dt><dd>${d.days}</dd></div><div><dt>수업시간</dt><dd>${d.time}</dd></div>${known?`<div><dt>교육비용</dt><dd>${money(d.fee)}</dd></div>`:''}</dl><div class="detail-payment">${rateControl}${live?'<div class="price"><b class="pending">문의</b></div>':`<div class="price"><small>${d.category==='일반'?'일반 수강료':known?'예상 본인부담금 · '+rate()+'%':'수강료'}</small><b>${known?money(price(d)):'문의'}</b></div>`}<p class="note">※ 모집 여부 및 실제 수강 가능 여부는 별도 확인.${known&&d.category!=='일반'?' 개인별 본인부담금은 실제 고용24 산정액과 다를 수 있습니다.':''}</p></div></div>${d.group?'<p class="note candidate-note">※ 수요에 따라 개강 과정이 결정됩니다.</p>':''}${description(d)}${curriculumPreview(d)}${photoGallery(d.name.split(' / ').flatMap(modules))}</div>`:'';
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.module){openCurriculum(b.dataset.module,Number(b.dataset.candidate));return}if(b.dataset.dialogModule){openCurriculum(b.dataset.dialogModule,activeCandidate);return}if(b.id==='dialog-close'){ $('curriculum-dialog').close();return }if(b.dataset.p)go(b.dataset.p);if(b.dataset.s){slot=b.dataset.s;selected=null;render();$('courses').scrollTop=0;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0)}if(b.dataset.id!==undefined){const listScroll=$('courses').scrollTop;selected=Number(b.dataset.id);render();$('courses').scrollTop=listScroll;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0);document.querySelector(`[data-id="${selected}"]`)?.focus({preventScroll:true})}if(b.dataset.rate!==undefined){const listScroll=$('courses').scrollTop,detailScroll=$('detail').scrollTop;selectedRate=Number(b.dataset.rate);render();$('courses').scrollTop=listScroll;$('detail').scrollTop=detailScroll;document.querySelector(`[data-rate="${selectedRate}"]`)?.focus({preventScroll:true})}});
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){alert('브라우저 메뉴에서 전체 화면을 선택해 주세요.')}};
render();

})().catch(error=>{console.error(error);document.getElementById('heading').textContent='상담 자료를 불러오지 못했습니다.';document.getElementById('sub').textContent='웹 주소 또는 로컬 서버에서 다시 열어 주세요.';});
