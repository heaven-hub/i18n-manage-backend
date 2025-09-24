const router = require('koa-router')()
const { remarkModel } = require('../models/index')
const  { handleQuery,handleBack } = require('../controller/handles')
const { getTokenInfo } = require('../utils/index')
router.prefix('/i18n/remark')

//新增
router.post('/add',async (ctx)=>{
    let { i18nId,remarkDesc } = ctx.request.body
    let { userName,userId } = getTokenInfo(ctx)
    let query = { i18nId,remarkDesc,name:userName,userId,date:Date.now() }
    await remarkModel.create(query).then(()=>{
        ctx.body = handleBack({message:"add reamrk success!"})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
//刪除
router.delete('/del',async (ctx)=>{
    let { commentId } = ctx.request.body
    await remarkModel.deleteOne({commentId}).then(()=>{
        ctx.body = handleBack({message:"add reamrk success!"})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
//修改
router.put('/update',async (ctx)=>{
    let { commentId,remarkDesc } = ctx.request.body;
    await remarkModel.findOneAndUpdate({commentId},{remarkDesc,date:Date.now()},{new:true}).then(()=>{
        ctx.body = handleBack({message:"update remark success!"})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
//獲取
router.get('/getList',async (ctx)=>{
    let { i18nId,page,limit } = ctx.query
    let total = await remarkModel.count({i18nId})
    await remarkModel
    .find({i18nId})
    .skip((page-1) * limit)
    .limit(limit)
    .sort({date:-1})
    .then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    })
    .catch((err)=>{
        ctx.body = handleBack({err})
    })
})
module.exports = router
