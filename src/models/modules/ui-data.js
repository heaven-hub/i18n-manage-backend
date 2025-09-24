const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const uiFormat = {
    projectId:{
        type: String,
        required: true
    },
    uiId:{
        type:String,
        default:id
    },
    rect:{
        type:Object,
        default:()=>{}
    },
    content:{
        type:String,
        default:''
    },
    uiImgData:{
        type:Object,
        default:()=>{}
    },
    uiLink:{
        type:String,
        default:''
    }
}
const uiSchema = new mongoose.Schema(uiFormat)

const uiModel = mongoose.model('ui',uiSchema)

module.exports = uiModel