var express = require('express');
var router = express.Router();

var QuestionModel = require('../models/questionModel');

// ruta za pocetnu stranicu
router.get('/', function(req, res, next) {

  // trazenje svih pitanja iz baze
  QuestionModel.find({})
    // popuni user podatke umesto userId
    .populate('userId')
    // sortiranje po datumu (najnoviji prvi)
    .sort({ createdAt: -1 })
    // uzmi samo 5 pitanja
    .limit(5)
    // izvrsi upit
    .exec(function(err, questions) {

      // ako postoji greska
      if (err) {
        return next(err);
      }

      // renderuj index view i prosledi pitanja
      res.render('index', { questions: questions });
    });
});

module.exports = router;