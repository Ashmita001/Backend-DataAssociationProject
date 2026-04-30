const express = require("express");
const app = express();
const userModel = require("./models/user");
const postModel = require("./models/post");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path=require('path');

// const multer = require("multer");
// // const upload=multer();
// const crypto = require("crypto");
// const path = require("path");

//users post likh payenge
//login and register
//logout
//post creation
//post like
//post delete

const upload=require('./config/multerconfig');
const user = require("./models/user");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname,'public')));


//this is for practice purpose
// crypto.randomBytes(12,function(err,bytes){
//       console.log(bytes.toString("hex"));
//     })

//<Buffer e9 bc c0 a9 d2 21 9d 68 ec 75 0d e8>
//8548884a6b12ad77375fbf51

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     //here write thr=e path to uploads folder
//     // cb(null, '/tmp/my-uploads')
//     cb(null, "./public/images/uploads");
//   },
//   //to give unique name to file
//   filename: function (req, file, cb) {
//     //const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
//     crypto.randomBytes(12, function (err, bytes) {
//       // console.log(bytes.toString("hex"));
//       const fn=(bytes.toString("hex")+path.extname(file.originalname));
//       // cb(null, file.fieldname + "-" + uniqueSuffix);
//       cb(null, fn);
//     });
//   },
// });

// const upload = multer({ storage: storage });



// app.get("/test", (req, res) => {
//   console.log("eh");
//   res.render("test");
// });

// app.post("/upload",upload.single("image") ,(req, res) => {
//   console.log(req.body);
//   console.log(req.file);
//   res.render("test");
// });

app.get("/", (req, res) => {
  console.log("eh");
  res.render("index");
});

app.get("/profile/upload",(req,res)=>{
  res.render("profileupload");
})
app.post("/upload",isLoggedIn,upload.single("image"),async (req,res)=>{
  console.log(req.file);
  let user=await userModel.findOne({email:req.user.email});
  user.profilepic=req.file.filename;
  await user.save();
  res.redirect("/profile");
})

app.post("/register", async (req, res) => {
  let { username, email, name, password, age } = req.body;
  let user = await userModel.findOne({ email });
  if (user) return res.status(500).send("user already registered");

  bcrypt.genSalt(10, (err, salt) => {
    // console.log(salt);
    bcrypt.hash(password, salt, async (err, hash) => {
      // console.log(hash);

      let user = await userModel.create({
        username,
        email,
        age,
        name,
        password: hash,
      });

      let token = jwt.sign({ email: email, userid: user._id }, "yeah");
      res.cookie("token", token);
      res.send("registered");
    });
  });
});

app.get("/login", async (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  let { email, password } = req.body;
  let user = await userModel.findOne({ email });
  if (!user) return res.status(500).send("ooops..something went wrong");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      let token = jwt.sign({ email: email, userid: user._id }, "yeah");
      res.cookie("token", token);
      //   res.status(200).send("you can login");
      res.status(200).redirect("/profile");
    } else res.redirect("/login");
  });
});

app.get("/logout", (req, res) => {
  res.cookie("token", "");

  res.redirect("/login");
});

app.get("/profile", isLoggedIn, async (req, res) => {
  // console.log(req.user);
  let user = await userModel
    .findOne({ email: req.user.email })
    .populate("posts");
  // console.log(user);
  res.render("profile", { user });
});

app.post("/post", isLoggedIn, async (req, res) => {
  let user = await userModel.findOne({ email: req.user.email });
  let { content } = req.body;
  let post = await postModel.create({
    user: user._id,
    content: content,
  });
  user.posts.push(post._id);
  await user.save();
  res.redirect("/profile");
});

function isLoggedIn(req, res, next) {
  //   if (req.cookies.token === "") res.send("You must be logged in");
  if (req.cookies.token === "") res.redirect("/login");
  else {
    let data = jwt.verify(req.cookies.token, "yeah");
    req.user = data;
    next();
  }
}

app.get("/like/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOne({ _id: req.params.id }).populate("user");
  // console.log(req.user);

  if (post.likes.indexOf(req.user.userid) === -1) {
    post.likes.push(req.user.userid);
  } else {
    post.likes.splice(post.likes.indexOf(req.user.userid), 1);
  }

  await post.save();
  res.redirect("/profile");
});

app.get("/edit/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOne({ _id: req.params.id });
  // let user=await userModel.findOne({email:req.user.email});
  // res.render('edit',{user,post});
  res.render("edit", { post });
});

app.post("/update/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOneAndUpdate(
    { _id: req.params.id },
    { content: req.body.content },
    { new: true },
  );

  res.redirect("/profile");
});

app.listen(3000);
