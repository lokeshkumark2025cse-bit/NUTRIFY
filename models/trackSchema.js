const mongoose=require('mongoose')

//FOREIGN KEY CONCEPT

let trackSchema=mongoose.Schema({
    userID:{
        type:mongoose.Schema.Types.ObjectId,    //select object id
        ref:"users",                           // which collection's object Id? ---->specified using ref
        required:[true]
    },
    foodID:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"foods",
            required:[true]
    },
    date:{
        type:String,
        default:new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is Required"]
    }
},{timstamps:true})

let trackModel=mongoose.model("tracks",trackSchema)

module.exports=trackModel;