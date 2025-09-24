const user = require('./user')
const i18nRouter = require('./i18n')
const projectRouter = require('./project')
const term = require('./term')
const termProjects = require('./termProjects')
const admin = require('./admin')
const remark = require('./i18nRemark')
const history = require('./history')
const langCode = require('./lang-code-router')
const test = require('./test')
module.exports = {
    user,
    i18nRouter,
    projectRouter,
    term,
    termProjects,
    admin,
    remark,
    history,
    langCode,
    test
}
