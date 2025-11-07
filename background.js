// background.js — icon + badge
chrome.runtime.onMessage.addListener((msg)=>{
  if(msg && msg.action==='updateIcon'){
    const color = (msg.value && msg.value.color) || '#777';
    const sizes = [16,32,48,128];
    const dict = {};
    for(const s of sizes){ dict[s] = drawIcon(color, s); }
    chrome.action.setIcon({ imageData: dict });
  }
  if(msg && msg.action==='updateBadge'){
    const text = (msg.value && msg.value.text) || '';
    const bg = (msg.value && msg.value.backgroundColor) || '#777';
    chrome.action.setBadgeText({ text });
    chrome.action.setBadgeBackgroundColor({ color: bg });
  }
});
function drawIcon(color, size){
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,size,size);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(size/2, size/2, size/2, 0, 2*Math.PI);
  ctx.fill();
  return ctx.getImageData(0,0,size,size);
}
