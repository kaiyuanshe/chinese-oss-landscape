# 小 O 评审页 v0.9.7

本目录用于独立评审，不替代 site/catalog.yml 的正式收录流程。数据来自 v0.9.6 公开资料快照及新增项目原始仓库，证据网址保存在 map.json 的 sources、resources 和条目 links 中。跨领域条目只计一次。候选与单独的年报条目不计入 381 条目录。分类为编辑判断，待核来源仍需核实。繁体采用逐字转换，英文覆盖入口、领域和检索摘要，保留原名和原始资料语言。

在本目录执行以下命令。需要 Python 3.10+ 和 Node 22+。

```sh
python3 build.py
python3 verify.py
node test.cjs
node test-api.mjs
cp xO-v0.9.7.html ../../site/pages/xo.html
```

build.py 同步生成静态页、SQLite、推理上下文和 Dify 导入文件 xo.yml。线上站点原构建流程将 site/pages 内容复制到根目录。不要手改生成物。Dify 工作流用检索节点读取内嵌快照，输出带来源的候选给 DeepSeek。导入独立应用后需核对供应商、模型和实际问答，再单独发布。每次更新数据需要重新导入或更新节点，未设置自动同步。

独立 Netlify 项目的基目录设为 tools/xo，使用本目录的 netlify.toml。服务端设置 DIFY_API_KEY 指向已校验的聊天应用，或在 AI Gateway 可用时配置 XO_MODEL 及服务端 OPENAI_BASE_URL、OPENAI_API_KEY。只在函数环境配置凭据。启用前确认额度和限流。用户点击后才发送问题和匹配资料。没有服务配置时使用本地查询，在线入口指向旧版独立 Dify。测试使用模拟服务，不验证供应商额度和回答质量。
