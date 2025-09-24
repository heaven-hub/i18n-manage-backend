module.exports = {
    // dbUrl: process.env.DB_MONGO_URL || 'mongodb://localhost:27087/i18n-manage',
    // dev的端口:27087 uat的端口:27097
    wsUrl: process.env.WS_URL || 'dev-i18n-manage-ws.域名.com',
    wsPort: process.env.WS_PORT || '3001',
    dbUrl: process.env.DB_MONGO_URL || 'mongodb://localhost:27017/i18n-manage',
    jwtSecret:process.env.Jwt_Secret || "JWT_SECRET_LYH",
    passwordSalt:process.env.Jwt_Secret || "JWT_SECRET_LYH",
    // langeOptions: [
    //     "zhTW",
    //     "zhHK",
    //     "zhCN",
    //     "enUS",
    //     "jaJP",
    //     "koKR",
    //     "arAE",
    //     "uzUZ", //乌兹别克语
    //     "ruRU", //俄语
    //     "ruUZ", //乌兹俄语
    //     "th", //泰國
    //     "zhSG", //新加坡
    //     "viVN", //越南
    //     "esES", // 西班牙
    //     "esUS", // 西班牙(美國)
    // ],
}