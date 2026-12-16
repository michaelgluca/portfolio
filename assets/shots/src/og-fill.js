// Fills og.html from its query string. Kept in a file so no inline script is needed.
(function () {
  var q = new URLSearchParams(location.search);
  var title = q.get('title') || '';
  var h1 = document.getElementById('title');
  h1.textContent = title;
  if (title.length > 30) h1.className = 'long';
  document.getElementById('tags').textContent = q.get('tags') || '';
  document.getElementById('img').src = 'png/' + (q.get('img') || 'field-tablet') + '.png';
})();
