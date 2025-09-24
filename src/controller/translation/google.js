const axios = require('axios');
// Google Translate API密钥
const apiKey = '';
const googleTranslator = async ({ text, targetLangCode, sourceLanguage = 'zh-TW' }) => {
    return new Promise(async (resolve, reject) => {
        await axios.get('https://translation.googleapis.com/language/translate/v2', {
            params: {
                q: text,
                target: targetLangCode,
                source: sourceLanguage,
                key: apiKey,
            },
        })
            .then(response => {
                let translatedText = response.data.data.translations[0].translatedText
                resolve(translatedText)
            })
            .catch(error => {
                reject(error)
                console.error('翻译请求失败:', error);
            });
    })

}

module.exports = googleTranslator