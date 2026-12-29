// glass popup used by the website and the admin
function glassPopup(title, text, yesLabel, onYes) {
  const veil = document.createElement('div');
  veil.className = 'veil';
  veil.innerHTML = '<div class="pop" role="dialog"><h3></h3><p></p><button type="button" class="no">Close</button><button type="button" class="yes"></button></div>';
  veil.querySelector('h3').textContent = title;
  veil.querySelector('p').textContent = text;
  veil.querySelector('.yes').textContent = yesLabel;
  veil.querySelector('.no').onclick = () => veil.remove();
  veil.querySelector('.yes').onclick = () => { veil.remove(); onYes(); };
  document.body.appendChild(veil);
}
