# 搜搭

用一句话说出想找什么样的搭子，AI 在 24 小时内持续帮你找同频的人。先做微信小程序，之后做 App。

## 这个目录里有什么

| 路径 | 内容 |
|---|---|
| `index.html` 和其他 `.html` | 可点击的界面原型，共 24 张页面。线上地址：https://hefengxinyue-hue.github.io/qupei/ |
| `motion.css`、`motion.js` | 原型里的动效和演示用的小交互 |
| `DESIGN.md` | 设计说明：颜色、样式规则、页面清单、业务规则、动效清单、尚未确定的事项 |
| `CLAUDE.md` | 给 Claude Code 的工作说明 |
| `app/` | 小程序代码，在单独的私有仓库里，这里看不到 |

## 在另一台电脑上继续

```
git clone https://github.com/hefengxinyue-hue/hefengxinyue-hue.github.io.git
```

再进入 `qupei/`，把私有的代码仓库克隆到 `app/`：

```
git clone https://github.com/hefengxinyue-hue/qupei-app.git app
```

然后用微信开发者工具打开 `qupei/app/`，或者在 `qupei/` 目录里启动 Claude Code。

## 注意

这个仓库是公开的，所有文件任何人都能看到。小程序的 AppSecret、云开发密钥、大模型接口密钥都不要提交进来，只放在云开发后台的环境变量里。
