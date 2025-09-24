const mongoose = require('mongoose')
const id = mongoose.Types.ObjectId

const userFormat = {
    userId:{
        type:String,
        default:id
    },
    userName:{
        type:String,
        required:true
    },
    pwd:{
        type:String,
        required:true
    },
    role:{ //用户身份 ['developer','web']
        type:Array,
        required:true
    },
    avater:{
        type:String,
        default:""
    },
    email:{
        type:String,
        default:""
    },
    permissions:{
        i18ns:{
            type:Array,
            default:()=>[]
        },
        edit:{
            type:Array,
            default:()=>[]
        },
    },
    inviter:{
        name:{
            type:String,
            default:''
        },
        email:{
            type:String,
            default:''
        },
        date:{
            type: Number, default: Date.now()
        }
    }
}
const userSchema = new mongoose.Schema(userFormat)

const userModel = mongoose.model('user',userSchema)

module.exports = userModel