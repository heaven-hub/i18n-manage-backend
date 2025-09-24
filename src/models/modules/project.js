const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const projectFormat = {
    projectId:{
        type: String,
        default: id
    },
    developer:{ //開發者身份 web，banckend，安卓
        type:String,
        default:''
    },
    projectName:{
        type:String,
        required:true
    },
    langeCodeList:{
        type:Array,
        required:true
    },
    labelList:{
        type:Array,
        defalut:()=>[]
    },
    admins:{
        type:Array,
        defalut:()=>[]
    },
    termList:{
        type:Array,
        defalut:()=>[]
    },
    translationNotes:{
        type:String,
        default:""
    },
    projectUrl:{
        type:String,
        default:""
    },
    designUrl:{
        type:String,
        default:""
    },
    lastEdit:{
        date:{
            type:Number,
            default:Date.now()
        },
        editor:{
            type:String,
            default:""
        },
    },
    lastSubmit:{
        date:{
            type:Number,
            default:Date.now()
        },
        editor:{
            type:String,
            default:""
        },
    }
}

const projectSchema = new mongoose.Schema(projectFormat)

const projectModel = mongoose.model('project',projectSchema)

module.exports = projectModel