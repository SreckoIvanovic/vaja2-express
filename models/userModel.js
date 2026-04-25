// ucitavanje modula
var mongoose = require('mongoose');
var bcrypt = require('bcrypt');

var Schema = mongoose.Schema;

// definicija user modela
var UserSchema = new Schema({

  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  }
});

// hash sifre pre cuvanja u bazu
UserSchema.pre('save', function(next) {
  var user = this;

  // ako sifra nije menjana preskoci
  if (!user.isModified('password')) {
    return next();
  }

  // hashovanje sifre
  bcrypt.hash(user.password, 10, function(err, hash) {
    if (err) {
      return next(err);
    }
    user.password = hash;
    next();
  });
});

// funkcija za autentikaciju korisnika
UserSchema.statics.authenticate = function(username, password, callback) {
  // trazenje korisnika po username
  User.findOne({ username: username }).exec(function(err, user) {
    if (err) {
      return callback(err);
    } 
    // ako korisnik ne postoji
    else if (!user) {
      var err = new Error('User not found.');
      err.status = 401;
      return callback(err);
    }

    // poredjenje sifre
    bcrypt.compare(password, user.password, function(err, result) {
      if (result === true) {
        return callback(null, user);
      } else {
        return callback();
      }
    });
  });
};

// kreiranje modela
var User = mongoose.model('User', UserSchema);

// export modela
module.exports = User;