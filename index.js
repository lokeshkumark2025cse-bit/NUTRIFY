const express=require('express')
const mongoose=require('mongoose')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const userModel=require('./Schemas/userSchema')
const foodModel=require('./Schemas/foodSchema')
const trackModel=require('./Schemas/trackSchema')
const helmet=require('helmet')
const dotenv=require("dotenv").config();
const limiter=require('express-rate-limit')
const cors=require('cors')

const limiter=limiter.rtl({
    windowMs:15*60*1000,
    limit:50,
    message:"Too Many Request,Try Again After Some Times"
});


const app= express()
app.use(helmet())
app.use(limiter)
app.use(cors())
app.use(express.json())

//Middleware function  
function middleware(req, res, next) {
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

//AUTH-MIDDLEWARE  (Role Based Access)
function AuthMiddleware(req,res,next)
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




//USER ENDPOINTS
//POST -------------->Register        await->async fucntion method,recent(prev) callback function should have async keyword
app.post('/register',(req,res)=>{
    let body=req.body;                       
    try{
    bcrypt.hash(body.Password,10,async(err,hp)=>{
       if(!err)
       {
         body.Password=hp
           let user= await userModel.create(body)
           res.status(201).send({"message":"Inserted Success"})
       }
    })
      
    }
    catch(err)
    {
        res.send(err)
    }
})

//POST ------------------->Login
app.post('/login',async (req,res)=>{
    let userCred=req.body
    try{
        let data=await userModel.findOne({Email:userCred.Email})
        if(data)
        {
            bcrypt.compare(userCred.Password,data.Password,(err,success)=>
            {
                if(success)
                {
                    jwt.sign({id:data._id,role:data.Role,email:data.Email},process.env.SECRET_KEY,(err,token)=>{
                        if(token)
                        {
                            res.send({"message":"Login SuccessFull","Token":token})
                        }
                        else{
                            res.send({"message":"Token Not Generated"})
                        }
                    })
                }
                else{
                    res.send({"message":"Incorrect Password"})
                }
            })
        }
        else{
            res.send("User Not Found")
        }
    }
    catch(err)
    {
        res.send(err)
    }

})
//User Endpoints
//GET
app.get('/users',middleware,AuthMiddleware,async(req,res)=>{
    try
    {
        let data=await userModel.find()
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(500).send({"message":"Server Failed to Load"})
        console.log(err)
    }
})

//FOOD ENDPOINTS
//ADD FOODS(Admin)
app.post('/addfood',middleware,AuthMiddleware,async(req,res)=>{
    try{
        let fooditem=req.body
        let data= await foodModel.create(fooditem)
        if(data)
        {
            res.send({"message":"Food Item Inserted Successfully"})
        }
        

    }
    catch(err)
    {
        res.send(err)
    }
})


//GET
app.get('/foods',middleware,async (req,res)=>{
    try{
        let data= await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        res.send(err)
    }
})

//Specific Food
app.get('/foods/:name',async (req,res)=>{
        let fname=req.params.name;
        try
        {
            let data=await foodModel.find({name:{$regex:fname,$options:'i'}})
            if(data)
            {
                res.status(200).send(data)
            }
            else
            {
                res.status(404).send({"message":"Food Item Not Found"})
            }
        }
        catch(err)
        {
            res.send(err)
        }
})
//user Adding Food to Track
app.post('/addfoodTrack',async(req,res)=>{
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
})

//Tracking the Food Eaten   (using ID)
app.get('/mytrack/:id',async(req,res)=>{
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
})

//GET using id and date
app.get('/mytrack/:id/:date',async(req,res)=>{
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
})



app.listen(process.env.PORT,()=>{
    console.log("Server running on port 2312")
})