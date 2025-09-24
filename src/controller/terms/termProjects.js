const { termProjectsModel } = require('../../models/index')
const  { handleQuery,handleBack } = require('../handles')

const getProjectList = async (ctx)=>{
    let {page,limit,keywords} = ctx.query
    let query = {
        page,
        limit,
        projectName:keywords &&  new RegExp(keywords,'i'),
    }
    let total = await termProjectsModel.count(query)
    await termProjectsModel
    .find(query).then(res=>{
        ctx.body = handleBack({payload:res,query:handleQuery({page,limit,total})})
    }).catch((err)=>{
        ctx.body = handleBack({err})
    })
}
const addOrUpdateProject = async (ctx) =>{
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
}

module.exports = {
    getProjectList,
    addOrUpdateProject
}