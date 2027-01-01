// cards slide in as you scroll
const watcher = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) $(e.target).removeClass('hide'); });
});
$('.reveal').addClass('hide').each(function () { watcher.observe(this); });

const pill = $('.liquid');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function draw(s, animate) {
  const ease = '.35s cubic-bezier(.2,.8,.2,1)';
  pill.show().css({
    transition: animate && !calm ? `transform ${ease}, width ${ease}` : 'none',
    transform: `translate(${s.x}px, ${s.y}px)`, width: s.w, height: s.h
  });
}

function settle() {
  const link = $('.pills .nav-link.active')[0];
  if (!link || !link.offsetWidth) { pill.hide(); return; }
  const box = $('.pills')[0].getBoundingClientRect();
  const r = link.getBoundingClientRect();
  const now = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  const old = JSON.parse(sessionStorage.getItem('pill'));
  if (old) { draw(old, false); pill[0].getBoundingClientRect(); }
  draw(now, true);
  sessionStorage.setItem('pill', JSON.stringify(now));
}

$('#menu').on('shown.bs.collapse', settle);
$(window).on('load resize', settle);

// show a spinner while a form is sending
$('.form-card form').on('submit', function () {
  $(this).find('.btn-accent').addClass('sending').append('…');
});
