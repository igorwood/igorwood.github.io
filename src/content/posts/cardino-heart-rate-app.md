---
title: '给心率带做一个 iPhone App：Cardino 开发记录'
description: '从 BLE 协议、后台记录到导出 CSV：一个晚上做出可用版本，以及五个真正卡住过我的坑。'
pubDate: 2026-11-29T15:50:00+08:00
tags: ['项目复盘', 'iOS', '蓝牙']
---

手边有一条 Magene H603 心率带。官方 App 能实时显示心率，也能看电量，但数据看完就没了：没有历史，没有曲线，导不出来。

我想要的其实很简单：戴上带子，手机上能看见现在多少，还能回看昨天下午那段，并且能把数据丢进 Excel。于是就动手写了一个。

## 先读协议，再写界面

心率带是标准 BLE 外设，走 Bluetooth SIG 的 Heart Rate Service（`0x180D`），心率从 `0x2A37` 特征以通知方式推送；电量在 `0x180F` 的 `0x2A19`。

`0x2A37` 一帧由一个 flags 字节开头，后面字段是否存在、心率是一个字节还是两个字节，全看 flags：

| bit | 含义 |
| --- | --- |
| 0 | 心率值位宽：0 为 uint8，1 为 uint16 |
| 1 | 传感器接触状态 |
| 2 | 是否支持接触检测 |
| 3 | 是否带能量消耗字段 |
| 4 | 是否带 RR 间期 |

RR 间期是每拍的时间间隔，单位 1/1024 秒。解析不复杂，但要处理截断、0 值、uint16 这些边界：

```swift
let flags = bytes[0]
let is16Bit = flags & 0x01 != 0
var index = 1
var bpm = is16Bit ? Int(bytes[1]) | Int(bytes[2]) << 8 : Int(bytes[1])
index = is16Bit ? 3 : 2

if flags & 0x10 != 0 {                       // 这一帧带 RR 间期
    while index + 1 < bytes.count {
        let raw = Int(bytes[index]) | Int(bytes[index + 1]) << 8
        index += 2
        rr.append(Double(raw) / 1024.0 * 1000)   // 1/1024 秒 → 毫秒
    }
}
```

把这段做成不依赖 CoreBluetooth 的纯函数之后，单元测试就好写了：构造十几个字节数组，断言解析结果。16 个断言覆盖 uint8、uint16、接触位、能量字段、多段 RR、0 值、截断包和超范围，一次全过。

这也是整个项目里我唯一先写测试的地方，事后看最划算。

## 三个决定

**不用厂商 SDK。** 数据是标准协议，官方 App 的问题不在“读不到”，而在“读完就丢”。自己接 CoreBluetooth 反而更短。

**一次记录一个 JSON 文件。** 不做数据库，一个会话写一个文件，坏了只坏一条；导出就是拷贝。代价是全量读写，但一小时记录也就一兆出头，够用很久。

**后台只声明 `bluetooth-central`。** 锁屏后只要带子还在每秒推送，进程就不会被挂起，记录能继续。不用定位、不用静音音频那种保活手段。

## 界面

先按 iPhone 16e 的 390 × 844 出设计稿，再写代码。配色参考 Apple 健康：浅灰底、白卡片、心率的红。

![实时页：心率、电量、区间与最近 5 分钟曲线](/images/posts/cardino/live.png)

写界面时最省时间的做法是先把字号和间距定死，再用 SwiftUI 拼。主数字 96 pt 圆体，卡片 26 pt 圆角，剩下的都是重复劳动。

## 五个坑

### 虚线跑到卡片上

曲线里我按最大心率的 60/70/80/90% 画了四条区间虚线。心率 68 的时候，纵轴范围只有 46 到 100，四条线全在范围外。我以为图表会裁掉它们，结果 Swift Charts 把它们按比例外推，画到了上面的卡片上，看起来像界面上多了几道莫名其妙的虚线。

修法是两层：只画落在纵轴范围内的线，再给图表加 `.clipped()` 兜底。

```swift
private var visibleZoneLines: [HeartRateZone] {
    let domain = yDomain
    return HeartRateZones.zones(maxHeartRate: maxHeartRate)
        .dropFirst()
        .filter { Double($0.lower) >= domain.lowerBound && Double($0.lower) <= domain.upperBound }
}
```

### “有数”不等于“在记录”

第一版把“实时显示”和“记录”分开了：不点开始记录，就只是看数。于是出现了很典型的一幕——看着心率一直在跳，历史里却只有五分钟。

后来补了三件事：历史页顶部显示正在进行的记录（计时、条数、结束保存按钮）；连接后自动开始记录；每小时自动切一段保存。记录这件事不该依赖用户记得按按钮。

### 带子同一时间只能连一个主机

调试时经常连不上，因为手机上的官方 App 或码表还占着连接。扫描得到、连接被拒。这类问题只能靠错误提示写清楚，代码救不了。

### 每一拍会发好几帧

看数据才发现，带子并不是一拍一帧：同一拍的心率和 RR 会重复推送好几次，一秒大约两帧。对显示没影响，但算 HRV 时会出问题——重复的 RR 差值都是 0，rMSSD 会被拉低。

正确的做法是“RR 变化超过 2 ms，或距上一拍超过 0.8 倍 RR 才算新拍”。这个还没改，记在这里。

### 免费的签名只活七天

用个人 Apple ID 签名，证书七天过期，App 就打不开了；每次重装还会重启应用，正在记录的会话会中断。为此加了 20 秒一次的草稿落盘，重开时提示“上次记录被中断，可以接着录”。安装脚本也就成了日常工具，过期了重跑一次。

## 怎么确认它真的在工作

除了单元测试，我主要靠两条：

一是把手机里的沙盒数据拉回电脑核对。

```bash
xcrun devicectl device copy from --device <UDID> \
  --domain-type appDataContainer --domain-identifier com.example.cardino \
  --source "Library/Application Support/Cardino" --destination ./backup
```

二是给导出加了个离线校验：读一个会话文件，导出两次，断言行数等于 1 + 2n。批量导出和按日期范围导出都是这么验的，比在手机上数行靠谱。

## 结果

现在它能做的事：实时心率与电量、锁屏继续记录、历史与曲线、心率区间与 HRV、单条或按日期范围导出 CSV。代码开源在 [magene-heart-rate-ios](https://github.com/igorwood/magene-heart-rate-ios)，MIT。

![记录详情：曲线、区间分布与右上角的导出入口](/images/posts/cardino/detail.png)

## 如果重来

会先做“正在记录”的状态显示，再做记录本身。功能是对的，但状态不可见，用户就会怀疑它没工作。

会早点把测试写成脚本而不是临时命令。解析器那 16 个断言后来一直是我改代码时的安全网。

也会一开始就把设备编号、Bundle ID、Team ID 这些私人信息换成占位符——开源前再来一遍，连设计稿里印着的编号都得重新生成，比想象中麻烦。
