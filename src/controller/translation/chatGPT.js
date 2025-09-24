const { OpenAIClient, AzureKeyCredential } = require("@azure/openai");
const endpoint = '';
const azureApiKey = '';
const client = new OpenAIClient(endpoint, new AzureKeyCredential(azureApiKey));
// let json = {
//     "login_error_msg":"請檢查用户名或密碼是否正確",
//     "unknown_error":"發生未知錯誤，請檢查網絡後重試",
//     "project_list_not-data":"還沒有專案，請按右上角【新增項目】按鈕添加",
//     "project_select.langeCode_ph":"篩選語系(可多選)",
//     "upload_input_type_example.json":"请输入json格式的文本:{ \"example\":\"例如\" }",
//     "upload_input_type_example.xml":"请输入xml格式的文本:\n<string name=\"example\">例如</string>",
//     "upload_input_type_example.csv":"请输入csv格式的文本:\nKey,en-us, zh-tw, zh-cn \n\"example\",\"example\",\"例如\",\"例如\"",
//     "upload_input_type_example.strings":"请输入strings格式的文本:\"example\" = \"例如\";",
//     "sort_type_2_desc":"按照字串狀態:修改>新增>正常",
//     "how_to_get_ui_user_token.desc":"1.打開一頁UI圖 <br/>2.按 fn+F12 或 F12 打開控制台 <br/>3.複製這段代碼貼入圖中示範位置 : <br/>4.操作如圖示(點擊圖片放大) <br/>",
// }
// enUS: 'new Project'
// let termList = [
//     { term: '新增項目', zhCN: '添加項目' }
// ]
async function gptTranslator({jsonText = null, targetLangCode,termDataBase = null}) {
    if(!jsonText){
        return
    }
    let termPrompt =  termDataBase && `請根據這份術語庫 ${JSON.stringify(termDataBase)}`
    let messages = [
        { role: "system", content: `你是一個專業的${targetLangCode}翻譯人員` },
        { role: "assistant", content: `${termPrompt}  把下面的json翻譯成${targetLangCode},並且只輸出翻譯後的內容，且不要隨便刪減添加符號` },
        { role: "user", content: `${JSON.stringify(jsonText)}` },
    ];
    return new Promise(async (resolve, reject) => {
        try {
            const deploymentId = "";
            const result = await client.getChatCompletions(deploymentId, messages);
            let resText = result && result.choices[0] && result.choices[0].message.content
            if(resText){
                try {
                    resolve(JSON.parse(resText))
                } catch (error) {
                    resolve(resText)
                }
            }else{
                reject('error')
            }
        } catch (error) {
            reject(error)
            console.log('error', error)
        }
    })
}

// gptTranslator({targetLangCode:'zhCN'})

module.exports = gptTranslator