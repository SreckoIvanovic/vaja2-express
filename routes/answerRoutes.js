var express = require('express');
var router = express.Router();
var answerController = require('../controllers/answerController');

function requiresLogin(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  } else {
    var err = new Error('You must be logged in to view this page.');
    err.status = 401;
    return next(err);
  }
}

router.get('/', answerController.list);
router.get('/add/:questionId', requiresLogin, answerController.add);
router.post('/:questionId', requiresLogin, answerController.create);
// ruta za prikaz jednog odgovora
router.get('/:id', answerController.show);

module.exports = router;