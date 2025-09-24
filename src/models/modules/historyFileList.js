const mongoose = require('mongoose')
const historyListFormat = {
    projectId:{
        type: String,
        required: true
    },
    version:{
        type:String,
        required: true
    },
    fileList:{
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

const historyListSchema = new mongoose.Schema(historyListFormat)

const historyListModel = mongoose.model('historyList',historyListSchema)

module.exports = historyListModel