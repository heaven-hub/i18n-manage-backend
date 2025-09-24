const { handleQuery, handleBack } = require('../handles')
const { i18nModel,termModel} = require('../../models/index')
const langeOptions = require('../../configs/lange-list.json')
let searchI18ns = async (ctx) => {
    // Aa ：表示區分大小寫，isEqual:是否全等
    let { projectType,projectId,limit,page,sort,isDel,keywords,Aa,isEqual,filterParams } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let searchQuery = Object.assign({},{ projectId,isDel:!isDel,...filterParams } )
    if(keywords){
        if(typeof keywords === 'object'){
            isEqual = true
            Aa = false
        }
        let searchArr = [{i18nKey:isEqual?keywords:new RegExp(keywords,Aa?'i':'')}]
        langeOptions.forEach(item=>{
            searchArr.push({[`${item}.value`]:isEqual?keywords:new RegExp(keywords,Aa?'i':'')})
        })
        searchQuery = Object.assign({},{ projectId,isDel:!isDel },{$or:searchArr} )
    }
    if(!isDel){
        delete searchQuery.isDel
    }
    let total = await currentModel.count(searchQuery)
    await currentModel
    .find(searchQuery)
    .skip((page-1) * limit)
    .limit(limit)
    .collation( { locale: 'en_US' } )
    .sort(sort)
    .then(result => {
        ctx.body = handleBack({payload:result,query:handleQuery({page,limit,total})})
    }).catch(err => {
        ctx.body = handleBack({err})
    })
}

let replaceI18ns = async (ctx) =>{
    let { projectType,projectId,keywords,Aa,isEqual,replaceWords } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let searchQuery = { }
    if(keywords){
        if(typeof keywords === 'object'){
            isEqual = true
            Aa = false
        }
        let searchArr = [{i18nKey:isEqual?keywords:new RegExp(keywords,Aa?'i':'')}]
        langeOptions.forEach(item=>{
            searchArr.push({[`${item}.value`]:isEqual?keywords:new RegExp(keywords,Aa?'i':'')})
        })
        searchQuery = Object.assign({},{ projectId },{$or:searchArr} )
    }
    await currentModel.updateMany({projectId,})

}
module.exports = {
    searchI18ns,
    replaceI18ns
}