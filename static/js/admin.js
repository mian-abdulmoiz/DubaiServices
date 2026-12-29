// success messages become popups that fade away
document.querySelectorAll('.messagelist li').forEach(li => {
  const toast = document.createElement('div');
  toast.className = 'toast-pop';
  toast.textContent = li.textContent;
  document.body.appendChild(toast);
});

// glass popup before going to a delete page
document.querySelectorAll('a.deletelink, a.inlinedeletelink').forEach(link => {
  link.addEventListener('click', e => {
    if (!link.getAttribute('href') || link.getAttribute('href') === '#') return;
    e.preventDefault();
    glassPopup('Delete this item?', 'You can check the details on the next page.', 'Continue', () => location.href = link.href);
  });
});

// welcome popup on the main dashboard, once per visit
if (document.body.classList.contains('dashboard') && !sessionStorage.getItem('adminHello')) {
  sessionStorage.setItem('adminHello', '1');
  glassPopup('Welcome, Moiz', 'Manage bookings, services, areas and users here.', 'View bookings', () => location.href = '/admin/myapp/booking/');
}
