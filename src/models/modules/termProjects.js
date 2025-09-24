const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId
const termProjectsFormat = {
    projectId:{
        type: String,
        default: id
    },
    projectName:{
        type:String,
        required:true
    },
    langeCodeList:{
        type:Array,
        required:true
    },
    admins:{
        type:Array,
        defalut:()=>[]
    },
    translationNotes:{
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

const termProjectsSchema = new mongoose.Schema(termProjectsFormat)

const termProjectsModel = mongoose.model('termProjects',termProjectsSchema)

module.exports = termProjectsModel