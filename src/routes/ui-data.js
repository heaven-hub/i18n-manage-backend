const router = require('koa-router')()
const { uiModel } = require('../models/index')
const  { handleBack } = require('../controller/handles')
router.prefix('/ui')
//新增
router.post('/search', async (ctx) => {
    uiModel.find()
})