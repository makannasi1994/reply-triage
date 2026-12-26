# ReplyTriage · 询盘助手

从一长串评论里，先找到想下单、问价格和需要售后的人。

适合运营抖音、小红书、TikTok、Instagram 的小团队和个人创作者。把你有权处理的评论粘贴进来，在电脑上筛选、写备注、导出跟进表。**本地功能免费，无需账号、API Key 或服务器。**

[下载完整 ZIP](https://github.com/makannasi1994/reply-triage/archive/refs/heads/main.zip) · [第一次使用](docs/first-run.md) · [自备 Key 教程](docs/key-guide.md) · [Bahasa Indonesia](docs/panduan.md) · [反馈问题](https://github.com/makannasi1994/reply-triage/issues)

![使用虚构的中文、印尼语和英文评论，按意向筛选并管理跟进进度](docs/preview.png)

## 先试三条

1. 下载 ZIP 后完整解压，用新版 Edge、Chrome 或 Firefox 打开 `index.html`。页面自带 12 条虚构评论。
2. 点击 **导入评论**，粘贴下面三行，再点 **开始筛选**。

```text
我想报名下个月的印尼语晚班，怎么报名？
Kak, berapa harga buku ini termasuk ongkir?
I paid yesterday but haven't received the link. Can I get a refund?
```

3. 第一条问报名，第二条问含运费的价格，第三条是售后。点击对应分类可以分别查看。售后分数低只代表新购意向弱，请单独查看并及时处理。
4. 选中一条评论，核对判断，改分类、写备注，按需复制并修改回复草稿。请回原平台手动回复。
5. 关闭页面前点 **导出 CSV → 全部评论**。下次导入该文件可恢复分类、状态和备注。分数、语言和理由会重新计算，业务词需重新设置。

## 如何准备评论

可以每行粘贴一条，或者导入 UTF-8 的 CSV、TSV、TXT 或 JSON。支持将中文、印尼语、英文混在同一批处理。**没有对接平台数据接口**，不会登录账号、自动抓取评论、批量发送私信或代买数据额度。

```csv
text,author,platform,time
"有试听课吗？",小禾,小红书,09:42
"Kak, mau daftar!",Ayu,TikTok,09:36
```

- 只需要 `text` 一列。也可用「评论内容」「评论正文」「评论」作表头。其他可选列包括 `author`、`platform`、`time`、`url`、`id`、`category`、`status`、`note`。可参考[虚构样例](examples/demo.csv)。
- JSON 可以用 `[{"text":"多少钱？","platform":"抖音"}]`。Excel 请先另存为 CSV UTF-8。多列表格记得保留表头。
- 每次导入上限 5 MB、10,000 条。导入会替换当前列表。选择 **筛选** 可设置业务词或单独查看咨询、推广等类别。
- 本地评分按关键词与表达规则排序。命中不等于成交，口语、反讽和混合语言可能误判。修正分类会保留上一次评分。草稿由本地模板生成。

## 什么时候需要自己的 Key

只在你主动选择 **AI 复核** 时才可能产生第三方费用。此功能可完全跳过。

| 使用方式 | 怎么打开 | 数据去向 |
| --- | --- | --- |
| 本地筛选、跟进、导出 | 双击 `index.html` | 分析在当前页面完成，无需联网 |
| 可选 DeepSeek 复核 | Windows 双击 `start.cmd`，或用 Python 3.10+ 运行 `python serve.py` | 明确同意后，本机程序向 DeepSeek 发送所选正文、临时序号与分类指令，使用自己的 Key 鉴权 |

本机程序只监听 `127.0.0.1`，使用随机端口，不依赖其他 Python 包。每次最多选择 10 条，每条最多 800 个字符。使用者在服务商处自行开通和管理额度，按[官方价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)结算。项目不提供共享 Key、代充或代管服务。详见[自备 Key 教程](docs/key-guide.md)。

请只处理获得授权的数据。发送前务必检查预览，删除正文中的账号、姓名、电话、地址、订单号等信息。项目不主动将密钥和评论持久化到浏览器存储或服务日志。导出的文件、复制的内容和浏览器调试记录仍可能含敏感信息。参阅[安全说明](SECURITY.md)。

## 反馈与开发

欢迎在 [GitHub Issues](https://github.com/makannasi1994/reply-triage/issues/new/choose) 留下误判案例。请用一句虚构的评论，写清语言、实际分类和期望分类。请勿提交真实客户信息、账号凭证或包含这些信息的截图。

```sh
node --test tests/triage.test.cjs
python -B -m unittest discover -s tests
```

可选浏览器回归测试需要开发环境已安装 Playwright 和 Chromium。执行 `node tests/ui-smoke.cjs`，或将环境变量 `CHANNEL` 设为 `msedge` 使用本机 Edge。所有测试都使用本地样例或模拟响应，无需真实密钥。

**English** — A free, local-first inbox for Chinese, Indonesian and English comments. Import authorized exports, identify sales questions, review support requests and save follow-up notes as CSV. Open `index.html` offline. Optional review with your own DeepSeek API key is billed by the provider.

[MIT License](LICENSE) · [makannasi1994](https://github.com/makannasi1994)
