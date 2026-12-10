const express=require('express')
const router=express.Router()

const{addFoodTrack,myTrack,myTrackDate}=require('../controllers/trackController')
const {middleware,adminMiddleware}=require('../middlewares/Authmiddleware')



router.post("/addfoodTrack",middleware,addFoodTrack)
router.get("/mytrack/:id",middleware,myTrack)
router.get("/mytrack/:id/:date",middleware,myTrackDate)

module.exports=router;