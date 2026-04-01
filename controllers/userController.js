// ucitavanje user modela
var UserModel = require('../models/userModel');

// export funkcija kontrolera
module.exports = {

  // registracija korisnika
  create: function(req, res) {
    // kreiranje novog korisnika
    var user = new UserModel({
      username: req.body.username,
      email: req.body.email,
      password: req.body.password
    });

    // cuvanje u bazu
    user.save(function(err) {
      if (err) {
        return res.redirect('/users/register?error=Registracija ni uspela. Uporabniško ime ali email morda že obstaja.');
      }

      return res.redirect('/users/login?success=Registracija je uspela. Zdaj se lahko prijavite.');
    });
  },

  // prikaz login stranice
  showLogin: function(req, res) {
    res.render('user/login', {
      title: 'Prijava'
    });
  },

  // prikaz register stranice
  showRegister: function(req, res) {
    res.render('user/register', {
      title: 'Registracija'
    });
  },

  // login korisnika
  login: function(req, res, next) {
    // autentikacija preko modela
    UserModel.authenticate(req.body.username, req.body.password, function(error, user) {

      if (error || !user) {
        return res.redirect('/users/login?error=Napačno uporabniško ime ali geslo.');
      }

      // cuvanje podataka u sesiju
      req.session.userId = user._id;
      req.session.username = user.username;

      // redirekcija na profil
      return res.redirect('/users/profile?success=Uspešno ste prijavljeni.');
    });
  },

  // prikaz profila
  profile: function(req, res, next) {
    // trazenje korisnika po id iz sesije
    UserModel.findById(req.session.userId).exec(function(error, user) {

      if (error) {
        return next(error);
      }

      if (user === null) {
        var err = new Error('Uporabnik ni avtoriziran.');
        err.status = 401;
        return next(err);
      }

      return res.render('user/profile', {
        title: 'Moj profil',
        username: user.username,
        email: user.email
      });
    });
  },

  // logout korisnika
  logout: function(req, res, next) {

    // ako nema sesije samo redirekcija
    if (!req.session) {
      return res.redirect('/?success=Uspešno ste odjavljeni.');
    }

    req.session.destroy(function(err) {
      if (err) {
        return next(err);
      }

      return res.redirect('/?success=Uspešno ste odjavljeni.');
    });
  }
};