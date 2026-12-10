const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const userModel=require('../models/userSchema')

const Register=     
(req,res)=>{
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
}


const Login= async (req,res)=>{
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
}

module.exports={Login,Register}