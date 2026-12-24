async function loadData(path){const response=await fetch(path+(path.endsWith('/courses.json')?'?v=20261224-5':''));if(!response.ok)throw new Error(path+': '+response.status);return response.json();}
(async function init(){
const [data,curriculum,photoData,modulePhotos,itemPhotos]=await Promise.all(['courses','curriculum','photos','module-photos','item-photos'].map(n=>loadData('./data/'+n+'.json'+(['item-photos','curriculum'].includes(n)?'?v=20261224-9':''))));


const pages=[['home','홈','HOME','새로운 배움, 새로운 가능성.','나에게 맞는 교육과정을 함께 찾아보세요.'],['조리','조리 교육과정','COOKING','조리의 기본부터 실무까지','요리 · 브런치 · 수제반찬'],['제과제빵','제과제빵 교육과정','BAKERY','빵과 디저트, 새로운 기술을 배우다','제과제빵 · 디저트 · 케이크'],['일반','일반 교육과정','REGULAR CLASS','내 일정에 맞는 배움','평일 저녁반 & 주말반 상시개강'],['intensive','진로·진학 집중반','INTENSIVE COURSE','진로·진학 집중반','조리 · 제과제빵 입시전문 교육과정'],['funding','국비지원 안내','GOVERNMENT FUNDING','국비지원 안내','국민내일배움카드 신청부터 수강 등록까지'],['cert','자격증','CERTIFICATE','국가기술자격증 안내','시험 품목 · 접수 방법 · 대전 시험장']];
let page='home',slot='전체',selected=null,selectedCert='korean';
const selectedRates=new Map();
// Permanent guides share the curriculum and photo keys of scheduled classes.
const practiceGuides=[
 ['side',curriculum.side.title],
 ['homefood',curriculum.homefood.title],
 ['brunch','양식 트렌드 브런치 실무과정'],
 ['brunchExpert',curriculum.brunchExpert.title]
].map(([key,name],i)=>({id:-100-i,name,category:'조리',guideKey:key}));
const allCourses=[...data,...practiceGuides];
const $=id=>document.getElementById(id);
const money=v=>v.toLocaleString('ko-KR')+'원';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function defaultRate(d){return d.defaultRate ?? (d.category==='조리' && d.start && d.start>='2027-01-01' ? 45 : 55)}
function rate(d){return selectedRates.get(d.id) ?? defaultRate(d)}
function price(d){return d.category==='일반'?d.fee:(d.rateAmounts?.[rate(d)] ?? Math.round(d.fee*rate(d)/100))}
function dates(d){return d.start&&d.end?[Number(d.start.replaceAll('-','')),Number(d.end.replaceAll('-',''))]:null}
function today(){let f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());let v=Object.fromEntries(f.map(x=>[x.type,x.value]));return Number(v.year+v.month+v.day)}
function status(d){let a=dates(d);if(!a)return '상시개강';let t=today();return t<a[0]?'개강 예정':t<=a[1]?'진행 중':'종료'}
function statusPill(d){return status(d)==='진행 중'?'<span class="pill live">진행 중</span>':''}
function listPrice(d){if(status(d)==='진행 중'||d.fee==null)return '문의';return money(price(d))+(d.category==='일반'?'':`<small>본인부담률 ${rate(d)}%</small>`)}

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
 if(name.includes('유럽건강빵'))a.push('healthy');if(name.includes('제과디저트'))a.push('dessert');if(/브런치\s*전문가/.test(name))a.push('brunchExpert');else if(name.includes('브런치'))a.push('brunch');if(name.includes('집밥요리'))a.push('homefood');if(name.includes('수제반찬'))a.push('side');if(name.includes('케이크디자이너')||name.includes('커스텀케이크'))a.push('cake');return a;
}


function photoLicense(l){if(l==='CC0')return 'https://creativecommons.org/publicdomain/zero/1.0/';let parts=l.split(' ');return 'https://creativecommons.org/licenses/'+parts[1].toLowerCase()+'/'+parts[2]+'/'+(parts[3]==='KR'?'kr/':'');}
function photoCard(id){let p=photoData[id],src='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file);return `<figure class="food-photo"><a class="food-image" href="${src}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.label)} 참고 사진 · ${esc(p.author)} · ${esc(p.license)} · 원본 링크"><img src="${p.url}" alt="${esc(p.label)} 참고 사진" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="food-fallback">${esc(p.label)}</span></a><figcaption><strong>${esc(p.label)}</strong></figcaption></figure>`;}

function itemPhotoList(key,name){return itemPhotos[key]?.[name]||[];}
function photoButton(key,name,index=0,kind='thumb'){const list=itemPhotoList(key,name),src=list[index];if(!src)return '';return `<button type="button" class="item-photo-button item-photo-${kind}" data-item-photo="${esc(key)}" data-item-name="${esc(name)}" data-photo-index="${index}" aria-label="${esc(name)} 실습 사진 확대"><img src="${esc(src)}" alt="${esc(name)} 실습 완성 사진" loading="lazy" decoding="async" width="1200" height="1200">${kind==='thumb'&&list.length>1?`<span class="photo-count">${list.length}장</span>`:''}</button>`;}
function itemCard(key,n,desc,i){const hasPhoto=itemPhotoList(key,n).length>0;return `<article class="${hasPhoto?'has-item-photo':''}"><span class="menunum">${String(i+1).padStart(2,'0')}</span><div><h4>${esc(n)}</h4>${desc?`<p>${esc(desc)}</p>`:''}</div>${hasPhoto?photoButton(key,n):''}</article>`;}
function academyGallery(keys,expanded=false){return [...new Set(keys)].map(key=>{const m=curriculum[key];if(!m||!itemPhotos[key])return '';const matched=m.groups.flatMap(g=>g.items).filter(([name])=>itemPhotoList(key,name).length);const entries=m.kind==='exam'?matched:[...matched,...Object.keys(itemPhotos[key]).filter(name=>!matched.some(([n])=>n===name)).map(name=>[name,''])];if(!entries.length)return '';return `<section class="food-gallery academy-gallery ${expanded?'expanded':''}"><div class="food-gallery-head"><h3>학원 실습 사진${expanded?'':' · '+esc(m.title)}</h3>${m.kind==='exam'?`<button type="button" class="photo-cert-link" data-photo-cert="${esc(key)}">전체 실기 품목 보기</button>`:''}</div><div class="food-grid">${entries.map(([name])=>`<figure class="food-photo">${photoButton(key,name,0,'tile')}<figcaption><strong>${esc(name)}</strong></figcaption></figure>`).join('')}</div></section>`;}).join('');}
let photoSelection=null;
function displayItemPhoto(){if(!photoSelection)return;const {key,name,index}=photoSelection,list=itemPhotoList(key,name),image=$('zoom-photo-image');image.src=list[index];image.alt=name+' 실습 완성 사진';$('zoom-photo-title').textContent=name;$('zoom-photo-prev').hidden=list.length<2;$('zoom-photo-next').hidden=list.length<2;$('zoom-photo-prev').disabled=index===0;$('zoom-photo-next').disabled=index===list.length-1;$('zoom-photo-count').textContent=list.length>1?`${index+1} / ${list.length}`:'';}
function openItemPhoto(key,name,index=0){const list=itemPhotoList(key,name);if(!list[index])return;photoSelection={key,name,index};displayItemPhoto();const dialog=$('item-photo-dialog');if(!dialog.open)dialog.showModal();}
function navigateItemPhoto(direction){if(!photoSelection)return;const list=itemPhotoList(photoSelection.key,photoSelection.name);photoSelection.index=Math.min(list.length-1,Math.max(0,photoSelection.index+direction));displayItemPhoto();}

function photoGallery(keys,expanded=false){const actual=academyGallery(keys,expanded);keys=keys.filter(k=>!Object.keys(itemPhotos[k]||{}).length);let ids=[...new Set(keys.flatMap(k=>modulePhotos[k]||[]))];if(!ids.length)return actual;if(!expanded&&ids.length>3){let first=keys.map(k=>modulePhotos[k]?.[0]).filter(Boolean);ids=[...new Set([...first,...ids])].slice(0,3);}return actual+`<section class="food-gallery ${expanded?'expanded':''}"><div class="food-gallery-head"><h3>메뉴 참고 사진</h3></div><div class="food-grid">${ids.map(photoCard).join('')}</div></section>`;}

const countItems=m=>m.groups.reduce((n,g)=>n+g.items.length,0);
function curriculumPreview(d){return `${d.name.split(' / ').some(n=>modules(n).some(k=>curriculum[k].kind!=='exam'))?`<section class="curriculum-summary"><h3>주요 교육내용</h3>${d.name.split(' / ').map((n,i)=>{let keys=modules(n).filter(k=>curriculum[k].kind!=='exam');if(!keys.length)return '';return `<div class="modulegroup">${d.group?`<h4>${esc(n)}</h4>`:''}${keys.map(k=>{let m=curriculum[k],count=countItems(m);return `<button class="modulebutton" data-module="${k}" data-candidate="${i}"><span><strong>${esc(m.title)}</strong><small>${m.kind==='exam'?`필기·실기 시험 안내 · 공개과제 ${count}종`:m.kind==='book'?`자체교재 목차 ${count}개`:'상세 교육내용 문의'}</small></span></button>`}).join('')}</div>`}).join('')}<p class="currhint">교육내용을 선택하면 자체교재의 실습 품목을 볼 수 있습니다.</p></section>`:''}<section class="recommend"><h3>추천 수강 대상</h3><div>${[...new Set(d.name.split(' / ').flatMap(n=>modules(n).flatMap(k=>curriculum[k].recommended)))].slice(0,5).map(x=>`<span>${esc(x)}</span>`).join('')}</div></section>`}
let activeModule=null,activeCandidate=0;
function openCurriculum(key,candidate=0){let d=allCourses.find(x=>x.id===selected);if(!d||curriculum[key]?.kind==='exam')return;activeModule=key;activeCandidate=candidate;let m=curriculum[key],keys=modules(d.name.split(' / ')[candidate]||d.name).filter(k=>curriculum[k].kind!=='exam'),count=countItems(m),dialog=$('curriculum-dialog');$('dialog-course').textContent=d.name.split(' / ')[candidate]||d.name;$('dialog-title').textContent=m.title;
 $('module-tabs').innerHTML=keys.length>1?keys.map(k=>`<button data-dialog-module="${k}" class="${k===key?'on':''}" aria-pressed="${k===key}">${esc(curriculum[k].title)}</button>`).join(''):'';
 $('dialog-body').innerHTML=`<div class="moduleintro"><div class="eyebrow">${m.kind==='exam'?'NATIONAL CERTIFICATE':m.kind==='book'?'ACADEMY TEXTBOOK':'COURSE GUIDE'}</div><p>${esc(m.description)}</p></div>${photoGallery([key],true)}${m.kind==='exam'?`<section class="examgrid"><article><h3>필기시험</h3><p>${esc(m.field)}</p><strong>객관식 60문항 · 60분</strong><small>100점 만점 중 60점 이상</small></article><article><h3>실기시험</h3><p>${esc(m.practical)}</p><strong>공개과제 ${count}종</strong><small>100점 만점 중 60점 이상</small></article></section><p class="examnote">국가자격 시험 안내입니다. 실기 전용 수업에 필기 수업이 포함된다는 의미는 아닙니다. 2026년 공개과제 기준이며 이후 시험은 최신 공고를 확인해 주세요.</p>`:''}${m.groups.map(g=>`<section class="menusection"><h3>${esc(g.title)} <span>${g.items.length}개</span></h3><div class="menugrid ${m.kind==='book'?'bookgrid':''}">${g.items.map(([n,desc],i)=>itemCard(key,n,desc,i)).join('')}</div></section>`).join('')}${m.kind==='exam'?`<div class="sourcefoot">2026년 시험 정보 · <a target="_blank" rel="noopener noreferrer" href="${m.url}">Q-Net 종목 정보</a> · <a target="_blank" rel="noopener noreferrer" href="${m.public}">공개문제 원문</a> · <a target="_blank" rel="noopener noreferrer" href="${m.secondary}">품목 목록 참고</a><br>품목별 설명은 상담용 요약이며 공식 시험 요구사항은 공개문제 원문을 확인해 주세요.</div>`:m.kind==='book'?'<p class="sourcefoot">학원 자체교재 목차 기준 · 실제 수업 진행 순서와 실습 범위는 과정별로 달라질 수 있습니다.</p>':''}`;
 if(!dialog.open)dialog.showModal();$('dialog-body').scrollTop=0;}


const examKeys=['korean','western','japanese','pastry','bread'];
const practicalFees={korean:26900,western:29600,japanese:30800,pastry:29500,bread:33000};
const qnet='https://www.q-net.or.kr/man001.do?lang=ko';
const schedule='https://www.q-net.or.kr/crf021.do?gSite=Q&id=crf02101&tabGb=sang';
const apply='https://www.q-net.or.kr/rcv001.do?id=rcv00103';
const locationInfo='https://hrdc.hrdkorea.or.kr/hrdc/189937';
const regionalInfo='https://hrdc.hrdkorea.or.kr/hrdc/post/BlogPostListForm.hrd?blogSeq=169&postCategorySeq=2706';
function renderCertificates(){
 const m=curriculum[selectedCert];
 $('cert-tabs').innerHTML=examKeys.map(k=>`<button data-cert="${k}" class="${k===selectedCert?'on':''}" aria-pressed="${k===selectedCert}">${esc(curriculum[k].title)}</button>`).join('')+`<button data-cert="guide" class="${selectedCert==='guide'?'on':''}" aria-pressed="${selectedCert==='guide'}">접수·시험장 안내</button>`;
 const common=`<section class="cert-common"><h2>원서접수 방법</h2><div class="cert-steps">${['큐넷 회원가입 및 로그인 · 사진 등록','원서접수 → 상시시험 → 종목 및 필기/실기 선택','지역 대전 선택 → 시험장·날짜·시간 선택','응시료 결제 → 접수 완료 확인 및 수험표 확인','필기 합격 후 실기 접수 → 합격 발표 후 자격증 발급'].map((s,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span><p>${s}</p></div>`).join('')}</div><p>상시검정은 회차별 일정과 시험장이 다르므로 큐넷에서 확인해 주세요. 필기 합격 후 필기시험 면제기간 내 실기에 응시할 수 있습니다.</p><div class="cert-links"><a href="${qnet}" target="_blank" rel="noopener">큐넷 바로가기</a><a href="${schedule}" target="_blank" rel="noopener">상시시험 일정</a><a href="${apply}" target="_blank" rel="noopener">원서접수 안내</a></div><h2>대전 시험장 안내</h2><div class="cert-locations"><article><small>필기(CBT) 시험장 예시</small><h3>대전디지털시험센터</h3><p>대전 동구 백룡로 59 (자양동)<br>우송정보대학 동캠퍼스 학술정보센터(E3)</p><a href="${locationInfo}" target="_blank" rel="noopener">공단 위치 안내</a></article><article><small>필기 및 상시 실기 시험장 예시</small><h3>대전국가자격시험장</h3><p>대전 중구 서문로25번길 1 (문화동)<br>한국산업인력공단 대전지역본부</p><a href="${regionalInfo}" target="_blank" rel="noopener">공단 시험장 안내</a></article></div><p class="cert-note">시험장 개설 여부는 종목과 회차마다 다릅니다. 접수 시 실제 선택 가능한 장소와 수험표의 시험실·입실시간을 반드시 확인해 주세요.</p><h2>시험 당일 준비</h2><p>인정 신분증, 수험표 확인, 실기시험은 종목별 지참준비물 및 위생복·안전수칙을 큐넷 공개문제와 수험표에서 확인해 주세요.</p></section>`;
 if(selectedCert==='guide'){ $('cert-body').innerHTML=common;return; }
 $('cert-body').innerHTML=`<div class="cert-intro"><div class="eyebrow">NATIONAL CERTIFICATE</div><h2>${esc(m.title)}</h2><p>${esc(m.description)}</p><p class="cert-note">시행기관 한국산업인력공단 · 국가기술자격 · 상시검정 · 응시자격 제한 없음</p></div><section class="examgrid cert-exams"><article><h3>필기시험</h3><p>${esc(m.field)}</p><strong>객관식 4지선다형 · 60문항 · 60분</strong><small>100점 만점 중 60점 이상 합격</small><strong>응시료 14,500원</strong></article><article><h3>실기시험</h3><p>${esc(m.practical)}</p><strong>공개과제 ${countItems(m)}종 (기존 2026년 자료)</strong><small>100점 만점 중 60점 이상 합격</small><strong>응시료 ${money(practicalFees[selectedCert])}</strong></article></section><div class="cert-links"><a href="${m.url}" target="_blank" rel="noopener">큐넷 종목 정보</a><a href="${m.public}" target="_blank" rel="noopener">공개문제 원문</a><a href="${schedule}" target="_blank" rel="noopener">시험 일정</a><button data-cert="guide" type="button">접수 방법 · 대전 시험장</button></div>${m.groups.map(g=>`<section class="menusection cert-menu"><h3>${esc(g.title)} <span>${g.items.length}개</span></h3><div class="menugrid">${g.items.map(([n,desc],i)=>itemCard(selectedCert,n,desc,i)).join('')}</div></section>`).join('')}<p class="cert-note">응시료 및 시험 안내 확인: 2026년 12월 9일. 품목별 설명은 상담용 요약입니다. 시험 전 최신 공개문제 및 지참준비물을 확인해 주세요.</p>`;
}
function go(p){page=p;slot='전체';selected=null;render();$('courses').scrollTop=0;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0);document.querySelector('.main').scrollTop=0;}
function render(){
 const p=pages.find(x=>x[0]===page);
 document.querySelector('.main').classList.toggle('catalog-mode',page!=='home'&&page!=='cert'&&page!=='funding'&&page!=='intensive');
 document.querySelector('.main').classList.toggle('cert-mode',page==='cert');
 $('eyebrow').textContent=p[2];$('heading').textContent=p[3];$('sub').textContent=p[4];
 $('nav').innerHTML=pages.map(x=>`<button data-p="${x[0]}" class="${x[0]===page?'active':''}">${x[1]}</button>`).join('');
 $('home').classList.toggle('hidden',page!=='home');$('catalog').classList.toggle('hidden',page==='home'||page==='cert'||page==='funding'||page==='intensive');$('certificates').classList.toggle('hidden',page!=='cert');$('funding').classList.toggle('hidden',page!=='funding');$('intensive').classList.toggle('hidden',page!=='intensive');
 $('home').innerHTML=pages.slice(1).map(x=>`<button class="homecard" data-p="${x[0]}"><div class="eyebrow">${x[2]}</div><b>${x[1]}</b><span>${x[4]}</span></button>`).join('');
 if(page==='cert'){renderCertificates();return;}if(page==='home'||page==='funding'||page==='intensive')return;
 let base=data.filter(d=>d.category===page&&status(d)!=='종료');
 let filters=['전체',...['오전','오후','저녁','주말'].filter(s=>base.some(d=>d.slot===s)),...(page==='조리'?['실습 과정']:[])];
 const guideMode=page==='조리'&&slot==='실습 과정';
 $('tabs').innerHTML=page==='일반'?'':filters.map(s=>`<button data-s="${s}" class="${s===slot?'on':''}">${s}</button>`).join('');
 let rows=guideMode?practiceGuides:base.filter(d=>slot==='전체'||d.slot===slot);
 const priority=d=>status(d)==='진행 중'?1:0;
 if(!guideMode)rows.sort((a,b)=>priority(a)-priority(b)||(a.start||'').localeCompare(b.start||'')||a.id-b.id);
 if(!rows.some(d=>d.id===selected))selected=rows[0]?.id;
 $('count').textContent=rows.length+(guideMode?'개 과정':'개 일정');
 $('courses').innerHTML=guideMode?rows.map(d=>`<button class="course ${d.id===selected?'selected':''}" data-id="${d.id}"><div><strong>${esc(d.name)}</strong></div><small>과정 안내 · 개강 일정 문의</small></button>`).join(''):rows.map((d,i)=>`${i>0&&priority(d)>priority(rows[i-1])?'<div class="sectionline" aria-hidden="true"></div>':''}<button class="course ${d.id===selected?'selected':''}" data-id="${d.id}"><div>${statusPill(d)}<strong>${esc(d.name).replaceAll(' / ', '<span class="candidate-divider"> / </span>')}</strong><small>${d.period} &nbsp; | &nbsp; ${d.days} · ${d.time}</small></div><span class="money">${listPrice(d)}</span></button>`).join('')||'<div class="empty">해당 일정 없음</div>';
 let d=rows.find(d=>d.id===selected);
 if(guideMode&&d){
  const m=curriculum[d.guideKey];
  $('detail').innerHTML=`<div class="detail-content"><h2>${esc(d.name)}</h2><section class="description"><h3>교육과정 소개</h3><p>${esc(m.description)}</p></section>${photoGallery([d.guideKey])}${m.groups.length?curriculumPreview(d):m.recommended.length?`<section class="recommend"><h3>추천 수강 대상</h3><div>${m.recommended.map(x=>`<span>${esc(x)}</span>`).join('')}</div></section>`:''}</div>`;
  return;
 }
 const live=d&&status(d)==='진행 중';
 const known=d&&d.fee!=null&&!live;
 let rateControl=known&&d.category!=='일반'?`<div class="ratechooser"><div class="ratelabel">본인부담률 선택</div><div class="ratebuttons" aria-label="본인부담률">${[0,20,32.5,defaultRate(d)===44?44:45,55,100].map(r=>`<button data-rate="${r}" class="${r===rate(d)?'on':''}" aria-pressed="${r===rate(d)}">${r}%</button>`).join('')}</div><p class="hint">선택한 과정의 부담률을 변경하면 예상 금액이 자동 계산됩니다.</p></div>`:'';
 $('detail').innerHTML=d?`<div class="detail-content">${statusPill(d)}<h2>${esc(d.name).replaceAll(' / ', '<span class="candidate-divider"> / </span>')}</h2><div class="detail-summary"><dl class="facts"><div><dt>교육기간</dt><dd>${d.period}</dd></div><div><dt>교육요일</dt><dd>${d.days}</dd></div><div><dt>수업시간</dt><dd>${d.time}</dd></div>${known?`<div><dt>교육비용</dt><dd>${money(d.fee)}</dd></div>`:''}</dl><div class="detail-payment">${rateControl}${live?'<div class="price"><b class="pending">문의</b></div>':`<div class="price"><small>${d.category==='일반'?'일반 수강료':known?(d.rateAmounts?.[rate(d)]!=null?'안내 본인부담금 · ':'예상 본인부담금 · ')+rate(d)+'%':'수강료'}</small><b>${known?money(price(d)):'문의'}</b></div>`}<p class="note">※ 모집 여부 및 실제 수강 가능 여부는 별도 확인.${known&&d.category!=='일반'?' 개인별 본인부담금은 실제 고용24 산정액과 다를 수 있습니다.':''}</p></div></div>${d.group?'<p class="note candidate-note">※ 수요에 따라 개강 과정이 결정됩니다.</p>':''}${description(d)}${photoGallery(d.name.split(' / ').flatMap(modules))}${curriculumPreview(d)}</div>`:'';
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.itemPhoto){openItemPhoto(b.dataset.itemPhoto,b.dataset.itemName,Number(b.dataset.photoIndex));return}if(b.dataset.photoCert){selectedCert=b.dataset.photoCert;go('cert');document.querySelector('.cert-menu')?.scrollIntoView({block:'start'});return}if(b.id==='zoom-photo-close'){$('item-photo-dialog').close();return}if(b.id==='zoom-photo-prev'){navigateItemPhoto(-1);return}if(b.id==='zoom-photo-next'){navigateItemPhoto(1);return}if(b.dataset.cert){selectedCert=b.dataset.cert;renderCertificates();$('certificates').scrollTop=0;document.querySelector('.main').scrollTop=0;return}if(b.dataset.module){openCurriculum(b.dataset.module,Number(b.dataset.candidate));return}if(b.dataset.dialogModule){openCurriculum(b.dataset.dialogModule,activeCandidate);return}if(b.id==='dialog-close'){ $('curriculum-dialog').close();return }if(b.dataset.p)go(b.dataset.p);if(b.dataset.s){slot=b.dataset.s;selected=null;render();$('courses').scrollTop=0;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0)}if(b.dataset.id!==undefined){const listScroll=$('courses').scrollTop;selected=Number(b.dataset.id);render();$('courses').scrollTop=listScroll;$('detail').scrollTop=0;document.querySelector('.detail-content')?.scrollTo(0,0);document.querySelector(`[data-id="${selected}"]`)?.focus({preventScroll:true})}if(b.dataset.rate!==undefined){const listScroll=$('courses').scrollTop,detailScroll=$('detail').scrollTop;const selectedRate=Number(b.dataset.rate);if(selected!==null)selectedRates.set(selected,selectedRate);render();$('courses').scrollTop=listScroll;$('detail').scrollTop=detailScroll;document.querySelector(`[data-rate="${selectedRate}"]`)?.focus({preventScroll:true})}});
$('item-photo-dialog').addEventListener('click',e=>{if(e.target===$('item-photo-dialog'))$('item-photo-dialog').close()});
$('item-photo-dialog').addEventListener('close',()=>{photoSelection=null;$('zoom-photo-image').removeAttribute('src')});
$('item-photo-dialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();navigateItemPhoto(-1)}else if(e.key==='ArrowRight'){e.preventDefault();navigateItemPhoto(1)}});
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){alert('브라우저 메뉴에서 전체 화면을 선택해 주세요.')}};
render();

})().catch(error=>{console.error(error);document.getElementById('heading').textContent='상담 자료를 불러오지 못했습니다.';document.getElementById('sub').textContent='웹 주소 또는 로컬 서버에서 다시 열어 주세요.';});
