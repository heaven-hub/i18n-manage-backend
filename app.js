const Koa = require('koa')
const app = new Koa()
const views = require('koa-views')
const json = require('koa-json')
const jwt = require('koa-jwt');
const onerror = require('koa-onerror')
const bodyparser = require('koa-bodyparser')
const logger = require('koa-logger')
//routers
const {
    user,
    i18nRouter,
    projectRouter,
    term,
    termProjects,
    admin,
    remark,
    history,
    test,
    langCode
} = require('./src/routes/index')
const config = require('./src/configs/index')
//mongodb
const MongoConnect = require('./src/db/index')
//获取cors 解决跨域问题
const cors = require('koa2-cors')
//引入websocket

app.use(cors())
MongoConnect()
// error handler
onerror(app)
//当api没有携带token报错信息
app.use(async (ctx, next) => {
    return next().catch((err) => {
        if (401 == err.status) {
            ctx.body = {
                code: 50001,
                message: 'api没有携带token',
            };
        } else {
            throw err;
        }
    });
});
// middlewares
app.use(bodyparser({
    enableTypes: ['json', 'form', 'text']
}))
//验证所有api是否携带token，
app.use(jwt({ secret: config.jwtSecret,debug:true })
.unless({ path: [/^\/public/,/\/login/,/\/register/,/\/getI18ns/,/\/checkPass/,/\/checkIsRegister/,/\/checkEmail/,/\/checkName/,/\/langCode/,/\/test/] }));
app.use(json())
app.use(logger())
app.use(require('koa-static')(__dirname + '/public'))

app.use(views(__dirname + '/views', {
    extension: 'pug'
}))

// logger
app.use(async (ctx, next) => {
    const start = new Date()
    await next()
    const ms = new Date() - start
    console.log(`${ctx.method} ${ctx.url} - ${ms}ms`)
})

// routes
app.use(user.routes(), user.allowedMethods())
app.use(i18nRouter.routes(), i18nRouter.allowedMethods())
app.use(projectRouter.routes(), projectRouter.allowedMethods())
app.use(term.routes(), term.allowedMethods())
app.use(admin.routes(), admin.allowedMethods())
app.use(remark.routes(), remark.allowedMethods())
app.use(history.routes(), history.allowedMethods())
app.use(termProjects.routes(), termProjects.allowedMethods())
app.use(langCode.routes(), langCode.allowedMethods())
app.use(test.routes(), test.allowedMethods())

// error-handling
app.on('error', (err, ctx) => {
    console.error('server error', err, ctx)
});

module.exports = app
