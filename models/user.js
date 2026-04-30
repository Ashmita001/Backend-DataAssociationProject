const mongoose=require("mongoose");

mongoose.connect("mongodb+srv://ashmita:<passwprd>@cluster0.usadivf.mongodb.net/miniproject");

const userSchema=mongoose.Schema({
    username:String,
    email:String,
    age:Number,
    name:String,
    password:String,
    posts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post"
    }],
    //adding for picture
    profilepic:{
        type:String,
        default:"default.png"
    }
})

module.exports=mongoose.model("user",userSchema);