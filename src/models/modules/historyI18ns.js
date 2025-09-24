const mongoose = require('mongoose')
const historyFormat = {
    projectId:{
        type: String,
        required: true
    },
    version:{
        type:String,
        required: true
    },
    versionData:{
        type:Array,
        default:()=>[]
    },
    editor:{
        type:String,
        required: true
    },
    date: {
        type: Number, default: Date.now()
    },
}

const historySchema = new mongoose.Schema(historyFormat)

const historyModel = mongoose.model('history',historySchema)

module.exports = historyModel