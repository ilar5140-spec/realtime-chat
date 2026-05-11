const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {

  // получаем токен из headers
  const token = req.header("Authorization");

  // если токена нет
  if (!token) {
    return res.status(401).json({
      message: "No token, access denied"
    });
  }

  try {

    // проверяем токен
    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // сохраняем данные пользователя
    req.user = verified;

    // переходим дальше
    next();

  } catch (err) {

    console.log(err);

    res.status(400).json({
      message: "Invalid token"
    });

  }
};