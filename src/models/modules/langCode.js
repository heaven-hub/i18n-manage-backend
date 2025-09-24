const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const langCodeFormat = {
    langCodeId:{
        type: String,
        default: id
    },
    creator:{ //創建者
        type:String,
        required:true
    },
    langCode:{
        type:String,
        required:true
    },
    langCodeName:{
        type:String,
        required:true
    }
}

const langCodeSchema = new mongoose.Schema(langCodeFormat)

const langCodeModel = mongoose.model('langCode',langCodeSchema)

module.exports = langCodeModel