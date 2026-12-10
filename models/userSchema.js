const mongoose =require('mongoose')

let userSchema= mongoose.Schema({
            Name:{
                type:String,
                minlength:[3,"Minimum 3 character is required"],
                required:[true,"Name is Required"]
            },
            Age:{
                type:Number,
                required:[true,"Age is Required"],
                min:[16,"Age Must be Atleast 16"]
            },
            Email:{
                type:String,
                unique:[true,"Email is Already Registered"],
                required:[true,"Email is Required"]
            },
            Password:{
                type:String,
                unique:[true,"Password is Already Registered"],
                required:[true,"Password is Required"],
                minlength:[6,"Minimum 6 character is required"]
            },
            Height:{
                type:Number,
               required:[true,"Height is Required"]
            },
            Weight:{
                type:Number,
                required:[true,"Weight is Required"]
            },
            Role:{
                type:String,
                enum:["User","Admin"]                
            }
},{timestamps:true})


let userModel=mongoose.model("users",userSchema);

module.exports=userModel;