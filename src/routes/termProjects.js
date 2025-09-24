const router = require('koa-router')()
const { termProjectsModel } = require('../models/index')
const  { handleQuery,handleBack } = require('../controller/handles')
router.prefix('/i18n/termProjects')

router.get('/getTermProjectList', async (ctx)=>{
    let {page,limit,keywords} = ctx.query
    let query = {
        projectName:keywords &&  new RegExp(keywords,'i'),
    }
    if(!query.projectName){
        delete query.projectName
    }
    let total = await termProjectsModel.count(query)
    await termProjectsModel
    .find(query)
    .skip((+page-1) * +limit)
    .limit(+limit)
    .then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
})
router.post('/addOrUpdateProject',async (ctx) =>{
    let query = ctx.request.body;
    let termId = ctx.request.body.projectId;
    if(!!termId){
        await termProjectsModel.findOneAndUpdate({termId},
            query,
            { new: true })
            .then(()=>{
                ctx.body = handleBack({message:"edit project success!"})
            }).catch((error)=>{
                ctx.body = handleBack({err:error})
            })
    }else{
        await termProjectsModel.create(query)
        .then(()=>{
            ctx.body = handleBack({message:"add projectName success!"})
        }).catch((error)=>{
            ctx.body = handleBack({err:error})
        })
    }
})
//確認是否重複項目名稱
router.post('/checkExistTermProject',async (ctx)=>{
    let { projectName } = ctx.request.body
    await termProjectsModel.findOne({projectName})
    .then(res=>{
        let payload = {
            isExist:!!res
        }
        ctx.body = handleBack({payload})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
router.get('/getTermProject', async (ctx) => {
    let { projectId } = ctx.query
    await termProjectsModel.findOne({projectId})
    .then(res=>{
        ctx.body = handleBack({payload:res})
    }).catch(err=>{
        ctx.body = handleBack({err})
    })
})
module.exports = router