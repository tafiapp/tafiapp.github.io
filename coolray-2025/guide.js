const day = document.getElementById('car-date');
const hour = document.getElementById('car-time');
const device = document.getElementById('now');
const result = document.getElementById('difference');
const pad = n => String(n).padStart(2, '0');
let automatic = true;

function refresh() {
  const now = new Date();
  const date = [now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-');
  const time = pad(now.getHours()) + ':' + pad(now.getMinutes());
  device.dateTime = date + 'T' + time;
  device.textContent = date.split('-').reverse().join('/') + ' · ' + time;
  if (automatic) {
    day.value = date;
    hour.value = time;
    result.textContent = 'Nếu giờ xe khác, hãy chỉnh hai ô trên theo đồng hồ xe.';
    return;
  }
  if (!day.value || !hour.value || !day.validity.valid || !hour.validity.valid) {
    result.textContent = 'Chọn đủ ngày và giờ trên xe.';
    return;
  }
  const minutes = (day.valueAsNumber + hour.valueAsNumber - Date.parse(date + 'T' + time + 'Z')) / 60000;
  result.textContent = minutes === 0 ? 'Hai đồng hồ trùng nhau.' :
    'Giờ bạn nhập ' + (minutes > 0 ? 'nhanh' : 'chậm') + ' hơn giờ thiết bị ' + Math.abs(minutes).toLocaleString('vi-VN') + ' phút.';
}
day.oninput = hour.oninput = () => { automatic = false; refresh(); };
document.getElementById('sync').onclick = () => { automatic = true; refresh(); };
refresh();
setInterval(refresh, 10000);

const photo = document.getElementById('photo');
const pan = photo.querySelector('.pan');
function resizePhoto(size) {
  pan.dataset.size = size;
  for (const control of photo.querySelectorAll('button[data-size]')) {
    control.setAttribute('aria-pressed', String(control.dataset.size === size));
  }
  const mark = pan.querySelector('rect').getBoundingClientRect();
  const view = pan.getBoundingClientRect();
  pan.scrollLeft += mark.left + mark.width / 2 - view.left - pan.clientWidth / 2;
  pan.scrollTop += mark.top + mark.height / 2 - view.top - pan.clientHeight / 2;
}
if (photo.showModal) {
  for (const control of photo.querySelectorAll('button[data-size]')) {
    control.onclick = () => resizePhoto(control.dataset.size);
  }
  for (const link of document.querySelectorAll('.shot')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const frame = link.querySelector('.frame').cloneNode(true);
      frame.querySelector('img').loading = 'eager';
      pan.replaceChildren(frame);
      document.getElementById('photo-title').textContent = link.querySelector('span').textContent;
      photo.showModal();
      resizePhoto('read');
    });
  }
  photo.addEventListener('click', event => {
    if (event.target === photo) photo.close();
  });
}
