const { verify } = require('jsonwebtoken');
const config = require('../configs')

function handleQuery({page, limit, total}){
    let totalPages = Math.ceil(total/limit)
    return {found: total, page,currentPage: page, totalPages, limit, total}
}
function handleStatus({value,oldValue,setStatus,oldStatus,refLangeCode,langeCode,updateType}){
    if(setStatus){
        return setStatus
    }else if(updateType === 'udpate' && langeCode !== refLangeCode){
        return '3normal'
    }else if(value && oldValue && value !== oldValue){
        return '1modified'
    }else if(!value){
        return '2new'
    }else {
        return '3normal'
    }
}
function handleBack({err,message,payload,query}){
    if(err){
        return {
            status:{
                code:96012,
                desc:err.message || '',
                message
            }
        }
    }else{
        if(payload){
            return{
                data:{
                    payload,
                    query
                },
                status:{
                    code:0,
                    message
                }
            }
        }else{
            return {
                data:{
                    message
                },
                status:{
                    code:0,
                    message
                }
            }
        }

    }
}

//獲取token信息
let getTokenInfo = (ctx)=>{
    let token = ctx.header.authorization
    token = token.replace('Bearer ','')
    try {
        let userInfo = verify(token,config.jwtSecret)
        return userInfo._doc
    } catch (error) {
        console.error(error);
        return {}
    }
}
module.exports = {
    handleQuery,
    handleStatus,
    handleBack,
    getTokenInfo
}