var express = require('express');
var router = express.Router();
var questionController = require('../controllers/questionController');

function requiresLogin(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  } else {
    var err = new Error('You must be logged in to view this page.');
    err.status = 401;
    return next(err);
  }
}

router.get('/', questionController.list);
// ruta za popularna pitanja
router.get('/hot', questionController.hot);
router.get('/add', requiresLogin, questionController.add);
router.post('/', requiresLogin, questionController.create);
router.get('/:id', questionController.show);
router.post('/:questionId/accept/:answerId', requiresLogin, questionController.acceptAnswer);

module.exports = router;