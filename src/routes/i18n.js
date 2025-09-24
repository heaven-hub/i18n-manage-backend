const router = require('koa-router')()
const { updateI18n,updataOneI18nStatus,oneClickFill } = require('../controller/i18ns/updateI18n')
const { addI18ns,addEmptyI18ns } = require('../controller/i18ns/addI18ns')
const { delI18ns,setDelTag } = require('../controller/i18ns/deleteI18ns')
const { setUIAdderss,selfSetUiAddress } = require('../controller/i18ns/setAddress')
const { searchI18ns,replaceI18ns } = require('../controller/i18ns/searchI18ns')
const { downloadApi } = require('../controller/i18ns/download')
router.prefix('/i18n')
//新增
router.post('/addI18ns', addI18ns)

//修改單条语系
router.put('/updateI18n', updateI18n)
router.put('/update/i18nStatus', updataOneI18nStatus)
//使用zeplin的api找出字串並設置ui地址
router.put('/setAddress',setUIAdderss)
router.put('/self/setAddress',selfSetUiAddress)
//查询语系
router.post('/getI18ns',searchI18ns)
//替換數據
router.post('replace',replaceI18ns)
//下载数据
router.get('/download',downloadApi)
//删除
router.delete('/delI18ns', delI18ns)
//臨時刪除打上標記
router.put('/setDelTag',setDelTag)
//添加一個空的字串
router.post('/addEmpty',addEmptyI18ns)

// 一鍵填充
router.post('/oneClickFill',oneClickFill)
module.exports = router