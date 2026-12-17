# 圆明园 · 三园漫游

**在线漫游**　<https://sitekeeply.github.io/shares/yuanmingyuan/> · [GitHub Pages 分享首页](https://sitekeeply.github.io/shares/)

**离线漫游**　下载 [index.html](index.html)，用浏览器打开即可入园。页面内置 Three.js、贴图、字体与生成场景的代码，可以单独复制、断网运行。推荐使用开启硬件加速、支持 WebGL 2 的新版 Chrome。

**网站部署请上传整个 `dist/` 目录的内容。** 拆分版的入口和资源需要一起使用，详见[部署说明](部署说明.md)。

[![从福海望方壶胜境，浏览器实时画面](preview.jpg)](index.html)

从方壶胜境出发，按 **O** 升到三园上空。点悬浮的景名直达观景点，也可以双击任意一处地面，降至那里的上空。想随镜头先走一圈，按 **G** 启动 20 站精华导览，随时可以接手操作。

## 怎么逛

右下角的全园地图收录了 **71 处景点**，含圆明园四十景、长春园及其北面的西洋楼、绮春园。按 **M**，输入景名或编号即可定位。点左下角景名可读介绍，其中 **25 处**另有近景、室内或俯瞰视角。

| 想去的地方 | 可以试试 |
| --- | --- |
| 41 大宫门 → 1 正大光明 | 点景名，选「沿中轴入园」，按住 W 过御河、穿出入贤良门、登阶入殿，看五屏风宝座。 |
| 29 方壶胜境 → 32 蓬岛瑶台 | 在福海按 B 登船，贴着水面看石台和倒影。到蓬岛瑶台后点景名，俯瞰三岛。 |
| 10 坦坦荡荡、20 澹泊宁静、22 水木明瑟 | 从介绍中切到池边看游鱼，到田埂看稻穗，再去找水轮带动的翎毛扇。 |
| 70 买卖街 → 71 同乐园 | 从双桥沿街走，随后登上戏台回望看戏楼。按 T 切换到月夜看灯。 |
| 54 黄花阵 → 56 海晏堂 → 58 大水法 | 从南门走迷宫，到海晏堂近看十二生肖，再从 59 观水法回望喷水池。 |
| 67 凤麟洲、62 鉴碧亭 | 到绮春园切换「日暮」，进入鉴碧亭从檐下望湖。 |

![浏览器截图，上排为九洲清晏、正大光明、曲院风荷，下排为大水法、鉴碧亭、同乐园](views.jpg)

### 电脑

| 操作 | 鼠标或按键 |
| --- | --- |
| 环顾、前进和后退 | 按住鼠标左键拖动，滚轮推近或拉远 |
| 自由移动 | W A S D 或方向键，按住 Shift 加速 |
| 飞行升降 | E 上升，Q 下降 |
| 漫步、飞行 | V 切换。漫步时沿地面、台阶和桥面行走 |
| 泛舟 | B 登船，W / S 前进或后退，A / D 转舵。附近没有合适的水面时转到福海 |
| 地图、鸟瞰 | M 看地图，O 俯瞰三园。地图也支持双击定位 |
| 上一景、下一景 | `[` 和 `]` |
| 自动导览 | G 开始、暂停或继续，Esc 退出。也可随时拖动画面自行游览 |
| 找回方向 | R 回当前景点，Shift + R 或点左上角园名回方壶胜境 |
| 时辰 | T 切换晨曦、晴昼、日暮、月夜 |
| 画面 | H 隐藏或恢复界面，F 全屏，P 保存不带界面的 PNG |
| 帮助、环境声 | 按 `?` 查看操作并调节移动速度。点右上角扬声器开启风声、水声与鸟鸣 |

### 触屏

用左侧摇杆移动，另一只手拖动画面环顾，双指缩放。飞行时长按右侧箭头升降。可横屏游览。若系统文件预览器只显示文字或空白，请用支持 WebGL 2 的浏览器打开网页。部分设备的全屏与图片下载功能取决于浏览器支持。

## 复原范围

作品取清代圆明三园的盛景，将不同年代的建筑放在同一片连续的三维空间里。四十景的构图、园林水系、建筑轴线与若干重要建筑的形制参考了园图、诗文、铜版画和考古研究。局部采用公开研究的尺寸，例如如园延清堂的平面与前后月台。其他建筑的开间、进深、院落间距、岸线、山体、装饰和彩画有推演和简化。

重点是从水上、空中和步行视角观察园景。部分厅堂开放明间，室内陈设为示意，街巷与房间没有逐一复原。春花、夏荷和秋稻按不同景点的特色同时呈现。海晏堂固定演示正午十二生肖齐喷水的场面，切换时辰只改变光影。模型不对应某个确切年份，也不适合作为遗址测绘或实地导航依据。

### 主要参考资料

| 主题 | 图像、文献与研究 |
| --- | --- |
| 园图与四十景 | 故宫博物院 [《御制圆明园四十景诗》](https://www.dpm.org.cn/ancient/hall/158709.html) · [样式雷与乾隆朝圆明园全图](https://www.dpm.org.cn/Uploads/File/pdf/83/80/c4/8380c4f6287ebed13df2ffedae734a30.pdf) · MIT [圆明园四十景图](https://visualizingcultures.mit.edu/garden_perfect_brightness/ymy1_essay01.html) |
| 宫廷与祖祠 | 北京市文物局 [大宫门考古发掘资料](https://wwj.beijing.gov.cn/bjww/resource/cms/article/362762/515607/2018071114324641086.pdf#page=89) · [正大光明](https://www.yuanmingyuanpark.cn/ymyyj/yj016/201012/t20101226_229480.html) · [匾额考辨](https://www.dpm.org.cn/Uploads/File/2023/02/15/u63ec3acd177b7.pdf#page=9) · [安佑宫](https://www.yuanmingyuanpark.cn/xs/ktsb/202312/t20231225_4633884.html) |
| 九洲与福海 | [九洲清晏](https://www.yuanmingyuanpark.cn/xs/ktsb/202006/t20200618_4410271.html) · [坦坦荡荡](https://www.dpm.org.cn/explode/others/252539.html) · [万方安和](https://www.dpm.org.cn/journal/246859.html) · [方壶胜境](https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/fhjq/201101/t20110105_231470.html) · [曲院风荷](https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/jzjqzb/201101/t20110104_231393.html) |
| 园中生活 | [稻田遗迹](https://www.yuanmingyuanpark.cn/xw/202211/t20221107_4562127.html) · [水木明瑟风扇房](https://www.yuanmingyuanpark.cn/xs/ktsb/201012/t20101223_4171279.html) · [文源阁](https://www.yuanmingyuanpark.cn/xs/ktsb/202201/t20220128_4510628.html) · [皇家宫市](https://www.yuanmingyuanpark.cn/ts/tgs/202007/t20200729_4416576.html) · [圆明园戏场探微](https://www.yuanmingyuanpark.cn/xs/yjbg/202108/t20210831_4483509.html) |
| 长春园与绮春园 | [海岳开襟](https://www.yuanmingyuanpark.cn/xs/ktsb/202406/t20240627_4658366.html) · [如园延清堂建筑复原研究](https://www.yuanmingyuanpark.cn/xs/yjbg/202403/t20240328_4646527.html) · [鉴碧亭](https://www.yuanmingyuanpark.cn/cgll/zyjd/qcy/201101/t20110105_231484.html) · [凤麟洲](https://www.yuanmingyuanpark.cn/cgll/zyjd/qcy/201101/t20110105_231483.html) |
| 西洋楼 | MIT [西洋楼铜版画](https://visualizingcultures.mit.edu/garden_perfect_brightness_02/ymy2_essay01.html) · 故宫博物院 [海晏堂](https://www.dpm.org.cn/lemmas/244051.html) · 圆明园遗址公园 [黄花阵](https://www.yuanmingyuanpark.cn/cgll/zyjd/ccy/201101/t20110105_231510.html) |

## 修改与验证

游览无需安装依赖。要修改源码，可在本目录使用 Node.js 22 和 npm。

```sh
npm ci
npm run build
npm run split
npm run check
npm start
```

- `npm run build` 把 `src/` 与 `assets/` 打包为单文件 `index.html`，会覆盖旧的构建结果。修改源文件后需重新构建。
- `npm run split` 从根目录的单文件原样提取素材，生成 `dist/` 网站版。保留现有离线版时，直接运行这条命令即可，跳过 `npm run build`。
- `npm run check:split` 核对网站版和当前离线版的素材、字体、样式、场景代码与许可声明。
- `npm run check` 使用 Playwright 驱动本机 Chrome，断网打开成品，检查所有观景点、补充视角、桥面与迷宫、移动和地图操作、时辰、截图、触屏模拟与 WebGL 失败提示。其他 Chromium 安装可用环境变量 `CHROME_PATH` 指定可执行文件。
- `npm start` 仅在本机预览 `dist/` 拆分版，默认地址为 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。端口被占用时看终端输出。离线浏览请双击根目录的单文件 `index.html`。

景名、介绍、镜头与导览顺序在 [places.js](src/places.js)。模型以米为近似单位，X 向东，Z 向南，Y 向上，水面高度为 0。[world.js](src/world.js) 组织建筑与分级显示，[lakes.js](src/lakes.js) 和 [terrain.js](src/terrain.js) 定义水岸与地形，[light.js](src/light.js) 管理光照、阴影和倒影，[navigation.js](src/navigation.js) 处理漫游。

### 素材与许可

- 三维引擎为 [Three.js](https://threejs.org/) r180，见 [MIT 许可](THREE-LICENSE.txt)。
- 题字使用 [马善政体](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 的 WOFF2 子集，见 [SIL OFL 1.1](MA-SHAN-ZHENG-OFL.txt)。离线 HTML 内也保留了引擎与字体的许可声明。
- 天空使用 Poly Haven 的 [Farm Field Pure Sky](https://polyhaven.com/a/farm_field_puresky) 和 [Belfast Sunset Pure Sky](https://polyhaven.com/a/belfast_sunset_puresky)。木纹、树皮、草地、砂岩、石材和灰泥贴图也来自 [Poly Haven](https://polyhaven.com/)，按 [CC0](https://polyhaven.com/license) 使用。材质文件主名对应素材编号，均已转换为 WebP。
