var AnswerModel = require('../models/answerModel');
var QuestionModel = require('../models/questionModel');

// export kontrolera
module.exports = {

  // lista svih odgovora
  list: function(req, res) {
    AnswerModel.find({})
      // popuni podatke o korisniku
      .populate('userId')
      // popuni podatke o pitanju
      .populate('questionId')
      // sortiraj po datumu
      .sort({ createdAt: 1 })
      // izvrsi upit
      .exec(function(err, answers) {

        if (err) {
          return res.status(500).json({
            message: 'Error when getting answers.',
            error: err
          });
        }

        // vrati json sa odgovorima
        return res.json(answers);
      });
  },

  // prikaz jednog odgovora
  show: function(req, res) {
    var id = req.params.id;

    AnswerModel.findById(id)
      // popuni user i question
      .populate('userId')
      .populate('questionId')
      .exec(function(err, answer) {

        // greska
        if (err) {
          return res.status(500).json({
            message: 'Error when getting answer.',
            error: err
          });
        }

        if (!answer) {
          return res.status(404).json({
            message: 'No such answer'
          });
        }

        return res.json(answer);
      });
  },

  // kreiranje odgovora
  create: async function(req, res) {
    try {
      var questionId = req.params.questionId;

      // proveri da li pitanje postoji
      var question = await QuestionModel.findById(questionId).exec();
      if (!question) {
        return res.status(404).send('Question not found');
      }

      // kreiraj novi odgovor
      var answer = new AnswerModel({
        content: req.body.content,
        userId: req.session.userId,
        questionId: questionId,
        createdAt: new Date()
      });

      // sacuvaj u bazu
      await answer.save();

      // redirekcija na pitanje
      return res.redirect('/questions/' + questionId + '?success=Odgovor je bil uspešno objavljen.');
    } catch (err) {
      return res.status(500).json({
        message: 'Error when creating answer',
        error: err
      });
    }
  },

  // forma za dodavanje odgovora
  add: function(req, res) {
    return res.render('answer/add', {
      title: 'Dodaj odgovor',
      questionId: req.params.questionId
    });
  }
};