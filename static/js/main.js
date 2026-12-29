// cards slide in as you scroll
const watcher = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) $(e.target).removeClass('hide'); });
});
$('.reveal').addClass('hide').each(function () { watcher.observe(this); });

// the front edge of the pill moves first, so it stretches like liquid
const pill = $('.liquid');
let lastLeft = 0;

function movePill(link) {
  if (!link || !link.offsetWidth) { pill.hide(); return; }
  const box = $('.pills')[0].getBoundingClientRect();
  const r = link.getBoundingClientRect();
  const left = r.left - box.left;
  const goingRight = left > lastLeft;
  const fast = '.25s', slow = '.55s cubic-bezier(.3,1.4,.5,1)';
  pill.show().css({
    transition: `left ${goingRight ? slow : fast}, right ${goingRight ? fast : slow}, top .3s, bottom .3s`,
    left: left, right: box.right - r.right,
    top: r.top - box.top, bottom: box.bottom - r.bottom
  });
  lastLeft = left;
}

const resetPill = () => movePill($('.pills .nav-link.active')[0]);
$('.pills .nav-link').on('mouseenter focus', function () { movePill(this); });
$('.pills').on('mouseleave', resetPill);
$('#menu').on('shown.bs.collapse', resetPill);
$(window).on('load resize', resetPill);

// ask before logging out
$('form[action$="logout/"]').on('submit', function (e) {
  e.preventDefault();
  glassPopup('Logout?', 'You will need to sign in again.', 'Logout', () => this.submit());
});

// welcome offer, once per visit, on the home page
if (location.pathname === '/' && !sessionStorage.getItem('welcomed')) {
  setTimeout(() => {
    sessionStorage.setItem('welcomed', '1');
    glassPopup('Need a technician?', 'Choose a service, area and date in a minute.', 'Book a visit', () => location.href = '/book/');
  }, 2500);
}

// show a spinner while a form is sending
$('.form-card form').on('submit', function () {
  $(this).find('.btn-accent').addClass('sending').append('…');
});
