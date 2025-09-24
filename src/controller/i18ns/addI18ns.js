
const { handleStatus, handleBack } = require('../handles')
const bluebird = require('bluebird')
const { i18nModel,termModel } = require('../../models/index')
const { getTokenInfo,uniqueArray } = require('../../utils/index')

//新增
let addI18ns = async (ctx) => {
    // projectType 默認是i18n ，可以為term
    let { projectType,projectId, langeCode, langeCodeList, jsonString, refLangeCode = 'zhTW' } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let { userName } = getTokenInfo(ctx)
    try {
        let i18nJson = JSON.parse(jsonString)
        if (typeof i18nJson !== 'object') {
            ctx.body = handleBack({ err: 'not json', message: "not json" })
            return
        }
        await bluebird.map(Object.keys(i18nJson), async key => {
            await currentModel.findOne({ projectId, i18nKey: key })
                .then(async (item) => {
                    let newValue = i18nJson[key]
                    let valueLength = newValue.length
                    if (!item) {
                        await currentModel.create(
                            {
                                projectId,
                                i18nKey: key,
                                [langeCode]: {
                                    value: newValue,
                                    valueLength,
                                    status: '3normal',
                                    editor: userName,
                                    updatedAt: Date.now()
                                }
                            }).catch((err) => {
                                ctx.body = handleBack({ err: err })
                                return
                            })
                    } else {
                        let oldItem = Object.assign({},item._doc)
                        let oldValue = oldItem[langeCode].value
                        if(oldValue === newValue){
                            return
                        }
                        let modifiedDate = oldItem[langeCode].updatedAt
                        let status = handleStatus({ value: newValue, oldValue, refLangeCode, langeCode })
                        oldItem[langeCode].history.push({ value: oldValue, modifiedDate, dataType: 'history' })
                        let history = uniqueArray(oldItem[langeCode].history, 'value').slice(0, 9)
                        if (refLangeCode === langeCode && status === '1modified') {
                            langeCodeList.forEach(lange => {
                                if (lange !== refLangeCode) {
                                    if (oldItem[lange].status !== '2new') {
                                        oldItem[lange].status = '1modified'
                                    }
                                }
                            })
                        }
                        oldItem[langeCode] = Object.assign({},oldItem[langeCode],{
                            valueLength,
                            value: newValue,
                            status: status,
                            editor: userName,
                            history,
                            updatedAt: Date.now()
                        })
                        await currentModel.findByIdAndUpdate(oldItem._id,
                            oldItem,
                            { new: true } //返回更新後的數據
                        )
                        .then(async (res) => {
                            let isAllModified = langeCodeList.filter(lange => lange !== refLangeCode).every(lange => {
                                return res[lange].status !== '1modified'
                            })
                            if (isAllModified) {
                                await currentModel.findByIdAndUpdate(res._id, {
                                    $set: {
                                        [`${refLangeCode}.status`]: '3normal',
                                    }
                                }, { new: true })
                            }
                        }).catch((err) => {
                            ctx.body = handleBack({ err, message: err })
                        })
                    }
                })
                .catch((err) => {
                    ctx.body = handleBack({ err: err })
                    return
                })
        }).then(() => {
            ctx.body = handleBack({ message: 'add i18ns success' })
        })
    } catch (_) {
        ctx.body = handleBack({ err: 'not json', message: "not json" })
        return
    }
}
let addEmptyI18ns = async (ctx) => {
    let { projectType,projectId,lines } = ctx.request.body
    let currentModel = (projectType && projectType) === 'term' ? termModel : i18nModel
    let addLines = new Array(+lines);
    let emptyArray = []
    try {
        await bluebird.map(addLines,async ()=>{
            let emptydata = await currentModel.create( { projectId })
            emptyArray.push(emptydata)
         })
    } catch (error) {
        ctx.body = handleBack({ err: error })
    }
    ctx.body = handleBack({ payload:emptyArray, message: 'add empty success' })
}
module.exports = {
    addI18ns,
    addEmptyI18ns
}