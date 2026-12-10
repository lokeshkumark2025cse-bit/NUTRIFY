//1.Server Needed
//2.

const express=require('express')
const router=express.Router()

const{Login,Register}=require('../controllers/userControllers');
const rtl=require('../middlewares/rateLimiter')

router.post("/login",rtl,Login)
router.post("/register",rtl,Register)

module.exports=router;