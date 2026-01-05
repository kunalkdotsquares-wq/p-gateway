const express = require('express')
const dotenv = require('dotenv').config()
const { connectMongo } = require('./db/db_connect')
const app = express()
const port = process.env.PORT || 4000
app.use(express.json())
app.get('/',(req,res)=>{
    res.send('server is live')
})
connectMongo()
app.listen(port,()=>{
    console.log(`server listeneing on ${port}`)
    
    console.log(`http://localhost:${port}/`)
})