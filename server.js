const app=require('./app');
const connectDB=require('./config/db')
require('dotenv').config()

const startServer=()=>{
    connectDB();
    app.listen(process.env.PORT||2312,()=>{
        console.log(`Server is Running on Port ${process.env.PORT}`)
    })
}

startServer()
