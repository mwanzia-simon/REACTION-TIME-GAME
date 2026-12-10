import jwt from "jsonwebtoken";

const userAuth = (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized. Log in again!" });
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.userID = decodedToken.userID;
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized. Log in again!" });
  }
};

export default userAuth;
