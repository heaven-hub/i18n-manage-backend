const { handleBack } = require('../handles')
const { i18nModel,termModel } = require('../../models/index')

let delI18ns = ()=>async (ctx) => {
    let { projectType,i18nIds } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    await currentModel.deleteMany({_id:i18nIds}).then(()=>{
        ctx.body = handleBack({message:"del i18ns success"})
    }).catch((err)=>{
        ctx.body = handleBack({err,message:err})
    })
}
let setDelTag = async (ctx)=>{
    let { projectType,i18nIds,isDel } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    await currentModel.updateMany({_id:i18nIds},{isDel}).then(res=>{
        ctx.body = handleBack({message:"del i18ns success",payload:res})
    }).catch((err)=>{
        ctx.body = handleBack({err,message:err})
    })
}
module.exports = {
    delI18ns,
    setDelTag
}