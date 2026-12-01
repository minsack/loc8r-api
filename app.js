require('dotenv').config();
// by 2026810086 강민지
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// require('./app_server/models/db');
require('./app_api/models/db');
const passport = require('passport');
require('./app_api/config/passport');

// var indexRouter = require('./app_server/routes/index');
// const indexRouter = require('./app_server/routes/index');
const apiRouter = require('./app_api/routes/index');
var usersRouter = require('./app_server/routes/users');

var app = express();

const cors = require('cors');
const corsOptions = {
  origin: '*',
  optionsSuccessStatus: 200 // For legacy browser support
};
app.use(cors(corsOptions));

// view engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'app_public')));
app.use(express.static(path.join(__dirname, 'app_public', 'build/browser')));

// app.use('/', indexRouter);
app.use(passport.initialize());
app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
});
app.use('/api', apiRouter);
app.use('/users', usersRouter);

// deep URLs of the Angular SPA: serve index.html so the Angular router handles them
app.get(/(\/about)|(\/register)|(\/login)|(\/location\/[a-z0-9]{24})/, function(req, res, next) {
  res.sendFile(path.join(__dirname, 'app_public', 'build', 'browser', 'index.html'));
});

// catch unauthorized errors raised by express-jwt
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({ "message": `${err.name}: ${err.message}` });
  } else {
    next(err);
  }
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
