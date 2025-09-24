const WS = require('./src/ws/index')
// do something
const data = {}
const send = WS.sendToCliect(data) // 下发数据
if (send) {
    return 'success'
}
// if (!(request.url.includes('/i18nWs'))) {
//     return ws.close();
// }
// this.online = this.ws._server._connections;
// console.log(`socket当前在线${this.online}个连接`)
// const {
//     query: { id }
// } = quertString.parseUrl(request.url);
// if (!id) {
//     return ws.close();
// }
// try {
//     //do something
//     // 这里可以做一些加强判断查询数据库等行为

//     ws.id = id // 添加ws实例的唯一标识
//     const obj = { "message": "连接成功", "retCode": 200 }
//     ws.send(JSON.stringify(obj))
// } catch (error) {
//     console.log('websocket connection error', error)
//     return ws.close();
// }
module.exports = send