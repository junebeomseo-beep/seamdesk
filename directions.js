// 레퍼런스: Dipdesk StoreInput.swift, Windows Engine.cs, 첫 설정의 방향별 안내
const choices = document.querySelector('.choices')
const directions = document.querySelectorAll('.walk')
const demo = document.querySelector('#practice')
const ko = document.documentElement.lang === 'ko'
const t = (kr, en) => ko ? kr : en
const next = demo.querySelector('#advance')
const disconnect = demo.querySelector('#disconnect')
const instruction = demo.querySelector('#instruction')
const start = [
  [t('맥에서 파란 입력판을 클릭하면 PC로 입력을 보냅니다.', 'Click the blue input pad on the Mac to send input to your PC.'), t('맥 입력판 클릭', 'Click Mac input pad')],
  [t('맥에서 상대 이름이 Desk PC인지 확인하고 수신을 켜세요. 실제 앱에서는 권한을 요청할 수 있습니다.', 'Check the name “Desk PC” and enable receiving on the Mac. The app may ask for permission.'), t('예시에서 수신 켜기', 'Enable in example')],
  [t('이제 PC의 ‘바꿔 보기’를 누르면 맥에 입력합니다.', 'Now select “Try switching” on the PC to send input to the Mac.'), t('바꿔 보기', 'Try switching')]
]
const edit = [t('옆 화면의 회의 시간을 30분 늦춰 보세요.', 'Change the meeting on the other screen from 10:00 to 10:30.'), t('10:30으로 고치기','Change to 10:30')]
const backMac = [t('Esc를 누르면 다시 맥에 입력합니다. 입력판을 벗어나도 멈춥니다.', 'Press Esc to return to your Mac. Leaving the input pad also stops sending.'), t('Esc로 맥에 복귀', 'Esc · Return to Mac')]
const backPC = [t('기본 설정에서는 맥 화면에서 PC 쪽 가장자리로 포인터를 밀면 돌아옵니다.', 'With the default settings, move to the edge of the Mac screen facing the PC.'), t('PC 쪽으로 밀기 →','Move toward PC →')]
const again = t('처음부터 연습', 'Try again')
const flows = [
  [start[0], edit, backMac, [t('PC의 표를 고쳤고 입력은 맥으로 돌아왔습니다.', 'The PC sheet is updated. Input is back on your Mac.'), again]],
  [start[1], start[2], edit, backPC, [t('맥의 표를 고쳤고 입력은 PC로 돌아왔습니다. 연결이 끊기면 수신은 꺼집니다.', 'The Mac sheet is updated. Input is back on your PC. A disconnect turns receiving off.'), again]]
]
let direction = 0
let step = 0
function draw(interrupted = false) {
  const flow = flows[direction]
  const done = step === flow.length - 1
  document.getElementById("after-demo").hidden = !done
  const away = step >= flow.length - 3 && !done
  demo.dataset.step = step
  demo.querySelectorAll('.screen').forEach((panel, index) => {
    const sender = index === direction
    const active = away !== sender
    panel.classList.toggle('current', active)
    panel.querySelector('.role').textContent = active ? t('입력 중', 'Input here') : t('대기', 'Idle')
    panel.querySelector('.origin').hidden = !sender
    panel.querySelector('.target').hidden = sender
    panel.querySelector('.origin').textContent = direction ? t('내 키보드', 'My keyboard') : t('입력판', 'Input pad')
    panel.querySelector('.target span').textContent = direction && !step ? t('수신 꺼짐','Receiving off') : t('회의 시간', 'Meeting')
    panel.querySelector('.target b').className = sender ? '' : 'time'
    panel.querySelector('.target b').textContent = direction && !step ? 'Desk PC' : step >= flow.length - 2 ? '10:30' : '10:00'
  })
  demo.querySelector('.progress').textContent = done ? t('복귀 완료', 'Back at your keyboard') : (step + 1) + ' / ' + (flow.length - 1)
  instruction.textContent = interrupted ? t('연결이 끊겨 수신이 꺼졌습니다. 예시가 초기화됐습니다. PC 이름을 확인한 뒤 다시 허용하세요.', 'Disconnected. Receiving is off and the example has reset. Check the PC name and allow receiving again.') : flow[step][0]
  next.textContent = flow[step][1]
  disconnect.hidden = !direction || !step
}
function showDirection(index) {
  direction = index
  step = 0
  directions.forEach((panel, i) => {
    panel.hidden = i !== index
    choices.children[i].setAttribute('aria-pressed', String(i === index))
  })
  draw()
}
Array.from(choices.children).forEach((button, i) => button.addEventListener('click', () => { showDirection(i); history.replaceState(null, "", i ? "#pc" : "#mac") }))
next.addEventListener('click', () => {
  step = (step + 1) % flows[direction].length
  draw()
})
disconnect.addEventListener('click', () => {
  step = 0
  draw(true)
})
showDirection(location.hash === "#pc" || location.hash === "#from-pc" ? 1 : 0)
demo.hidden = choices.hidden = false
window.addEventListener('hashchange', () => {
  if (['#pc', '#mac', '#from-pc', '#from-mac'].includes(location.hash)) {
    showDirection(location.hash.endsWith('pc') ? 1 : 0)
  }
})
const fit = document.getElementById('fit')
const items = Array.from(fit.querySelectorAll('select'))
const answer = document.getElementById('answer')
function checkFit() {
  const blockers = items.filter(item => item.value === 'no')
  const pending = items.filter(item => !item.value).length
  answer.dataset.state = blockers.length ? 'blocked' : pending ? 'unknown' : 'preview'
  const title = document.createElement('strong')
  title.textContent = blockers.length ? t('먼저 해결할 조건이 있습니다.', 'Some requirements are not met.') :
    pending ? t('아직 확인할 조건이 ' + pending + '개 있습니다.', pending + ' of 5 checks remaining.') :
    t('선택한 답으로는 기본 조건이 맞습니다. 실제 연결 여부는 두 기기에서 확인해야 합니다.', 'Your answers match the basic requirements. A real connection still needs to be tested.')
  answer.replaceChildren(title, t('맥 앱은 출시 전입니다. 윈도우 앱만으로는 쓸 수 없습니다.', 'The Mac app is pending release. The Windows app cannot work alone.'))
  if (blockers.length) {
    const list = document.createElement('ul')
    for (const item of blockers) {
      const li = document.createElement('li')
      li.textContent = item.dataset.reason
      list.append(li)
    }
    answer.append(list)
  }
}
fit.addEventListener('change', checkFit)
document.getElementById('clear-fit').addEventListener('click', () => {
  items.forEach(item => item.value = '')
  checkFit()
})
checkFit()
fit.hidden = document.getElementById('fit-link').hidden = false
