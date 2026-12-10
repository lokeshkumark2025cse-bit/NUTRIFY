const limiter= require('express-rate-limit')

const rtl=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Too Many Request,Try Again After Some Times"
});

module.exports=rtl;