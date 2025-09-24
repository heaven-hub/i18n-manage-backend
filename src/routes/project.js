'use strict'
const router = require('koa-router')()
const { projectModel,projectLabel } = require('../models/index')
const  { handleQuery,handleBack } = require('../controller/handles')
const { getTokenInfo } = require('../utils/index')
router.prefix('/i18n/project')
//新增專案或者更新專案
router.post('/addOrUpdateProject', async (ctx) => {
    let query = ctx.request.body;
    let projectId = ctx.request.body.projectId;
    if(!!projectId){
        await projectModel.findOneAndUpdate({projectId},
            query,
            { new: true })
            .then(()=>{
                ctx.body = handleBack({message:"edit project success!"})
            }).catch((error)=>{
                ctx.body = handleBack({err:error})
            })
    }else{
        await projectModel.create(query)
        .then(()=>{
            ctx.body = handleBack({message:"add projectName success!"})
        }).catch((error)=>{
            ctx.body = handleBack({err:error})
        })
    }
    let projectLabelList = query.labelList
    if(!projectLabelList.length){
        return
    }
    projectLabelList.map(item=>{
        projectLabel.findOne({labelName:item}).then(res=>{
            if(!res){
                projectLabel.create({labelName:item})
            }
        })
    })

})

//確認是否重複項目名稱
router.post('/checkExistProject',async (ctx)=>{
    let { projectName,developer } = ctx.request.body
    await projectModel.findOne({projectName,developer})
    .then(res=>{
        let payload = {
            isExist:!!res
        }
        ctx.body = handleBack({payload})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
//獲取列表
router.get('/getProjectList', async (ctx) => {
    let { page,limit,langeCodeList,labelList,developerList,keywords } = JSON.parse(ctx.query[0])
    let {userId,role} = getTokenInfo(ctx)
    let query = {
        projectName:keywords &&  new RegExp(keywords,'i'),
        'langeCodeList.langeCode':langeCodeList && { $in: langeCodeList },
        developer: developerList && { $in: developerList },
        labelList: labelList && { $in: labelList },
    }
    let values = Object.values(query)
    let keys = Object.keys(query)
    values.forEach((item,index)=>{
        if(!item){
            delete query[keys[index]]
        }
    })
    if(role[0] === 'translator'){
        query.admins = {'$in': [userId]}
    }
    let total = await projectModel.count(query)
    await projectModel
    .find(query)
    .skip((page-1) * limit)
    .limit(limit)
    .then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
router.get('/getProject', async (ctx) => {
    let { projectId } = ctx.query
    let {userId,role} = getTokenInfo(ctx)
    await projectModel.findOne({projectId})
    .then(res=>{
        if(role[0] === 'translator'){
            let hasAuth = res.admins.includes(userId)
            if(!hasAuth){
                ctx.body = handleBack({err:'not-auth'})
                return
            }
        }
        ctx.body = handleBack({payload:res})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
router.get('/getProjectLabelList', async (ctx) => {
    let { page,limit,keywords } = ctx.query
    let labelName =  new RegExp(keywords,'i')
    let total = await projectLabel.count()
    await projectLabel
    .find({labelName})
    .skip((page-1) * limit)
    .limit(limit)
    .then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
router.put('/updateStatus', async (ctx) => {
    let { projectId,langeCode,status } = ctx.request.body
    await projectModel.findOne({projectId})
    .then(async (res)=>{
        let newLangeCodeList = res.langeCodeList.map(item=>{
            if(item.langeCode === langeCode){
                item.status = status
            }
            return item
        })
        await projectModel.findOneAndUpdate({projectId},Object.assign({},{langeCodeList:newLangeCodeList}),{
            new:true
        }).then((rep)=>{
            ctx.body = handleBack({payload:rep})
        }).catch(err=>{
            ctx.body = handleBack({err})
        })
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
module.exports = router