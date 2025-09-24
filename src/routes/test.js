const router = require('koa-router')()
// i18n/test/translation
router.prefix('/i18n/test')
const axios = require('axios')
router.post('/translation', async (ctx) => {
    let { text,targetLanguage } = ctx.request.body
    console.log('ctx.request.body',ctx.request.body)
    // 设置翻译文本和目标语言代码
    // const text = 'Hello, world!';
    // const targetLanguage = 'zh-CN';
    // 设置你的Google Translate API密钥
    const apiKey = 'AIzaSyDBcsYno5RwhquyJsJJvHaS4Hi0pL-N1qk';
    // 发送翻译请求
    await axios.get('https://translation.googleapis.com/language/translate/v2', {
        params: {
            q: text,
            target: targetLanguage,
            key: apiKey,
      },
    })
        .then(response => {
            // 解析并输出翻译结果
            // const jsonString = JSON.stringify(response.data, (key, value) => {
            //     if (typeof value === 'object' && value !== null) {
            //       if (value === response.data) {
            //         // 处理循环引用，例如将循环引用属性设置为 null
            //         return null;
            //       }
            //     }
            //     return value;
            //   });
            ctx.body = response.data.data.translations
        })
        .catch(error => {
            ctx.body = error
            console.error('翻译请求失败:', error);
        });

})
module.exports = router