# 超速电竞官网

超速电竞的静态官方网站，展示品牌、应用下载方式、游戏、陪玩伙伴和用户评价，并提供在线客服及用户协议、隐私政策入口。网站使用原生 HTML、CSS 和 JavaScript，无需安装前端依赖。

## 项目结构

```text
index.html               首页源码
join.html                加入我们页面
experience.html          应用体验页面
games.html               支持游戏页面
companions.html          陪玩介绍页面
reviews.html             用户评价页面
styles.css               页面样式
script.js                页面交互
assets/                  图片、图标和第三方客服脚本
legal/                   用户协议和隐私政策
tools/build.py           构建脚本
deploy/nginx-cache.conf  Nginx 缓存配置示例
dist/                    构建后的部署目录
```

## 本地预览

在项目根目录运行：

```sh
python3 -m http.server 8000
```

在浏览器打开 `http://localhost:8000/`。日常修改请编辑根目录下的源码，而不是直接修改 `dist`。

## 构建与部署

每次发布前，在项目根目录运行：

```sh
python3 tools/build.py
```

将生成的 `dist` 目录完整部署到网站根目录。不要直接部署旧的 `dist`，也不要只上传其中一部分文件。修改法律页面后也需重新构建并发布。

构建脚本根据文件内容计算版本号，并更新页面引用的样式、脚本和静态资源地址。内容变化时版本号才会变化；浏览器获取新版首页后，会请求新版资源。版本号不会自动刷新已经打开的页面。

## 缓存配置

请运维在源站和 CDN 对首页、其他 HTML 页面及静态资源设置响应头 `Cache-Control: no-cache`，让浏览器使用缓存前向服务器验证。Nginx 示例见 [deploy/nginx-cache.conf](deploy/nginx-cache.conf)，需要与现有站点配置合并；其他服务器或 CDN 请配置等效策略。确保 CDN 不覆盖此响应头，并能回源验证最新文件。

首次启用时，请同时清除 CDN 中的旧缓存。已经被浏览器按旧策略长期缓存的页面，新的响应头无法主动更改：它们要等旧缓存过期、重新验证或用户主动刷新后才会收到新策略。如果旧站注册过 Service Worker，还需单独检查和更新它；本项目源码未注册 Service Worker。

发布后可用以下命令检查实际响应头，并用浏览器普通刷新验证更新：

```sh
curl -I https://你的域名/
curl -I https://你的域名/styles.css
```
