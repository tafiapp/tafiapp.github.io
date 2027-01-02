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
