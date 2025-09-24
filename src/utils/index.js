const { verify } = require('jsonwebtoken');
const config = require('../configs')

//去重 元素為對象
function uniqueArray(list,attr){
    for(let i = 1;i<list.length;i++){
        for(let j = 0;j<i;j++){
            if(list[i][attr]=== list[j][attr]){
                list.splice(i,1)
                i--
            }
        }
    }
    return list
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
    uniqueArray,
    getTokenInfo
}