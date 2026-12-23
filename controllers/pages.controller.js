// Static pages

// GET /
function home(req, res) {
  res.render('home', { title: 'Home' });
}

// GET /about
function about(req, res) {
  res.render('about', { title: 'About' });
}

module.exports = { home, about };
