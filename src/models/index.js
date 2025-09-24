const i18nModel = require('./modules/i18n')
const userModel = require('./modules/user')
const projectModel = require('./modules/project')
const termModel = require('./modules/term')
const termProjectsModel = require('./modules/termProjects')
const whiteListModel = require('./modules/whiteList')
const projectLabel = require('./modules/projectLabel')
const remarkModel = require('./modules/i18nRemark')
const historyI18nsModel = require('./modules/historyI18ns')
const historyFileListModel = require('./modules/historyFileList')
const uiModel = require('./modules/ui-data')
const langCodeModel = require('./modules/langCode')
module.exports = {
    i18nModel,
    userModel,
    projectModel,
    termModel,
    termProjectsModel,
    whiteListModel,
    projectLabel,
    remarkModel,
    historyI18nsModel,
    historyFileListModel,
    uiModel,
    langCodeModel
}