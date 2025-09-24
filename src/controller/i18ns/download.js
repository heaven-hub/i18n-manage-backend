const { i18nModel,termModel } = require('../../models/index')
const { handleBack } = require('../handles')
const langeOptions = require('../../configs/lange-list.json')
const downloadApi = async (ctx) => {
    let {projectType, projectId,langeCodeList,limit, page,sort='{"i18nKey": "ascending"}',isDel, keywords, Aa, isEqual, filterParams="{}"} = ctx.query
    isDel = false
    try {
        isDel = JSON.parse(isDel)
    } catch (error) {
        isDel = false
    }
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    langeCodeList = JSON.parse(langeCodeList)
    let sortObj = JSON.parse(sort)
    let searchQuery = Object.assign({},{ projectId,...JSON.parse(filterParams) } )
    if(keywords){
        if(typeof keywords === 'object'){
            isEqual = true
            Aa = false
        }
        let searchArr = [{i18nKey:isEqual?keywords:new RegExp(keywords,Aa?'i':'')}]
        langeOptions.forEach(item=>{
            searchArr.push({[`${item}.value`]:isEqual?keywords:new RegExp(keywords,Aa?'i':'')})
        })
        searchQuery = Object.assign({},{ projectId},{$or:searchArr} )
    }
    await currentModel
        .find(searchQuery)
        .skip((+page - 1) * +limit)
        .limit(+limit)
        .collation({ locale: 'en_US' })
        .sort(sortObj)
        .then(async(result) => {
            let resData = result.filter(item=>item.isDel === isDel)
            let payload = getLangeJsonFile(resData,langeCodeList,isDel)
            ctx.body = handleBack({ payload })
        }).catch(err => {
            ctx.body = handleBack({ err })
        })
}
function getLangeJsonFile (result,langeCodeList){
    let langeCodeFileList = langeCodeList.map(item=>{
        let itemTarget = { }
        result.forEach(fileItem=>{
            itemTarget[fileItem.i18nKey] = fileItem[item].value
        })
        let jsonStrings = JSON.stringify(itemTarget,null,4)
        return { langeCode:item,jsonStrings }
    })
    return langeCodeFileList
}
module.exports = {
    downloadApi
}