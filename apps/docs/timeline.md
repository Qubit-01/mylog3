# 时间线

记录多元记的功能变化和技术改进，最新内容在前。

## 尚未发布

- 上线多元记使用指南，介绍记录、筛选、分享与存储等功能。
- 增加“写在前面”，说明多元记整理离散数据的初衷。

## 2026-12-26

### HTTPS 证书自动续期

主站和图片服务各用一张免费证书，到期前会自动申请并换上新证书。

**主站（`mylog.ink` 和 `www.mylog.ink`）**

1. 定时任务 `certbot.timer` 每天运行两次 [`certbot renew`](https://eff-certbot.readthedocs.io/en/stable/using.html#automated-renewals)，检查是否需要续期。
2. 快到期时，Certbot 让 Nginx 临时提供验证码。Let’s Encrypt [验证两个域名](https://letsencrypt.org/zh-cn/docs/challenge-types/#http-01-验证)后，签发一张共用证书。
3. Certbot 更新证书文件，通过 [Nginx 插件](https://eff-certbot.readthedocs.io/en/stable/using.html#nginx)重新加载证书，网站无需停机。

**图片服务（`cos.mylog.ink`）**

1. 在腾讯云[我的证书](https://console.cloud.tencent.com/ssl)里开启[自动续费](https://cloud.tencent.com/document/product/400/84479)，让腾讯云提前申请新证书。
2. 在[证书托管](https://console.cloud.tencent.com/ssl/dsc/hosting)里选择「内容分发网络 CDN」和「新证书签发后立即替换」。腾讯云按[托管设置](https://cloud.tencent.com/document/product/400/55818)更新证书并通知替换结果。

**异常提醒**

定时任务 `mylog-tls-check.timer` 每小时运行一次 Python 脚本，检查三个域名实际返回的证书。有效期不足 14 天、验证失败或主站续期异常时，脚本会记录日志，并在登录服务器时显示尚未解决的提醒。

::: details 在服务器上查看配置和日志

```bash
# 查看自动续期和证书检查的下次运行时间
systemctl list-timers certbot.timer mylog-tls-check.timer

# 查看主站证书的有效期和文件位置
sudo certbot certificates

# 查看三个域名最近的检查结果
sudo journalctl -u mylog-tls-check.service -n 12

# 查看检查脚本
cat /usr/local/sbin/mylog-tls-check.py
```

:::

## 2026-08-02

- 支持把筛选结果创建为固定分享或动态分享。
- 分享链接无需登录即可查看，并支持继续加载更多记录。
- 优化图片查看体验。
- 登录后自动返回原页面。

## 2026-07-31

- “我的”支持按可见范围、时间、正文、人员和标签筛选记录。
- 支持从筛选结果中排除个别记录。
- 记录详情支持直接切换公开与隐私状态。
