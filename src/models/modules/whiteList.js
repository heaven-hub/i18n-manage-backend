const mongoose = require('mongoose')
const listFormat = {
    email:{
        type:String,
        default:''
    },
    inviter:{
        name:{
            type:String,
            default:""
        },
        email:{
            type:String,
            default:""
        },
        date:{
            type: Number, default: Date.now()
        }
    }
}
//创建Schema
const listSchema = new mongoose.Schema(listFormat)
//创建Model
const listModel = mongoose.model('whiteList', listSchema)

//抛出模型对象
module.exports = listModel