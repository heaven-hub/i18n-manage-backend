const router = require('koa-router')()
const { userModel,whiteListModel} = require('../models/index')
const crypto = require('crypto')
const jwt = require('jsonwebtoken');
const { handleBack } = require('../controller/handles')
const config = require('../configs')
const { getTokenInfo } = require('../utils/index')
router.prefix('/i18n/users')

router.post('/login', async (ctx) => {
    let { email, pwd } = ctx.request.body
    let md5Pwd = await crypto.createHash('sha1').update(pwd + config.passwordSalt).digest('hex');
    await userModel.findOne({ email, pwd:md5Pwd }).then(res => {
        if (res.userId) {
            const token = jwt.sign({...res}, config.jwtSecret, { expiresIn: '5d' });
            let payload = {
                token,
                userInfo:res
            }
            ctx.body = handleBack({ payload,message:'login success'})
        } else {
            ctx.body = handleBack({message:'login error'})
        }
    }).catch((err) => {
        ctx.body = handleBack({err})
    })
})

router.get('/userInfo',async (ctx)=>{
    let { userId } = getTokenInfo(ctx)
    await userModel.findOne({userId}).then(res=>{
        if(res){
            let payload = {
                userInfo:res
            }
            ctx.body = handleBack({ payload,message:'get userInfo success'})
        }else{
            ctx.body = handleBack({ message:'not found'})
        }
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
//更改用戶信息
router.post('/updateUserInfo',async (ctx)=>{
    let { userId,userName,pwd,role,avater,email } = ctx.request.body
    let md5Pwd = await crypto.createHash('sha1').update(pwd + config.passwordSalt).digest('hex');
    await userModel.findByIdAndUpdate(userId,
        { userName,pwd:md5Pwd,role,avater,email },
        { new:true } //返回更新後的數據
    ).then((res)=>{
        ctx.body = handleBack({payload:res,message:'update user success'})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})

router.post('/register',async (ctx)=>{
    let { userName,pwd,role,avater,email,inviter} = ctx.request.body
    let inviterInfo = inviter || {}
    if(!inviter){
        let whiteInfo = await whiteListModel.findOne({email})
        inviterInfo = whiteInfo && whiteInfo.inviter
    }
    let md5Pwd = await crypto.createHash('sha1').update(pwd + config.passwordSalt).digest('hex');
    await userModel.create({ userName,pwd:md5Pwd,role,avater,email,inviter:inviterInfo }).then(()=>{
        ctx.body = handleBack({message:'register user success'})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
router.post('/checkName',async (ctx)=>{
    let { userName } = ctx.request.body
    await userModel.findOne({userName}).then(res=>{
        if(res){
            ctx.body = handleBack({err:'name repeat',message:'name repeat'})
        }else{
            ctx.body = handleBack({message:'check name success'})
        }
    })
})
//檢查帳號密碼
router.post('/checkPass',async (ctx)=>{
    let { email,pwd } = ctx.request.body
    let md5Pwd = await crypto.createHash('sha1').update(pwd + config.passwordSalt).digest('hex');
    await userModel.findOne({email,pwd:md5Pwd}).then(res=>{
        let payload = {
            isExistUser:!!res
        }
        ctx.body = handleBack({ payload,message:'checkuser success'})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
//檢查白名單
router.post('/checkEmail',async (ctx)=>{
    let { email } = ctx.request.body
    await whiteListModel.findOne({email}).then(res=>{
        if(res && res.email){
            ctx.body = handleBack({ message:'check email success'})
        }else{
            ctx.body = handleBack({err:'not found email',message:'not found'})
        }
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
//郵箱是否註冊過
router.post('/checkIsRegister',async (ctx)=>{
    let { email } = ctx.request.body
    await userModel.findOne({email}).then(res=>{
        if(res && res.email){
            ctx.body = handleBack({ err:'has registerd email'})
        }else{
            ctx.body = handleBack({message:'can register'})
        }
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})

router.get('/translatorList',async (ctx)=>{
    await userModel.find({role:{'$in': ['translator']}})
    .then(res=>{
        ctx.body = handleBack({ payload:res })
    })
})
module.exports = router
