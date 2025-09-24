const { handleStatus, handleBack } = require('../handles')
const { i18nModel,termModel,projectModel } = require('../../models/index')
const { getTokenInfo,uniqueArray } = require('../../utils/index')
const googleTranslator = require('../translation/google')
const gptTranslator = require('../translation/chatGPT')
const bluebird = require('bluebird')
//更新字串和狀態
let updateI18n = async (ctx) => {
    let { projectType,id,langValue,langeCode,langeCodeList,refLangeCode='zhTW' } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    await currentModel.findById(id).then( async (item)=>{
        let valueLength = langValue.length
        let oldValue = item[langeCode].value
        let modifiedDate = item[langeCode].updatedAt
        let status = handleStatus({value:langValue,oldValue,refLangeCode,langeCode,updateType:'udpate'})
        item[langeCode].history.push({value:oldValue,modifiedDate,dataType:'history'})
        let history = uniqueArray(item[langeCode].history,'value').slice(0,9)
        if(refLangeCode === langeCode && status === '1modified'){
            langeCodeList.forEach(lange=>{
                if(lange !== refLangeCode){
                    if(item[lange].status !== '2new'){
                        item[lange].status  = '1modified'
                    }
                }
            })
        }
        item[langeCode] = {
            valueLength,
            value:langValue,
            status:status,
            editor:userName,
            history,
            updatedAt:Date.now()
        }
        await currentModel.findByIdAndUpdate(id,
            item,
            { new:true } //返回更新後的數據
        )
        .then(async(res)=>{
            let isAllModified = langeCodeList.filter(item=>item!==refLangeCode).every(lange=>{
                return res[lange].status !== '1modified'
            })
            if(isAllModified){
                await currentModel.findByIdAndUpdate(res._id,{
                    $set: {
                        [`${refLangeCode}.status`]: '3normal',
                    }
                },{ new:true } ).then(resp=>{
                    ctx.body = handleBack({message:'update success',payload:resp})
                })
            }else{
                ctx.body = handleBack({message:'update success',payload:res})
            }
        }).catch((err)=>{
            ctx.body = handleBack({err,message:err})
        })
    })
}
let updataOneI18nStatus = async (ctx) => {
    let { projectType,id,langeCode, status } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    let item = await currentModel.findById(id)
    if(!item){
        ctx.body = handleBack({err:'err',message:'not fount i18n'})
        return
    }
    await currentModel.findByIdAndUpdate(id,
        { [langeCode]:
            Object.assign(item[langeCode],
                {
                    status:status,
                    editor:userName})
                },
        { new:true } //返回更新後的數據
    )
    .then((res)=>{
        ctx.body = handleBack({message:'update status success',payload:res})
    }).catch((err)=>{
        ctx.body = handleBack({err,message:err})
    })
}
let oneClickFill = async (ctx)=>{
    let { projectType,refLangCode='zhTW',projectId,type,targetLangCode,rows = 20 } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    let targetLang = targetLangCode.replace(/([A-Z])/, '-$1') //將 zhCN 變成 zh-CN ，方便谷歌翻譯解析語言
    await currentModel.find({projectId,isDel:false, [`${targetLangCode}.value`]: '',[`${refLangCode}.value`]:{ "$exists": true, "$ne": "" } }).then(async res=>{
        if(res && res.length){
            //系統內部有歷史數據的類型
            if(type === 'history'){
                await bluebird.map(res, async item => {
                    let query = {
                        // 目標語系需要存在並不能為空，才可以提供歷史數據
                        [`${targetLangCode}.value`]:{ "$exists": true, "$ne": "" },
                        // 需要比較的參考語系需要等於，並且不能為空
                        [`${refLangCode}.value`]:{ $eq: item[refLangCode].value, $ne: "" }
                    }
                    await currentModel.findOne(query).then(async target=>{
                        if(!target){
                            return
                        }
                        await currentModel.findByIdAndUpdate(item._id,
                        {
                            $set:{
                                [`${targetLangCode}.value`]:target[targetLangCode].value,
                                [`${targetLangCode}.status`]:'4-3history',
                                [`${targetLangCode}.valueLength`]:target[targetLangCode].value.length,
                                [`${targetLangCode}.editor`]: userName,
                                [`${targetLangCode}.updatedAt`]: Date.now()
                            }
                        },
                        { new:true })
                    })
                })
                ctx.body = handleBack({message:'fill history success'})
            }
            // 谷歌翻譯
            else if(type === 'google'){
                await bluebird.map(res, async item => {
                    let text = item[refLangCode].value
                    await googleTranslator({ text, targetLangCode:targetLang}).then(async translatedText=>{
                        await currentModel.findByIdAndUpdate(item._id,
                        {
                            $set:{
                                [`${targetLangCode}.value`]:translatedText,
                                [`${targetLangCode}.status`]:'4-2google',
                                [`${targetLangCode}.valueLength`]:translatedText.length,
                                [`${targetLangCode}.editor`]: userName,
                                [`${targetLangCode}.updatedAt`]: Date.now()
                            }
                        },
                        { new:true })
                    })
                })
                ctx.body = handleBack({message:'fill google success'})
            }
            //GPT翻譯
            else if (type === 'gpt'){
                let needTranslatorList = []
                let temObj = {}
                let count = 0
                let termDataBase = null
                try {
                    let { termList } = await projectModel.findOne({projectId})
                    let termData = termList && termList.length && await termModel.find({ "projectId": { $in: termList } })
                    termDataBase = termData && termData.map((termItem)=>{
                        return { term:termItem[refLangCode].value , [targetLangCode]:termItem[targetLangCode].value  }
                    })
                } catch (error) {
                    termDataBase = null
                }
                let resLength = res.length
                await bluebird.map(res, async (item,index) => {
                    let key = item.i18nKey
                    let text = item[refLangCode].value
                    temObj = Object.assign({},temObj,{[key]:text})
                    count ++
                    if(count === rows || resLength === (index+1)){
                        needTranslatorList.push(temObj)
                        temObj = {}
                        count = 0
                    }
                })
                try {
                    await bluebird.map(needTranslatorList, async jsonText => {
                        let translatedJson = await gptTranslator({ jsonText, targetLangCode:targetLang,termDataBase})
                        let jsonObjKeys = Object.keys(translatedJson)
                        await bluebird.map(jsonObjKeys, async objItemkey => {
                            let gptTranslatedText = translatedJson[objItemkey]
                            await currentModel.updateOne({projectId,i18nKey:objItemkey},{
                                $set: {
                                    [`${targetLangCode}.value`]: gptTranslatedText,
                                    [`${targetLangCode}.status`]: '4-1gpt',
                                    [`${targetLangCode}.valueLength`]: gptTranslatedText.length,
                                    [`${targetLangCode}.editor`]: userName,
                                    [`${targetLangCode}.updatedAt`]: Date.now()
                                }
                            },
                            { new:true})
                        })
                    })
                    ctx.body = handleBack({message:'fill gpt success'})
                } catch (error) {
                    ctx.body = handleBack({err:error})
                }
            }
        }else{
            ctx.body = handleBack({message:'not need fill'})
        }

    })

}
module.exports = {
    updateI18n,
    updataOneI18nStatus,
    oneClickFill
}