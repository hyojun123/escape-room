const scenes = [
  {
    photo: 'sisters.webp',
    alt: '오래된 사진 속에서 빨간 우비를 입은 내가 언니 손을 잡고 있다.',
    date: '1998. 11. 17',
    place: '아홉 살의 기억',
    heading: '언니의 마지막 전화',
    paragraphs: [
      '“비 오니까 정류장에 마중 나오지 마. 알았지?”',
      '나는 빨간 우비를 입은 채로 잠들었다. 아침에 눈을 떴을 때도 언니의 신발은 현관에 없었다.',
      '신문기자였던 언니 한서윤이 마지막으로 목격된 곳은 호텔 미렌 307호였다. 바로 다음 날, 호텔은 문을 닫았다.'
    ],
    next: '27년 뒤',
  },
  {
    photo: 'envelope.webp',
    alt: '비에 젖은 봉투 옆에 낡은 황동 열쇠가 놓여 있다.',
    date: '2025. 11. 17  ·  19:10',
    place: '우리 집',
    heading: '발신인 없는 편지',
    paragraphs: [
      '퇴근길에 우편함에서 젖은 봉투를 꺼냈다. 호텔 정문 열쇠 하나와 반으로 접은 메모가 들어 있었다.',
      '“아직 체크아웃하지 않은 손님이 있습니다. 내일 아침이면 철거반이 307호를 비웁니다. 그 전에 한서윤 기자의 가방을 찾아가세요.”',
      '메모 끝에 작은 글씨로 한 줄이 더 있었다.\n“이번엔 빨간 우비를 꼭 챙기고.”'
    ],
    next: '호텔로 향한다',
  },
  {
    photo: '5.webp',
    alt: '빗속에 서 있는 호텔 미렌. 위층 창 하나에 불이 켜져 있다.',
    date: '2025. 11. 17  ·  23:16',
    place: '호텔 미렌 정문',
    heading: '불 켜진 창 하나',
    paragraphs: [
      '막차에서 내리자 빗줄기가 굵어졌다. 철거 가림막 너머로 보이는 3층 창 하나가 환했다.',
      '현관 유리에 손을 대고 안을 들여다봤다. 텅 빈 프런트에 두꺼운 장부 한 권이 펼쳐져 있었다.',
      '주머니에서 열쇠를 꺼냈다. 자물쇠에 꼭 맞았다.'
    ],
    next: '열쇠를 돌려 들어간다',
  },
  {
    photo: 'shutter.webp',
    alt: '로비에서 바라본 정문을 무거운 철제 셔터가 막고 있다.',
    date: '2025. 11. 17  ·  23:17',
    place: '호텔 로비',
    heading: '등 뒤에서, 쾅.',
    paragraphs: [
      '발목에 걸린 철사가 툭 끊어졌다. 머리 위에서 쇠사슬이 풀리며 정문에 철제 셔터가 떨어졌다.',
      '바닥에 난 틈은 손 하나 겨우 들어갈 정도다. 휴대폰은 통화권 밖이다.',
      '피난 안내도에 출구가 하나 더 있다. 3층 직원 통로를 거쳐 지하 비상문으로 가야 한다. 먼저 프런트의 투숙객 명부에서 언니를 찾자.'
    ],
    next: '조사 시작',
  },
]

// Replaying from the notebook never moves the player or overwrites a save.
let replaying = false

function replayIntro() {
  d.close()
  replaying = true
  intro(0)
}

function intro(index) {
  started = false
  if (!replaying) {
    s.intro = index
    save()
  }
  const scene = scenes[index]
  const last = index === scenes.length - 1
  const exit = replaying ? '조사로 돌아가기' : '건너뛰기'
  const next = last && replaying ? exit : scene.next
  main.id = 'intro'
  main.innerHTML = `
    <div class="still"><img src="${scene.photo}" alt="${scene.alt}"></div>
    <div class="frame">
      <header>
        <span>H<span class="crest">◇</span>M</span>
        ${btn(exit, 'finishIntro()')}
      </header>
      <div class="narration" tabindex="-1">
        <small>${scene.date}　/　${scene.place}</small>
        <h2>${scene.heading}</h2>
        ${scene.paragraphs.map(t => '<p>'+t+'</p>').join('')}
      </div>
      <div class="transport">
        <div class="reel" aria-label="프롤로그 ${index+1} / ${scenes.length}">
          ${index ? btn('이전', 'intro('+(index-1)+')') : ''}
          ${scenes.map((_,i)=>'<i class="'+(i===index?'current':'')+'"></i>').join('')}
        </div>
        ${btn(next, last ? 'finishIntro()' : 'intro('+(index+1)+')', 'advance')}
      </div>
    </div>`
  $('.advance').setAttribute('aria-label', next)
  main.scrollTop = 0
  $('.narration').focus({preventScroll:true})
  const preload = new Image()
  preload.src = last ? '0.webp' : scenes[index+1].photo
  if (!rain) return
  rain.gain.value = [.35,.55,1.35,.6][index]
  if (last) {
    // Short metallic rattle, then a low impact as the shutter hits the floor.
    for (let j=0; j<9; j++) sound(310-j*22,.09,j*.045)
    sound(57,1.4,.4)
    sound(94,.7,.41)
  } else {
    sound([220,196,146.83][index],2.5)
  }
}

function finishIntro() {
  const restoring = replaying
  replaying = false
  delete s.intro
  started = true
  render()
  if (!restoring) {
    const guide = document.createElement('div')
    guide.className = 'first-look'
    guide.innerHTML = '<b>투숙객 명부에서 한서윤을 찾으세요.</b><br>빛나는 곳을 눌러 조사하고 수첩에서 단서를 확인하세요.<br>3층 직원 통로를 거쳐 지하 비상문으로 탈출하세요.'
    $('#play').append(guide)
    setTimeout(()=>guide.remove(), 10500)
  }
}
