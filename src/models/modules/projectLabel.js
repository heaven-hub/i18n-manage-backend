//專案模板，提供原模板下載，保持數據結構的相似性
const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const template = {
    labelName: { //專案標籤
        type: String,
        default:''
    },
    labelId:{
        type: String,
        default: id
    },
}

const templateSchema = new mongoose.Schema(template)
const templateModel = mongoose.model('projectLabel',templateSchema)
module.exports = templateModel
