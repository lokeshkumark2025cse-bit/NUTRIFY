const jwt=require('jsonwebtoken');

const middleware=
(req, res, next) => {
  const auth = req.headers.authorization; 

  if (!auth) {
    return res.status(401).send({ message: "not auth" });
  }

  const token = auth.split(" ")[1];
  if (!token) {
    return res.status(401).send({ message: "Invalid Authorization" });
  }

  jwt.verify(token, process.env.SECRET_KEY, (error, success) => {
    if (error) {
      return res.status(401).send({ message: "Invalid Token" });
    }
    else{
        req.user=success;
        console.log(success)
    next();
    }
  });
}

const adminMiddleware= 
(req,res,next)=>
{
    if(req.user.role!="Admin")
    {
            res.status(401).send({"message":"Only Admin Can Access"})
    }
    else
    {
        next();
    }
}

module.exports={middleware,adminMiddleware};