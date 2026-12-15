const $ = (selector, root = document) => root.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';

const root = document.documentElement;
function theme(dark) {
  root.classList.toggle('dark', dark);
  all('#gallery .screen').forEach(img => { img.src = screenshot(img.dataset.id, dark); });
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').setAttribute('aria-label', dark ? 'Bật giao diện sáng' : 'Bật giao diện tối');
}
let mode;
try { mode = localStorage.getItem('tafi-theme'); } catch {}
const preference = matchMedia('(prefers-color-scheme:dark)');
theme(mode ? mode === 'dark' : preference.matches);
preference.addEventListener('change', e => { if (!mode) theme(e.matches); });
$('#theme').onclick = () => {
  mode = root.classList.contains('dark') ? 'light' : 'dark';
  theme(mode === 'dark');
  try { localStorage.setItem('tafi-theme', mode); } catch {}
};

const nav = $('#nav');
const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  menu.innerHTML = icon(open ? 'close' : 'hamburger');
  nav.classList.toggle('open', open);
}
menu.onclick = () => {
  toggleMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) $('a', nav).focus({preventScroll:true});
};
document.addEventListener('click', e => {
  if (nav.classList.contains('open') && !e.composedPath().includes(menu)) toggleMenu(false);
});
document.addEventListener('focusin', e => {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
});
const sections = all('main > section');
function highlight() {
  const atEnd = scrollY + innerHeight >= root.scrollHeight - 4;
  const active = atEnd ? sections.at(-1) : sections.filter(x => x.getBoundingClientRect().top < Math.max(100, innerHeight * 0.33)).at(-1) || sections[0];
  for (const a of all('nav a')) {
    if (a.hash === '#' + active.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});

// Direct screen captures from the Android UI test, in the order of MainActivity.NAV_ORDER.
const slides = [
  ['overview','Tổng quan','Theo dõi pin cao áp, ắc quy 12 V, quãng đường còn lại và nhiệt độ trong xe.'],
  ['settings','Cài đặt','Chọn chế độ lái, mức thu hồi năng lượng và giới hạn sạc AC.'],
  ['projection','AA & CarPlay','Xem các tùy chọn kết nối điện thoại qua Android Auto và Apple CarPlay.'],
  ['apps','Ứng dụng','Quản lý ứng dụng đã cài, duyệt tệp USB hoặc cài ứng dụng qua mã QR.'],
  ['steering','Phím vô lăng','Xem cách gán thao tác điều chỉnh nhiệt độ, tốc độ quạt và nhạc cho từng phím.'],
  ['widgets','Tiện ích','Tùy chỉnh các tiện ích hiển thị nhanh thông tin xe và điều khiển thường dùng.'],
  ['status','Thanh trạng thái','Chọn các chỉ số và biểu tượng cần hiển thị trên thanh trạng thái.'],
  ['store','Kho ứng dụng','Màn hình kho khi máy ảo ngoại tuyến. Danh sách ứng dụng cần kết nối với máy chủ.'],
  ['sounds','Âm thanh','Tùy chỉnh âm thanh khóa và mở cửa, chọn chế độ phát và quản lý âm báo.'],
  ['service','Dịch vụ & bảo trì','Xem các công cụ bảo trì và trạng thái dịch vụ của Tafi Auto.'],
  ['info','Giới thiệu','Xem phiên bản ứng dụng, thông tin hỗ trợ và liên hệ với nhà phát triển.'],
  ['climate','Điều hòa','Xem các tùy chọn điều hòa khi mục này được bật trong cài đặt.']
].map(([id,title,text]) => ({id,title,text}));

function screenshot(id, dark) {
  return 'assets/screens/'+(dark?'dark/':'')+id+'.png';
}
function preview(item, dark = root.classList.contains('dark')) {
  return '<span class="device"><img class="screen" data-id="'+item.id+'" width="1920" height="896" src="'+screenshot(item.id,dark)+'" alt="Màn hình '+item.title+' trong Tafi Auto"></span>';
}
const contact = $('#contact');
$('#header-contact').onclick = $('#open-contact').onclick = () => contact.showModal();
$('#close-contact').onclick = () => contact.close();
contact.onclick = e => { if (e.target === contact) contact.close(); };

const dialog = $('#gallery-dialog');
const gallery = $('#gallery');
let start = 0, current = 0, count, expanded = false, nightShot = false;
const cycle = n => (n+slides.length)%slides.length;
function renderGallery() {
  count = Number(getComputedStyle(root).getPropertyValue('--count'));
  gallery.innerHTML = Array.from({length:expanded ? slides.length : count},(_,i) => {
    const index = expanded ? i : cycle(start+i), item = slides[index];
    return '<button class="slide" data-index="'+index+'" aria-label="Phóng to giao diện '+item.title+'">'+preview(item)+'<span class="slide-name">'+item.title+icon('expand')+'</span><span class="slide-text">'+item.text+'</span></button>';
  }).join('');
  $('#progress').textContent = expanded ? 'Tất cả '+slides.length+' màn hình' : 'Màn hình '+(start+1)+' trên '+slides.length+', '+slides[start].title;
}
$('#view-all').onclick = e => {
  expanded = !expanded;
  e.currentTarget.setAttribute('aria-expanded',String(expanded));
  e.currentTarget.textContent = expanded ? 'Thu gọn' : 'Xem tất cả '+slides.length+' màn hình';
  $('#giao-dien .controls').hidden = expanded;
  renderGallery();
  $('#giao-dien').scrollIntoView();
  if (expanded) $('.slide').focus({preventScroll:true});
};
function show(index) {
  current = index;
  if (!dialog.open) nightShot = root.classList.contains('dark');
  const slide = slides[index];
  $('#zoom').innerHTML = preview(slide,nightShot);
  const toggle = $('#shot-theme');
  toggle.innerHTML = icon(nightShot ? 'sun' : 'moon');
  toggle.title = nightShot ? 'Xem ảnh giao diện sáng' : 'Xem ảnh giao diện tối';
  toggle.setAttribute('aria-label',toggle.title);
  $('#zoom').scrollTo(0,0);
  $('#slide-title').textContent = slide.title;
  $('#slide-number').textContent = 'Ảnh '+(current+1)+' / '+slides.length;
  $('#slide-desc').textContent = slide.text;
  if (!dialog.open) dialog.showModal();
}
function move(by) {
  if (dialog.open) show(cycle(current+by));
  else if (!expanded) {
    const focused = gallery.contains(document.activeElement);
    start = cycle(start+by);
    renderGallery();
    if (focused) $('.slide').focus({preventScroll:true});
  }
}
$('#watch').onclick = () => show(0);
$('#shot-theme').onclick = () => {
  nightShot = !nightShot;
  show(current);
};
function magnify(on) {
  $('#magnify').setAttribute('aria-pressed',String(on));
  $('#zoom').classList.toggle('enlarged',on);
  $('#zoom').tabIndex = on ? 0 : -1;
  $('#zoom').scrollTo(0,0);
}
$('#magnify').onclick = () => magnify(!$('#zoom').classList.contains('enlarged'));
dialog.onclose = () => magnify(false);
$('#close-button').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
gallery.onclick = e => {
  const slide = e.target.closest('.slide');
  if (slide) show(Number(slide.dataset.index));
};
all('.prev').forEach(b => b.onclick = () => move(-1));
all('.next').forEach(b => b.onclick = () => move(1));
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
  if (e.target === $('#zoom') && e.target.classList.contains('enlarged')) return;
  if (!dialog.open && (!$('#giao-dien').contains(e.target) || expanded)) return;
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault();
    move(e.key==='ArrowRight'?1:-1);
  }
});
for (const el of [gallery,$('#zoom')]) {
  let point;
  el.addEventListener('touchstart', e => { point = e.touches.length===1 ? e.touches[0] : null; }, {passive:true});
  el.addEventListener('touchend', e => {
    if (!point || el.classList.contains('enlarged')) return;
    const dx = e.changedTouches[0].clientX - point.clientX;
    const dy = e.changedTouches[0].clientY - point.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) move(dx>0?-1:1);
    point = null;
  }, {passive:true});
}
window.addEventListener('resize', () => {
  if (count !== Number(getComputedStyle(root).getPropertyValue('--count'))) renderGallery();
  highlight();
});
renderGallery();
highlight();

// Direct links always reveal the relevant instruction.
function reveal(hash) {
  const step = document.getElementById(hash.slice(1));
  if (step?.id === 'ma-menu' || step?.id === 'khoi-dong-lai') {
    $('#mo-adb').open = true;
    (step.id === 'ma-menu' ? $('#issued-code') : step).focus({preventScroll:true});
    step.scrollIntoView({block:'start'});
    return;
  }
  if (!step?.matches('.steps details')) return;
  step.open = true;
  $('summary',step).focus({preventScroll:true});
  step.scrollIntoView({block:'start'});
}
all('a[href^="#"]').forEach(a => a.addEventListener('click', () => reveal(a.hash)));
window.addEventListener('hashchange', () => reveal(location.hash));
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

reveal(location.hash);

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
const ip = $('#ip');
const commands = $('#commands');
function updateCommands() {
  const address = ip.value.trim();
  const parts = address.split('.');
  const valid = parts.length === 4 && parts.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && +x < 256)
    && (parts[0]==='10' || (parts[0]==='192' && parts[1]==='168') || (parts[0]==='172' && +parts[1]>=16 && +parts[1]<=31));
  ip.setAttribute('aria-invalid', String(!!address && !valid));
  $('#ip-hint').textContent = !address ? 'Nhập IP để tạo lệnh trên trình duyệt. Trang không kết nối với xe.' :
    valid ? 'Chạy lần lượt từng lệnh trên máy tính của bạn.' :
    'Hãy nhập IPv4 mạng riêng của xe, ví dụ 192.168.1.25, không kèm cổng.';
  commands.hidden = !valid;
  commands.replaceChildren();
  if (!valid) return;
  const adb = os==='win' ? '.\\adb.exe ' : './adb ';
  const target = address+':5555';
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
ip.oninput = updateCommands;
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


