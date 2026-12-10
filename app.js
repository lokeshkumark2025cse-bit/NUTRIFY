//
const express=require('express')
const helmet=require('helmet')
const cors=require('cors')

const userRoutes=require('./routes/userRoutes')
const trackRoutes=require('./routes/trackRoutes')
const foodRoutes=require('./routes/foodRoutes')

//creating server
const app=express()

app.use(express.json())
app.use(cors())
app.use(helmet())

//Routes
app.use("/api/users",userRoutes)
app.use("/api/tracks",trackRoutes)
app.use("/api/foods",foodRoutes)

module.exports=app;