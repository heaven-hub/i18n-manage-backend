const router = require('koa-router')()
const { langCodeModel } = require('../models/index')
const { handleBack,handleQuery } = require('../controller/handles')
const { getTokenInfo } = require('../utils/index')
const fs = require('fs');
const path = require('path')
const absolutePath = path.resolve(__dirname, '../configs/lange-list.json');
const langeOptions = require('../configs/lange-list.json')
router.prefix('/i18n/langCode')
//刪除白名單
router.get('/getLangCodeList',async (ctx)=>{
    let { page,limit } = ctx.query
    let total = await langCodeModel.count({})
    await langCodeModel.find({})
    .skip((page-1) * limit)
    .limit(limit)
    .then(result => {
        ctx.body = handleBack({payload:result,query:handleQuery({page,limit,total})})
    }).catch(err => {
        ctx.body = handleBack({err})
    })
})
//新增白名單
router.post('/addLangCodeList',async (ctx)=>{
    let { langCode,langCodeName } = ctx.request.body
    let has = langeOptions.includes(langCode)
    if(has){
        ctx.body = handleBack({ err: 'error', message: "repeat" })
        return
    }
    try {
        // 把新的數據寫道本地文件
        fs.readFile(absolutePath, 'utf8', (err, data) => {
            if (err) {
                console.error('Error reading file:', err);
                return;
            }
            // 在读取的文件内容中添加新的内容
            let langList = JSON.parse(data)
            langList.push(langCode)
            // 写入文件
            fs.writeFile(absolutePath, JSON.stringify(langList,null,4), 'utf8', (err) => {
                if (err) {
                    console.error('Error writing file:', err);
                    return;
                }
                console.log('File updated successfully');
            });
        });
        let data = await langCodeModel.findOne({langCode})
        if(!data){
            let { userName } = getTokenInfo(ctx)
            let langCodeData = {
                langCode,
                langCodeName,
                creator:userName
            }
            await langCodeModel.create(langCodeData)
            ctx.body = handleBack({ message: "add success" })
        }
    } catch (error) {
        ctx.body = handleBack({ err: error, message: "has error" })
    }
})

module.exports = router