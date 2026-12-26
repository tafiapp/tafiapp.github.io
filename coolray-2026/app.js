const $ = (selector, root = document) => root.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';

const root = document.documentElement;
function theme(dark) {
  root.classList.toggle('dark', dark);
  for (const button of all('[data-theme]')) {
    button.setAttribute('aria-pressed',String(button.dataset.theme === (dark ? 'dark' : 'light')));
  }
  all('#gallery .screen').forEach(img => { img.src = screenshot(img.dataset.id, dark); });
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').setAttribute('aria-label', dark ? 'Bật giao diện sáng' : 'Bật giao diện tối');
}
let mode;
try { mode = localStorage.getItem('tafi-coolray-2026-theme'); } catch {}
const preference = matchMedia('(prefers-color-scheme:dark)');
theme(mode ? mode === 'dark' : preference.matches);
preference.addEventListener('change', e => { if (!mode) theme(e.matches); });
function selectTheme(next) {
  mode = next;
  theme(mode === 'dark');
  try { localStorage.setItem('tafi-coolray-2026-theme', mode); } catch {}
}
$('#theme').onclick = () => selectTheme(root.classList.contains('dark') ? 'light' : 'dark');
for (const button of all('[data-theme]')) {
  button.onclick = () => selectTheme(button.dataset.theme);
}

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

const slides = [
  ["overview", "Tổng quan", "Xem lượng xăng còn lại, vòng tua máy, điện áp ắc quy 12 V và nhiệt độ trong xe."],
  ["fuel", "Chi phí xăng", "Theo dõi các lần đổ xăng, số lít và chi phí nhiên liệu theo tháng."],
  ["settings", "Cài đặt", "Chọn chế độ lái, mức trợ lực vô lăng và cách mở camera khi bật xi nhan."],
  ["projection", "AA & CarPlay", "Quản lý kết nối không dây cho Android Auto và Apple CarPlay."],
  ["apps", "Ứng dụng", "Quản lý ứng dụng đã cài, duyệt tệp USB hoặc cài ứng dụng qua mã QR."],
  ["steering", "Phím vô lăng", "Gán chức năng điều chỉnh nhiệt độ, quạt gió và nhạc cho từng phím."],
  ["widgets", "Tiện ích", "Chọn kiểu tiện ích, kích thước biểu tượng, tên và đường viền."],
  ["status", "Thanh trên & dưới", "Chọn các mục hiển thị và số lối tắt trên thanh dưới."],
  ["journey", "Hành trình", "Xem các mốc bảo dưỡng, hạng mục cần làm và chi phí dự kiến."],
  ["energy", "Bình xăng", "Đặt dung tích bình theo xe để Tafi Auto ước tính lượng xăng còn lại."],
  ["store", "Kho ứng dụng", "Kho cần kết nối mạng. Ảnh chụp khi giả lập chưa tải được danh sách ứng dụng."],
  ["info", "Giới thiệu", "Kiểm tra phiên bản, quyền sử dụng tính năng và các nhóm cộng đồng."]
].map(([id,title,text]) => ({id,title,text}));

function screenshot(id, dark) {
  return 'assets/screens/'+(dark?'dark/':'')+id+'.png';
}
function preview(item, dark = root.classList.contains('dark')) {
  return '<span class="device"><img class="screen" data-id="'+item.id+'" width="1920" height="1080" src="'+screenshot(item.id,dark)+'" alt="Màn hình '+item.title+' trong Tafi Auto"></span>';
}
const contact = $('#contact');
for (const trigger of all('[aria-controls="contact"]')) trigger.onclick = () => contact.showModal();
$('#close-contact').onclick = () => contact.close();
contact.onclick = e => { if (e.target === contact) contact.close(); };

$('#view-all').textContent = 'Xem tất cả '+slides.length+' màn hình';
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
  if (step?.id === 'khoi-dong-lai') {
    step.closest('details').open = true;
    step.focus({preventScroll:true});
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
reveal(location.hash);

const methods = all('.install-method button');
function selectMethod(active) {
  for (const button of methods) {
    button.setAttribute('aria-pressed', String(button === active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
  }
  $('#install-focus').setAttribute('x', active === methods[0] ? '404' : '778');
}
for (const button of methods) button.onclick = () => selectMethod(button);
for (const link of all('header a[href="#cai-app"]')) {
  link.addEventListener('click', () => selectMethod(methods[0]));
}
