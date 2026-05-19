// ucitavanje express modula i routera
var express = require('express');
var router = express.Router();

// ucitavanje user kontrolera
var userController = require('../controllers/userController');

// middleware za proveru login-a
function requiresLogin(req, res, next) {
  // ako postoji sesija i userId nastavi dalje
  if (req.session && req.session.userId) {
    return next();
  }

  // ako nije ulogovan vrati gresku
  var err = new Error('Za dostop do te strani se morate prijaviti.');
  err.status = 401;
  return next(err);
}

router.get('/login', userController.showLogin);

router.get('/register', userController.showRegister);

router.post('/login', userController.login);

router.get('/profile', requiresLogin, userController.profile);

router.get('/logout', userController.logout);

// ruta za kreiranje korisnika
router.post('/', userController.create);

module.exports = router;