const router = require('koa-router')()
const { whiteListModel,userModel } = require('../models/index')
const { handleBack,handleQuery } = require('../controller/handles')
const { getTokenInfo } = require('../utils/index')
const bluebird = require('bluebird')
router.prefix('/i18n/admin')
//刪除白名單
router.get('/getWhiteList',async (ctx)=>{
    let { page,limit } = ctx.query
    // let searchQuery = { page,limit }
    let total = await whiteListModel.count({})
    await whiteListModel.find({})
    .skip((page-1) * limit)
    .limit(limit)
    .then(result => {
        ctx.body = handleBack({payload:result,query:handleQuery({page,limit,total})})
    }).catch(err => {
        ctx.body = handleBack({err})
    })
})
//新增白名單
router.post('/addWhiteList',async (ctx)=>{
    let { whiteList } = ctx.request.body
    let { userName,email } = getTokenInfo(ctx)
    let error = null
    await bluebird.map(whiteList,async item=>{
        await whiteListModel.findOne({email:item}).then(async res=>{
            if(!res){
                await whiteListModel.create({
                    email:item,
                    inviter:{
                        name:userName,
                        email,
                        date:Date.now()
                    }
                }).catch(err=>{
                    error = err
                })
            }
        })
    })
    if(error){
        ctx.body = handleBack({err:error})
    }else{
        ctx.body = handleBack({message:"add whiteList success!"})
    }
})
//刪除白名單
router.delete('/delWhiteList',async (ctx)=>{
    let { whiteList } = ctx.request.body
    await whiteListModel.deleteMany({email:whiteList}).then(()=>{
        ctx.body = handleBack({message:"del whiteList success!"})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})

//獲取用戶名單
router.get('/user/list',async (ctx)=>{
    let { page,limit,keywords } = ctx.query
    // let { userId } = getTokenInfo(ctx)
    let query = {
        userName:keywords && new RegExp(keywords,'i'),
        email:keywords && new RegExp(keywords,'i'),
        // userId: { $ne: userId }
    }
    let values = Object.values(query)
    let keys = Object.keys(query)
    values.forEach((item,index)=>{
        if(!item){
            delete query[keys[index]]
        }
    })
    let total = await userModel.count()
    await userModel
    .find(query)
    .skip((page-1) * limit)
    .limit(limit)
    .then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
//設置用戶權限
router.put('/user/permissions',async (ctx)=>{
    let { userId,permissions } = ctx.request.body
    if(typeof userId === 'object'){
        await bluebird.map(userId,async id=>{
            await userModel.findOneAndUpdate({userId:id},{permissions})
        }).then(()=>{
            ctx.body = handleBack({message:"edit user permissions success!"})
        })
        .catch(err=>{
            ctx.body = ctx.body = handleBack({err})
        })
        return
    }
    await userModel.findOneAndUpdate({userId},{permissions})
    .then(()=>{
        ctx.body = handleBack({message:"edit user permissions success!"})
    })
    .catch(err=>{
        ctx.body = ctx.body = handleBack({err})
    })
})
// 刪除用戶
router.delete('/user/del',async (ctx)=>{
    let { emailList } = ctx.request.body
    await bluebird.map(emailList,async email=>{
        await userModel.findOneAndRemove({email})
        await whiteListModel.findOneAndRemove({email})
    }).then(()=>{
        ctx.body = handleBack({message:"del users account success!"})
    })
    .catch(err=>{
        ctx.body = ctx.body = handleBack({err})
    })

})
module.exports = router