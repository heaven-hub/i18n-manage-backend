const WebSocket = require('ws')
class ws {
    static online = 0 // 在线连接
    static ws = WebSocket.Server //默认实例
    static init(server) {
        // 创建实例
        this.ws = new WebSocket.Server({ server, path: '/i18nWs' });
        this.ws.on('connection', async (ws, request) => {
            ws.on('message',async (event,data)=>{
                // ws.send(JSON.stringify(request))
                // let Obj = {
                //     event:JSON.parse(event.toString()),
                //     data:JSON.parse(data.toString()),
                //     client:this.ws.clients
                // }
                this.sendToCliect()
            })
        });
    }
    // 发送客户端数据
    static sendToCliect(Data) {
        let iskeep = false // 加个变量做下发成功判断
        if (!(this.ws instanceof WebSocket.Server)) {
            return iskeep;
        }
        const {id } = Data
        this.ws.clients.forEach((client) => {
            client.send(JSON.stringify(client));
            // if (client.readyState === WebSocket.OPEN && client.id === id) {
            //     // 发送给指定匹配id
            //     client.send(JSON.stringify(this.ws.clients));
            //     iskeep = true
            // }
        });
        return iskeep;
    }
}
module.exports = ws