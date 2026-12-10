//To check Errors related to DB,need not to go through lines of index.js.simply check in CONFIG
//Configuration Related Code
const mongoose=require('mongoose')

const connectDB= async ()=>{
    try{
        let data =await mongoose.connect(process.env.MONGO_URL)
        console.log("Connected to DataBase")
    }

catch(err)
{
    console.log(err)
}
}

module.exports=connectDB;
