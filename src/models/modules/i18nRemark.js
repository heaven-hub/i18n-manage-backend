const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const i18nRemarkFormat = {
    commentId:{
        type: String,
        default: id
    },
    i18nId:{
        type:String,
        required:true
    },
    userId:{
        type:String,
        required:true
    },
    remarkDesc:{
        type:String,
        required:true
    },
    name:{
        type:String,
        required:true
    },
    avater:{
        type:String,
        defalut:""
    },
    date: {
        type: Number, default: Date.now()
    },
}

const remarkSchema = new mongoose.Schema(i18nRemarkFormat)

const remarkModel = mongoose.model('remark',remarkSchema)

module.exports = remarkModel