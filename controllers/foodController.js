const foodModel=require('../models/foodSchema')

//Add New Food
const AddNewFood=
async(req,res)=>{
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
}


//Finding Food
const Foods=
async (req,res)=>{
    try{
        let data= await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        res.send(err)
    }
}


//Searching Food
const Search=
async (req,res)=>{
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
}


module.exports={Foods,AddNewFood,Search}