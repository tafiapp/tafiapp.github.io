const carDate = $('#car-date');
const carTime = $('#car-time');
const clockDisplay = $('#local-time');
const clockStatus = $('#clock-status');
let followClock = true;
const twoDigits = number => String(number).padStart(2,'0');
function selectedTime() {
  if (!carDate.value || !carTime.value || !carDate.validity.valid || !carTime.validity.valid) return '';
  return carTime.value + ' ngày ' + carDate.value.split('-').reverse().join('/');
}
function syncClock() {
  const now = new Date();
  const date = [now.getFullYear(),twoDigits(now.getMonth()+1),twoDigits(now.getDate())].join('-');
  const time = twoDigits(now.getHours()) + ':' + twoDigits(now.getMinutes());
  clockDisplay.dateTime = date + 'T' + time;
  clockDisplay.textContent = date.split('-').reverse().join('/') + ' · ' + time;
  if (followClock && (carDate.value !== date || carTime.value !== time)) {
    carDate.value = date;
    carTime.value = time;
    updateIssuedCode();
  }
}
function setClockMode(follow) {
  followClock = follow;
  if (follow) syncClock();
  updateIssuedCode();
  clockStatus.textContent = follow ? 'Đang dùng giờ thiết bị. Bạn có thể chỉnh lại nếu đồng hồ xe khác.' :
    selectedTime() ? 'Đã chọn ' + selectedTime() + '.' : 'Chọn đầy đủ ngày và giờ trên màn hình xe.';
}
carDate.oninput = carTime.oninput = () => setClockMode(false);
$('#clock-now').onclick = () => setClockMode(true);
const issued = $('#issued-code');
const copyIssued = $('#copy-issued');
const codeHint = $('#issued-hint');
const defaultHint = codeHint.textContent;
function updateIssuedCode() {
  const valid = carDate.value && carTime.value && carDate.validity.valid && carTime.validity.valid;
  let code = '';
  if (valid) {
    const [, month, day] = carDate.value.split('-').map(Number);
    const hour = Number(carTime.value.split(':')[0]);
    code = '#*' + twoDigits(month + 10) + twoDigits(day) + twoDigits(hour % 12 || 12);
  }
  if (issued.value !== code) {
    issued.value = code;
    codeHint.textContent = code ? defaultHint : 'Chọn đầy đủ ngày và giờ trên xe để tính mã.';
  }
  copyIssued.disabled = !code;
}
copyIssued.onclick = async () => {
  const value = issued.value.trim();
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    codeHint.textContent = 'Đã sao chép mã.';
  } catch {
    issued.focus();
    issued.select();
    codeHint.textContent = 'Đã chọn mã. Dùng chức năng sao chép trên thiết bị.';
  }
};
setClockMode(true);
setInterval(syncClock, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncClock(); });



const methods = all('.install-method button');
for (const button of methods) {
  button.onclick = () => {
    for (const option of methods) {
      const selected = option === button;
      option.setAttribute('aria-pressed', String(selected));
      document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
    }
    $('#install-focus').setAttribute('x', button === methods[0] ? '394' : '770');
  };
}

let os = 'win';
const commands = $('#commands');
function updateCommands() {
  commands.replaceChildren();
  const adb = os==='win' ? '.\\adb.exe ' : './adb ';
  const target = 'IP_XE:5555';
  const lines = [
    ['Kết nối với màn hình xe',adb+'connect '+target],
    ['Kiểm tra dòng '+target+'. Chỉ tiếp tục khi trạng thái là device.',adb+'devices'],
    ['Cài APK và chờ thông báo Success.',adb+'-s '+target+' install -r UngDung.apk'],
    ['Ngắt phiên ADB trên máy tính',adb+'disconnect '+target]
  ];
  lines.forEach(([label,cmd],i) => {
    const block = document.createElement('div');
    block.innerHTML = '<p></p><div class="code"><code></code><button aria-label="Sao chép lệnh '+(i+1)+'">'+icon('copy')+'</button></div><span role="status"></span>';
    $('p',block).textContent = label;
    $('code',block).textContent = cmd;
    const copy = $('button',block);
    copy.onclick = async () => {
      const status = $('[role=status]',block);
      try {
        await navigator.clipboard.writeText(cmd);
        copy.innerHTML = icon('check');
        status.className = 'sr';
        status.textContent = 'Đã sao chép lệnh '+(i+1);
        setTimeout(()=>{ copy.innerHTML = icon('copy'); status.textContent=''; },1800);
      } catch {
        const range = document.createRange();
        range.selectNodeContents($('code',block));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        status.className = '';
        status.textContent = 'Đã chọn lệnh. Dùng chức năng sao chép của thiết bị.';
      }
    };
    commands.append(block);
  });
}

all('[data-os]').forEach(b => b.onclick = () => {
  os = b.dataset.os;
  all('[data-os]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.os === os)));
  $('#cmd-help').hidden = os !== 'win';
  $('#terminal-help').hidden = os === 'win';
  $('#format').hidden = os !== 'win';
  $('#format-mac').hidden = os !== 'mac';
  updateCommands();
});
updateCommands();

const sizes = all('.usb-size button');
for (const button of sizes) {
  button.onclick = () => {
    for (const option of sizes) {
      option.setAttribute('aria-pressed', String(option === button));
      document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
    }
  };
}
