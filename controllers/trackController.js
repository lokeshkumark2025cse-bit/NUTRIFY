const trackModel=require('../models/trackSchema')

//Adding to Track
const addFoodTrack=
async(req,res)=>{
    let userData=req.body
    try{
        let data= await trackModel.create(userData)
        if(data)
        {
            res.send({"message":"Food Item Added To Track SuccessFully"})
        }
       
    }
    catch(err)
    {
        console.log(err)
        res.status(500).send({"message":"Server Failed TO Load"})
    }
}

//track by ID
const myTrack=
async(req,res)=>{
    let id=req.params.id;
    try{
        let data=await trackModel.findById({userID:id})
        if(data)
        {
            res.status(200).send(data)
        }
    }
    catch(err)
    {
        console.log(err)
        res.status(500).send({"message":"Server Failed TO Load"})
    }    
}

//Trackign by date

const myTrackDate=
async(req,res)=>{
    let id=req.params.id;
    let udate=new Date(req.params.date);
    let stringDate=udate.getDate()+"/"+(udate.getMonth()+1)+"/"+udate.getFullYear()
    3
    try{
        let data=await trackModel.find({userID:id,date:stringDate}).populate('userID')
        res.send(data)
    }
    catch(err)
    {
        // res.status(500).send({"message":"Server Failed TO Load"})
        console.log(err)
       
    } 
}

module.exports={addFoodTrack,myTrack,myTrackDate}