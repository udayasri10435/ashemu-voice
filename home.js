'use strict'
const el = id => document.getElementById(id)
const samples = [
  ['Natural', 'ආයුබෝවන්! අද අපි ලස්සන කතාවක් අහමු.'],
  ['Calm', 'ඇස් දෙක වහගෙන හෙමින් හුස්මක් ගන්න.'],
  ['Presenter', 'අද වැඩසටහනට ඔබ සැම සාදරයෙන් පිළිගන්නවා.']
]
const audio = new Audio(), canvas = el('wave'), ctx = canvas.getContext('2d')
let index = 0, samplesPCM, frame
function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, scale = devicePixelRatio
  canvas.width = w * scale
  canvas.height = h * scale
  ctx.scale(scale, scale)
  const pct = audio.currentTime / audio.duration || 0
  el('seek').value = pct * 1000
  const n = Math.floor(w / 5)
  if (!samplesPCM) return
  const step = Math.floor(samplesPCM.length / n)
  for (let i = 0; i < n; i++) {
    let peak = 0
    for (let j = i*step; j < (i+1)*step; j+=3) peak = Math.max(peak,Math.abs(samplesPCM[j]))
    const bar = 4 + (h-5)*Math.min(1,Math.sqrt(peak/31000))
    ctx.fillStyle = i/n < pct ? '#ed5939' : '#263e3e'
    ctx.beginPath()
    ctx.roundRect(i*w/n+1,(h-bar)/2,3,bar,2)
    ctx.fill()
  }
}
function loop() {
  draw()
  if (!audio.paused) frame = requestAnimationFrame(loop)
}
function update() {
  el('play').setAttribute('aria-label',audio.paused ? 'Play demo' : 'Pause demo')
  el('glyph').setAttribute('d',audio.paused ? 'M7 4 20 12 7 20Z' : 'M6 5h4v14H6zM14 5h4v14h-4z')
  cancelAnimationFrame(frame)
  loop()
}
const play = () => audio.play().catch(err => {
  if (err.name !== 'AbortError') el('phrase').textContent = 'Audio unavailable. Try reloading this page.'
})
function select(i) {
  const resume = !audio.paused
  index = (i + samples.length) % samples.length
  const [name, text] = samples[index]
  el('style').textContent = name
  el('phrase').textContent = text
  el('number').textContent = '0'+(index+1)+' of 03'
  samplesPCM = null
  audio.src = './'+name.toLowerCase()+'.wav'
  const url = audio.src
  fetch(url).then(r=>r.arrayBuffer()).then(buffer=>{
    if (url!==audio.src) return
    samplesPCM = new Int16Array(buffer,44)
    draw()
  }).catch(()=>{})
  if (resume) play()
}
audio.onloadedmetadata = () => { el('duration').textContent = '0:0'+Math.round(audio.duration) }
audio.onplay = audio.onpause = update
audio.onended = () => {audio.currentTime=0; update()}
audio.onseeked = draw
el('seek').oninput = event => {
  if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * event.target.value/1000
  draw()
}
el('play').onclick = () => audio.paused ? play() : audio.pause()
el('previous').onclick = () => select(index-1)
el('next').onclick = () => select(index+1)
new ResizeObserver(draw).observe(canvas)
select(0)

function listen() {
  el('demo').scrollIntoView({block:'center'})
  el('play').focus({preventScroll:true})
  if (audio.paused) play()
}
el('enter').onclick = listen
if (el('listen')) el('listen').onclick = listen
document.querySelector('[href="#demo"]').onclick = () => el('play').focus()
