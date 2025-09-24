'use strict'
const router = require('koa-router')()
const  { handleQuery,handleBack } = require('../controller/handles')
const { historyModel,historyListModel } = require('../models/index')
router.prefix('/i18n/history')

router.get('/list', async (ctx) => {
    let { projectId,limit,page,sort } = ctx.query
    let total = await historyListModel.count({projectId})
    await historyListModel.find({projectId})
    .skip((page-1) * limit)
    .limit(limit)
    .sort(sort)
    .then(result => {
        ctx.body = handleBack({payload:result,query:handleQuery({page,limit,total})})
    }).catch(err => {
        ctx.body = handleBack({err})
    })
})
router.get('/data', async (ctx) => {
    let { projectId,version } = ctx.query
    await historyModel.findOne({projectId,version})
    .then(result => {
        ctx.body = handleBack({payload:result})
    }).catch(err => {
        ctx.body = handleBack({err})
    })
})
module.exports = router