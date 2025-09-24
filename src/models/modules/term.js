//引入mongoose
const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const langeOptions = require('../../configs/lange-list.json')
//定义Schema数据格式
const langWordFormat = {
    value: { type: String, default: '' },
    valueLength: { type: Number, default: 0 },
    status: { type: String, default: '2new' }, // //3normal:正常, 2new:新增, 1modified:被修改,4-1gpt:谷歌翻譯,, 4-2google:谷歌翻譯,4-3history:歷史翻譯
    editor: { type: String, default: '' },
    updatedAt: { type: Number, default: Date.now() },
    history: {
        type: Array,
        default: () => []
    },
}
const supportLangeObj = {}
langeOptions.forEach(item=>{
    supportLangeObj[item] = {...langWordFormat}
})
const urlFormat = {
    link:{ //Ui圖連結
        type:String,
        default:""
    },
    rect:{ //字串位置信息
        height:{
            type:Number,
            default:0
        },
        width:{
            type:Number,
            default:0
        },
        x:{
            type:Number,
            default:0
        },
        y:{
            type:Number,
            default:0
        },
    },
    uiImgData: { //ui圖信息
        url:{
            type:String,
            default:""
        },
        width:{
            type:Number,
            default:0
        },
        height:{
            type:Number,
            default:0
        },
    },
    editor: { type: String, default: '' },
    updatedAt: { type: Number, default: Date.now() },
}
const termFormat = {
    id: {
        type: String,
        default: id
    },
    isDel:{
        type:Boolean,
        default:false,
    },
    projectId:{
        type: String,
        required: true
    },
    i18nKey: {
        type: String,
        default: id
    },
    remarkList:{
        type:Array,
        default:()=>[]
    },
    uiData:{
        ...urlFormat
    },
    ...supportLangeObj
}
//创建Schema
const termSchema = new mongoose.Schema(termFormat)
//创建Model
const termModel = mongoose.model('term', termSchema)
//抛出模型对象
module.exports = termModel