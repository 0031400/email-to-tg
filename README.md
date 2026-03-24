### 功能
将 cloudflare 托管的域名转发到 telegram bot
### 效果图
![](images/one.png)
### 部署
#### 1. 安装 nodejs npm yarn
#### 2. 下载依赖包
```
yarn
```
#### 3. 配置环境变量
在 `.env` 文件中写入
```
BotToken=8709400000:00000000-3J1B666666_Bt1HM8Za0666666
ChatId=6578500000
```
#### 4. 发布
```
yarn deploy
```
#### 5 .在 cloudflare 面板配置电子邮件路由
![](images/two.png)
