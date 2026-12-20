const $=q=>document.querySelector(q),main=$('main'),d=$('dialog'),key='miren1'
const pos=[[21,72],[89,44],[12,39],[88,58],[16,71],[49,61],[86,42],[85,31],[21,49],[61,45],[50,56],[88,55],[53,75],[28,41],[59,66],[15,48],[69,81],[24,78],[28,68]]
let s=JSON.parse(localStorage.getItem(key)),audio,gain,rain,level=.45,entry=[],focusId,started=false
const save=()=>localStorage.setItem(key,JSON.stringify(s)),btn=(label,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+label+'</button>'
function sound(f=180,t=.1,delay=0){
if(!audio)return
let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+delay
o.frequency.value=f;g.gain.setValueAtTime(.24,a);g.gain.exponentialRampToValueAtTime(.0001,a+t);o.connect(g).connect(gain);o.start(a);o.stop(a+t)}
function init(){
if(audio||!window.AudioContext)return
audio=new AudioContext();gain=audio.createGain();gain.connect(audio.destination);gain.gain.value=level
let b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=b.getChannelData(0)
for(let i=1;i<v.length;i++)v[i]=v[i-1]*.93+(Math.random()-.5)*.055
rain=audio.createGain();let src=audio.createBufferSource();src.buffer=b;src.loop=true;src.connect(rain).connect(gain);src.start()
setInterval(()=>{if(!started||document.hidden)return;let f=[110,130.81,146.83,164.81,196][Math.floor(Math.random()*5)];sound(f,4);sound(f*1.5,3,.4);if(Math.random()<.23)sound(42,3)},8500)}
document.addEventListener('click',e=>{if(e.target.closest('button'))sound(130,.06)},true)
function popup(name,html,tag='HOTEL MIREN'){
d.className='';d.innerHTML=btn('×','d.close()').replace('class=""','id="x"')+'<small>'+tag+'</small><h2>'+name+'</h2>'+html;if(!d.open)d.showModal();d.scrollTop=0}
function title(){
started=false;if(rain)rain.gain.value=0;d.close();main.id='title';main.innerHTML='<div><small>미스터리 방탈출　 /　 제 1 장</small><h1>HOTEL<br>MIREN</h1><h2>307호의 마지막 투숙객</h2><p>1998년 11월 17일, 한 투숙객이 사라졌다.\n27년 뒤, 내게 도착한 한 통의 편지.\n\n“아직 체크아웃하지 않은 손님이 있습니다.”</p>'+ (s?btn(s.n===12?'결말 보기':Number.isInteger(s.intro)?'프롤로그 이어보기':'이어하기','start(false)','on')+' ':'')+btn('새 게임　→','start(true)',s?'':'on')+'</div>'}
function start(reset){
if(reset&&s&&!confirm('기존 기록을 지우고 처음부터 시작할까요?'))return
init()
audio?.resume()
if(reset)s={r:0,n:0,notes:[],h:{},time:0,marks:true,intro:0}
if(Number.isInteger(s.intro))return intro(s.intro)
started=true;render();if(s.n===12)return ending()
}
const time=()=>Math.floor(s.time/60)+'분 '+s.time%60+'초'
setInterval(()=>{if(started&&s.n<12&&!document.hidden){s.time++;if(s.time%5===0)save()}},1000)
function render(){
save();main.id='play';if(rain)rain.gain.value=[.85,.44,.7,.3,.18][s.r]
main.innerHTML='<nav><strong>'+rooms[s.r]+'</strong>'+s.n+'/12 '+btn('수첩','book()')+btn('표시','toggle()',s.marks?'on':'')+btn('설정','settings()')+'</nav><div id=view><div id=room><img alt="'+rooms[s.r]+'" src="'+s.r+'.webp">'+[...puzzles,...notes].map(([r,name],i)=>r!==s.r?'':'<button aria-label="'+name+'" class="spot '+(i<s.n||s.notes.includes(i)?'done':'')+'" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%" onclick="inspect('+i+')"></button>').join('')+'</div></div><footer>'+rooms.map((r,i)=>i===0||s.n>=[0,2,4,7,10][i]?btn(r,'go('+i+')',s.r===i?'on':''):'').join('')+'</footer>'
$('#room').classList.toggle('off',!s.marks)
const view=$('#view')
view.insertAdjacentHTML('afterend','<button class="pan left" aria-label="왼쪽 둘러보기">‹</button><button class="pan right" aria-label="오른쪽 둘러보기">›</button>')
document.querySelectorAll('.pan').forEach((button,i)=>{
  button.onclick=()=>view.scrollBy({left:(i?1:-1)*view.clientWidth*.7,behavior:'smooth'})
})
view.onscroll=updatePan
resize()}
function updatePan(){
  const view=$('#view')
  if(!view)return
  $('.pan.left').hidden=view.scrollLeft<=1
  $('.pan.right').hidden=view.scrollLeft+view.clientWidth>=view.scrollWidth-1
}
function resize(){let v=$('#view');if(!v)return;$('#room').style.width=Math.max(610,Math.min(v.clientHeight*16/9,Math.max(v.clientWidth,v.clientHeight*1.35)))+'px';v.scrollLeft=(v.scrollWidth-v.clientWidth)/2;updatePan()}
window.onresize=resize
function toggle(){s.marks=!s.marks;$('#room').classList.toggle('off',!s.marks);$('nav button:nth-of-type(2)').classList.toggle('on',s.marks);save()}
function go(i){d.close();s.r=i;render();sound(80,.45);if(i===2&&s.n===4){sound(880,.8);sound(880,.8,1)}}
function settings(){popup('설정','<article>경과 시간　'+time()+'<br>진행 상황은 이 브라우저에 자동 저장됩니다. 열쇠와 출입증은 자동으로 사용됩니다. 화면을 좌우로 밀어 주변을 둘러보세요.</article>음량　<input type=range min=0 max=1 step=.01 value="'+level+'" oninput="level=+this.value;gain.gain.value=level"><section>'+btn('음소거','level=0;gain.gain.value=0;settings()')+btn('시작 화면','save();title()')+'</section>')}
function book(){
let p=puzzles[s.n]
let objective=s.n<2?'명부에서 한서윤의 이름을 찾고 3층 계단 열쇠를 구하자.':s.n<5?'307호에서 언니가 남긴 가방을 찾자.':s.n<7?'직원 통로를 통해 관리실로 들어가자.':s.n<10?'관리실에서 지하 기록실로 내려가는 길을 찾자.':'증거를 챙기고 지하 비상문을 열자.'
popup('조사 수첩','<article>'+objective+'</article>'+(p?btn('다음 조사　'+rooms[p[0]]+' · '+p[1],'go('+p[0]+');inspect('+s.n+')','on'):'')+'<article>추가 증거　'+s.notes.filter(i=>i>=16).length+' / 3</article>'+s.notes.map(i=>'<details><summary>'+notes[i-12][1]+'</summary><aside>'+notes[i-12][2]+'</aside></details>').join('')+puzzles.slice(0,s.n).map(p=>'<details><summary>'+p[1]+'</summary><aside>'+p[6]+'</aside></details>').join('')+'<details><summary>편지와 피난 안내도</summary><aside>'+scenes[1].paragraphs.slice(1).join('\n\n')+'\n\n3층 직원 통로 → 관리실 → 지하 기록실 → 비상문</aside></details><section>'+btn('프롤로그 다시 보기','replayIntro()')+btn('조사로 돌아가기','d.close()')+'</section>',time())}
function inspect(i){
focusId=i;entry=[];let [x,y]=pos[i],zoom='<div id=zoom style="background-image:url('+s.r+'.webp);background-position:'+x+'% '+y+'%"></div>'
if(i>=12){let [,name,body]=notes[i-12];if(!s.notes.includes(i)){s.notes.push(i);save();sound(523,.6);document.querySelectorAll(".spot").forEach(el=>{if(el.getAttribute("aria-label")===name)el.classList.add("done")})}return popup(name,zoom+'<aside>'+body+'</aside>',i>=16?'증거 확보':'수첩에 기록됨')}
let p=puzzles[i]
if(i<s.n)return popup(p[1],zoom+'<aside>'+p[6]+'</aside>','조사 완료')
if(i>s.n)return popup(p[1],zoom+'<article>아직 작동하지 않는다. '+rooms[puzzles[s.n][0]]+'의 '+puzzles[s.n][1]+'부터 조사하자.</article>')
popup(p[1],zoom+'<article>'+p[3]+'</article><output></output><section id=keys>'+(p[4]?p[4].split(' '):'1234567890'.split('')).map((k,j)=>btn(k,'press(this,'+j+')')).join('')+'</section><section>'+btn('초기화','clearInput()')+btn(i===7?'전원 연결':'확인','check()','on')+btn('힌트','hint()')+'</section><div id=msg></div><details><summary>수첩 펼치기</summary>'+s.notes.map(n=>'<aside>'+notes[n-12][2]+'</aside>').join('')+puzzles.slice(0,i).reverse().map(q=>'<article>'+q[6]+'</article>').join('')+'</details>','장치　'+(i+1)+' / 12');display()}
function display(){$('output').textContent=entry.join(' · ')||'—'}
function clearInput(){entry=[];document.querySelectorAll('#keys button').forEach(b=>b.className='');display()}
function press(b,j){let v=b.textContent;sound(280+j*52,.25)
if(focusId===7){b.classList.toggle('on');entry=Array.from(document.querySelectorAll('#keys .on'),n=>n.textContent)}
else{if(entry.join('').length>=puzzles[focusId][5].length)clearInput();entry.push(v)}
display()}
function hint(){let i=focusId;s.h[i]=Math.min(3,(s.h[i]||0)+1);save();$('#msg').textContent=puzzles[i][7].split('|').slice(0,s.h[i]).join(' ');$('#msg').scrollIntoView({block:'nearest'})}
function check(){
let i=focusId,p=puzzles[i];if(i!==s.n)return
if(entry.join('')!==p[5]){sound(70,.5);$('#msg').textContent='걸쇠가 움직이지 않는다. 단서를 다시 살펴보자.';clearInput();return}
let offset=$("#view").scrollLeft;s.n++;render();$("#view").scrollLeft=offset;navigator.vibrate?.([45,55,100]);[85,165,330,494,659,988].forEach((f,j)=>sound(f,j<2?.2:1.5,j*.115))
if(i===11)return ending()
let next=puzzles[s.n][0];popup(p[1]+' 해제','<aside>'+p[6]+'</aside><section>'+btn(next!==s.r?rooms[next]+' 이동　→':'계속 조사하기',next!==s.r?'go('+next+')':'d.close()','on')+'</section>','해결　'+s.n+' / 12');d.className='win'}
function ending(){
let n=s.notes.filter(i=>i>=16).length,k=n===3?2:n?1:0
popup(['일반 엔딩 · 퇴실','진 엔딩 · 1면 기사','히든 엔딩 · 두 사람의 아침'][k],'<article>'+['문이 열렸다. 나는 비가 그친 길을 혼자 걸었다. 점검표 한 장만으로는 누구의 지시였는지 밝힐 수 없었다. 다음 날 철거반이 307호를 비웠다. 마지막으로 실려 나온 건 빨간 우비 한 벌이었다.','점검표와 함께 건넨 증거가 실마리가 됐다. 일주일 뒤 신문 1면에 호텔의 비상구 폐쇄 사건이 실렸다. 기사 맨 아래, 언니의 이름이 있었다. 편집국에 내 앞으로 온 봉투가 하나 더 있었다. 이번에는 발신인 칸에 한서윤이라고 적혀 있었다.','서명과 사진, 등기 기록이 한 줄로 이어졌다. 편집국은 27년 전 묻어 버린 기사를 마침내 인쇄했다.\n\n기사가 나간 날, 나는 빨간 우비를 입고 정류장에 나갔다. 새벽 첫차에서 낯선 흰 머리의 여자가 내렸다.\n“마중 나오지 말랬잖아.”\n“언니, 체크아웃이 너무 늦었잖아.”'][k]+'</article><aside>'+time()+'　 /　12개 해결\n힌트 '+Object.values(s.h).reduce((a,b)=>a+b,0)+'회　 /　추가 증거 '+n+'개</aside><section>'+btn('시작 화면','title()')+'</section>','HOTEL MIREN　 /　탈출 성공')}
title()
