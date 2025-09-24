const mongoose = require('mongoose')
const config = require('../configs/index');
mongoose.set('strictQuery', false);
module.exports = () => {
    mongoose.connect(config.dbUrl).then(() => {
        console.log('数据库连接成功！');
    }).catch((err) => {
        console.error("数据库连接错误", err);
    })
}