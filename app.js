// ucitavanje modula
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
var session = require('express-session');
var hbs = require('hbs');

// ucitavanje ruta
var indexRouter = require('./routes/index');
var userRouter = require('./routes/userRoutes');
var questionRouter = require('./routes/questionRoutes');
var answerRouter = require('./routes/answerRoutes');

// kreiranje aplikacije
var app = express();

// konekcija na mongodb bazu
var mongoDB = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vaja2_express';
mongoose.connect(mongoDB);
mongoose.Promise = global.Promise;
var db = mongoose.connection;

// hvatanje greske konekcije
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

// helper za formatiranje datuma
hbs.registerHelper('formatDate', function(date) {
  if (!date) {
    return '';
  }

  return new Date(date).toLocaleString('sl-SI', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
});

// helper za poredjenje vrednosti
hbs.registerHelper('eq', function(a, b) {
  return String(a) === String(b);
});

// podesavanje foldera za view i template engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// staticki fajlovi
app.use(express.static(path.join(__dirname, 'public')));

// podesavanje sesije
app.use(session({
  secret: process.env.SESSION_SECRET || 'development-secret',
  resave: false,
  saveUninitialized: false
}));

// globalne promenljive za view
app.use(function(req, res, next) {
  res.locals.session = req.session;
  res.locals.success = req.query.success || '';
  res.locals.errorMessage = req.query.error || '';
  res.locals.currentPath = req.path;
  next();
});

// rute
app.use('/', indexRouter);
app.use('/users', userRouter);
app.use('/questions', questionRouter);
app.use('/answers', answerRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

// obrada gresaka
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

// export aplikacije
module.exports = app;
