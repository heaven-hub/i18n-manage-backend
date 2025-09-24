const axios = require('axios')
const { getTokenInfo } = require('../../utils/index')
const { handleBack } = require('../handles')
const { i18nModel,uiModel,termModel } = require('../../models/index')
const bluebird = require('bluebird')
const { URL } = require('url');
const { uniqueArray } = require('../../utils/index');
const  setUIAdderss = async (ctx)=>{
    let { projectType,i18nLangeCode = 'zhTW',uiLink,uiToken,uiKeyWord, projectId} = ctx.request.body
    axios.defaults.headers.common['zeplin-token'] = uiToken;
    try {
        if(uiLink && uiToken && uiKeyWord){
            await locateWholeProject(ctx).then(()=>{
                ctx.body = handleBack({message:'success'})
            }).catch(err=>{
                console.log('error');
                console.error(err);
                ctx.body = handleBack({err,message:err})
            })
        }
        if(uiLink && uiToken && !uiKeyWord){
            await locateOneUIPage({projectType,uiLink,projectId,i18nLangeCode},ctx).then(()=>{
                console.log('success')
                ctx.body = handleBack({message:'success'})
            }).catch(err=>{
                console.error(err);
                ctx.body = handleBack({err,message:err})
            })
        }
    } catch (err) {
        console.error(err);
        ctx.body = handleBack({err,message:err})
    }

}
const locateOneUIPage = async (query,ctx)=>{
    let {projectType, i18nLangeCode = 'zhTW',projectId,uiLink } = query
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    let layerContentList = []
    return new Promise(async (resolve,reject)=>{
        try {
            const myURL = new URL(uiLink);
            const pathname = myURL.pathname.split('/')
            let uiProjectId = pathname[2]
            let screenId = pathname[4]
            let uiImgData = {
                url:'',
                width:0,
                height:0
            }
            //獲取最新版本ui數據
            await axios.get(`https://api.zeplin.io/v2/projects/${uiProjectId}/screens/${screenId}/versions`)
            .then(async ver=>{
                let uiapi = ver && ver.data.versions[0].fullSnapshotUrl
                await axios.get(uiapi).then(res=>{
                    uiImgData.url = res.data.url
                    uiImgData.width = res.data.width
                    uiImgData.height = res.data.height
                    let getlayers = (layers,x,y) =>{
                        layers.forEach(item=>{
                            item.rect.x += x
                            item.rect.y += y
                            if(item.content){
                                let { rect,content} = item
                                layerContentList.push({ rect,content,uiImgData,uiLink})
                            }
                            if(item.layers){
                                getlayers(item.layers,item.rect.x,item.rect.y)
                            }
                        })
                    }
                    getlayers(res.data.layers,0,0)
                }).catch(err=>{
                    reject(err)
                    console.log('error');
                })
                let filterArray = uniqueArray(layerContentList,'content')
                await bluebird.map(filterArray, async (layer,index) => {
                    await uiModel.findOne({projectId,content:layer.content})
                    .then(async res=>{
                        if(!res){
                            await uiModel.create({projectId,rect:layer.rect,content:layer.content,uiImgData,uiLink})
                        }
                    })
                    await currentModel.findOne({ projectId, [`${i18nLangeCode}.value`]:layer.content})
                    .then(async res=>{
                        if(!res){
                            return
                        }
                        if(!res.uiData.link || (res[`${i18nLangeCode}.status`] === '1modified')){
                            await currentModel.updateOne({ projectId, [`${i18nLangeCode}.value`]:layer.content},
                            { uiData:{ link:uiLink, editor:userName ,rect:layer.rect,uiImgData }},
                            { new:true })
                        }

                    }).catch((err)=>{
                        reject(err)
                        console.log('error');
                    })
                })
                resolve('success')
            })
            .catch(err=>{
                reject(err)
                console.log('err1');
            })
        } catch (err) {
            reject(err)
            console.log('error');
        }
    })
}
const locateWholeProject = async (ctx)=>{
    let { projectType,uiLink,uiKeyWord,projectId,i18nLangeCode='zhTW' } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    return new Promise(async (resolve,reject)=>{
        try {
            const myURL = new URL(uiLink);
            const pathname = myURL.pathname.split('/')
            let uiProjectId = pathname[2]
            await axios.get(`https://api.zeplin.io/v4/projects/${uiProjectId}`) //獲取整個項目的頁面ID
            .then(async res=>{
                let arr = res && res.data.sections.filter(item=>item.name.includes(uiKeyWord))
                let screens = arr.map(item=>item.screens)
                let searchKeyWordcreens = [].concat.apply([], screens);
                await bluebird.map(searchKeyWordcreens,async screenId =>{
                    let pageUrlStr = `https://app.zeplin.io/project/${uiProjectId}/screen/${screenId}`
                    await locateOneUIPage({projectType,projectId,uiLink:pageUrlStr,i18nLangeCode},ctx)
                })
            }).catch(err=>{
                reject(err)
                return
            })
            // 把剩餘沒有字串定位的進行第二次定位
            let resI18n = await currentModel.find({projectId,'uiData.link':''})
            if(resI18n && resI18n.length){
                await bluebird.map(resI18n,async (item)=>{
                    //將字串中的非中文內容清除，提高匹配準確率
                    let queryString = item.zhTW.value.replace(/[^\u4e00-\u9fa5]/g, '');
                    const targetRegex = new RegExp([...queryString].map(char => `(?=.*${char})`).join(''));
                    let uiRes = await uiModel.findOne({projectId,content: targetRegex })
                    if(uiRes){
                        let { userName } = getTokenInfo(ctx)
                        await currentModel.updateOne({ projectId, [`${i18nLangeCode}.value`]:item.zhTW.value},
                            { uiData:{ link:uiRes.uiLink, editor:userName ,rect:uiRes.rect,uiImgData:uiRes.uiImgData }},
                            { new:true })
                    }
                })
             }
             resolve('success whole')
        } catch (err) {
            reject(err)
            console.log('error');
        }
    })
}
const selfSetUiAddress = async (ctx)=>{
    let { projectType,uiLink,uiToken,uiWord, objId} = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    axios.defaults.headers.common['zeplin-token'] = uiToken;
    let layerContentList = []
    try {
        const myURL = new URL(uiLink);
        const pathname = myURL.pathname.split('/')
        let uiProjectId = pathname[2]
        let screenId = pathname[4]
        let uiImgData = {
            url:'',
            width:0,
            height:0
        }
        //獲取最新版本ui數據
        await axios.get(`https://api.zeplin.io/v2/projects/${uiProjectId}/screens/${screenId}/versions`)
        .then(async ver=>{
            let uiapi = ver && ver.data.versions[0].fullSnapshotUrl
            await axios.get(uiapi).then(res=>{
                uiImgData.url = res.data.url
                uiImgData.width = res.data.width
                uiImgData.height = res.data.height
                let getlayers = (layers,x,y) =>{
                    layers.forEach(item=>{
                        item.rect.x += x
                        item.rect.y += y
                        if(item.content){
                            let { rect,content} = item
                            layerContentList.push({ rect,content,uiImgData,uiLink})
                        }
                        if(item.layers){
                            getlayers(item.layers,item.rect.x,item.rect.y)
                        }
                    })
                }
                getlayers(res.data.layers,0,0)
            }).catch(err=>{
                ctx.body = handleBack({err,message:err})
                console.log('get ui error');
            })
            console.log('layerContentList',layerContentList)
            let filterArray = uniqueArray(layerContentList,'content')
            let layer = filterArray.find(item=>item.content.replace(/[^\u4e00-\u9fa5]/g, '') === uiWord.replace(/[^\u4e00-\u9fa5]/g, ''))
            if(!layer){
                ctx.body = handleBack({err:'not found content string'})
                return
            }
            await currentModel.findByIdAndUpdate(objId,
            { uiData:{ link:uiLink, editor:userName ,rect:layer.rect,uiImgData }},
            { new:true })
            .then((res)=>{
                ctx.body = handleBack({message:'success',payload:res})
            }).catch(err=>{
                ctx.body = handleBack({err,message:err})
                console.log('udpate error');
            })
        })
        .catch(err=>{
            ctx.body = handleBack({err,message:err})
            console.log('err axios',err);
        })
    } catch (err) {
        ctx.body = handleBack({err,message:err})
        console.log('error');
    }
}
module.exports = {
    setUIAdderss,
    selfSetUiAddress
}