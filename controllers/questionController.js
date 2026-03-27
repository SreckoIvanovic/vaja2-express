// ucitavanje modela
var QuestionModel = require('../models/questionModel');
var AnswerModel = require('../models/answerModel');

module.exports = {

  // lista svih pitanja
  list: function(req, res) {
    QuestionModel.find({})
      // popuni podatke o korisniku
      .populate('userId')
      // sortiraj po datumu
      .sort({ createdAt: -1 })
      .exec(function(err, questions) {

        if (err) {
          return res.status(500).json({
            message: 'Error when getting questions.',
            error: err
          });
        }

        // render stranice sa pitanjima
        return res.render('question/list', {
          title: 'Vsa vprasanja',
          questions: questions
        });
      });
  },

  // vruca pitanja
  hot: async function(req, res) {
    try {
      var sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // uzmi sva pitanja
      var questions = await QuestionModel.find({})
        .populate('userId')
        .lean()
        .exec();

      // izracunaj aktivnost za svako pitanje
      var questionsWithActivity = await Promise.all(
        questions.map(async function(question) {

          var recentAnswersCount = await AnswerModel.countDocuments({
            questionId: question._id,
            createdAt: { $gte: sevenDaysAgo }
          });

          // dodaj dodatna polja
          question.recentAnswersCount = recentAnswersCount;
          question.activityScore = (question.viewsCount || 0) + recentAnswersCount * 3;

          return question;
        })
      );

      // sortiranje po activity score
      questionsWithActivity.sort(function(a, b) {
        return b.activityScore - a.activityScore;
      });

      // render
      return res.render('question/hot', {
        title: 'Vroca vprasanja',
        questions: questionsWithActivity
      });
    } catch (err) {
      return res.status(500).json({
        message: 'Error when getting hot questions.',
        error: err
      });
    }
  },

  // prikaz jednog pitanja
  show: async function(req, res) {
    try {
      var id = req.params.id;

      // nadji pitanje
      var question = await QuestionModel.findById(id).populate('userId').exec();

      // ako ne postoji
      if (!question) {
        return res.status(404).send('Question not found');
      }

      // povecaj broj pregleda
      question.viewsCount = (question.viewsCount || 0) + 1;
      question.lastViewedAt = new Date();
      await question.save();

      // prihvaceni odgovor
      var acceptedAnswer = null;
      if (question.acceptedAnswerId) {
        acceptedAnswer = await AnswerModel.findById(question.acceptedAnswerId)
          .populate('userId')
          .exec();
      }

      // ostali odgovori
      var otherAnswers = await AnswerModel.find({
        questionId: question._id,
        _id: { $ne: question.acceptedAnswerId }
      })
        .populate('userId')
        .sort({ createdAt: 1 })
        .exec();

      // da li korisnik sme da prihvati odgovor
      var canAcceptAnswer =
        req.session.userId &&
        String(question.userId._id) === String(req.session.userId);

      // render detalja pitanja
      return res.render('question/detail', {
        title: question.title,
        question: question,
        acceptedAnswer: acceptedAnswer,
        otherAnswers: otherAnswers,
        canAcceptAnswer: canAcceptAnswer
      });
    } catch (err) {
      return res.status(500).json({
        message: 'Error when getting question.',
        error: err
      });
    }
  },

  // kreiranje pitanja
  create: function(req, res) {
    // kreiraj novo pitanje
    var question = new QuestionModel({
      title: req.body.title,
      description: req.body.description,
      userId: req.session.userId,
      acceptedAnswerId: null,
      createdAt: new Date(),
      viewsCount: 0,
      lastViewedAt: null
    });

    // cuvanje u bazu
    question.save(function(err) {
      if (err) {
        return res.redirect('/questions/add?error=Vprasanja ni bilo mogoce objaviti.');
      }

      return res.redirect('/questions?success=Vprasanje je bilo uspesno objavljeno.');
    });
  },

  // forma za novo pitanje
  add: function(req, res) {
    return res.render('question/add', {
      title: 'Novo vprasanje'
    });
  },

  // prihvatanje odgovora
  acceptAnswer: async function(req, res) {
    try {
      var questionId = req.params.questionId;
      var answerId = req.params.answerId;

      // nadji pitanje
      var question = await QuestionModel.findById(questionId).exec();
      if (!question) {
        return res.status(404).send('Question not found');
      }

      // proveri da li je vlasnik pitanja
      if (String(question.userId) !== String(req.session.userId)) {
        return res.status(401).send('Not authorized');
      }

      // nadji odgovor
      var answer = await AnswerModel.findById(answerId).exec();
      if (!answer) {
        return res.status(404).send('Answer not found');
      }

      // proveri da li odgovor pripada tom pitanju
      if (String(answer.questionId) !== String(question._id)) {
        return res.status(400).send('Answer does not belong to this question');
      }

      // postavi kao prihvacen odgovor
      question.acceptedAnswerId = answer._id;
      await question.save();

      // redirekcija
      return res.redirect('/questions/' + question._id + '?success=Odgovor je oznacen kot pravilen.');
    } catch (err) {
      return res.status(500).json({
        message: 'Error when accepting answer.',
        error: err
      });
    }
  }
};