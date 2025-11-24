const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const flash = require('express-flash');
const cookieParser = require("cookie-parser")
const session = require("express-session")
const bodyParser = require('body-parser');


require('dotenv').config(); //evn

const database = require("./config/database") //test xem có kết nối được với database không

const systemConfig = require("./config/system")

const route = require("./router/client/index.router");
database.connect();

const routeAdmin = require("./router/admin/index.router");


const app = express()
app.use(methodOverride('_method'));
// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded())

const port = process.env.PORT;

app.set('views', `${__dirname}/views`);
app.set('view engine', 'pug');

//App locals variable
//Flash
app.use(cookieParser('keyboard cat'));
app.use(session({ cookie: { maxAge: 60000 }}));
app.use(flash());
//end flash

// tinymce
app.use('/tinymce', express.static(path.join(__dirname, 'node_modules', 'tinymce')));
// end tiny

app.locals.prefixAdmin = systemConfig.prefixAdmin;

app.use(express.static(`${__dirname}/public`))

route(app);
routeAdmin(app);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})