/* =========================================================
   天幕漫剧 · TIENI THEATER
   内容数据（演示用示例数据，非真实版权作品）
   ========================================================= */

const SITE = {
  name: "天幕漫剧",
  en: "TIENI THEATER",
  slogan: "每一帧，都是 AI 画出来的戏",
  desc: "用生成式 AI 完成角色设定、分镜、画面与配音的竖屏漫剧厂牌。",
  email: "hi@tieni.studio",
  repo: "https://github.com/tienigpt/tienigpt.github.io"
};

/* 站内自托管的概念片源（已转码为 H.264 + faststart，支持边下边播与拖动）
   片段取自可免费公开使用的开源电影，仅作概念片段演示，正式正片待制作：
   - Sintel / Big Buck Bunny：Blender Foundation，CC BY 3.0
   - Jellyfish：test-videos.co.uk 公开测试片
   - Oceans：Video.js 示例素材
   - Flower：MDN CC0 视频 */
const CLIPS = {
  changye: { src: "assets/video/changye.mp4", dur: 10, name: "长夜照孤灯 · AI 概念片", credit: "Seedance 2.0 Fast 图生视频 · 9:16 · 10 秒", real: true },
  changan: { src: "assets/video/changan.mp4", dur: 26, name: "城楼风雪", credit: "Sintel 片段 · Blender Foundation · CC BY 3.0" },
  shihai:  { src: "assets/video/shihai.mp4",  dur: 24, name: "林间异兽", credit: "Big Buck Bunny 片段 · Blender Foundation · CC BY 3.0" },
  cyber:   { src: "assets/video/cyber.mp4",   dur: 10, name: "霓虹深渊", credit: "Jellyfish · test-videos.co.uk" },
  letters: { src: "assets/video/letters.mp4", dur: 23, name: "海上来信", credit: "Oceans · Video.js 示例素材" },
  duhun:   { src: "assets/video/duhun.mp4",   dur: 5,  name: "一花一魂", credit: "Flower · MDN CC0" },
  mecha:   { src: "assets/video/mecha.mp4",   dur: 22, name: "机械森林", credit: "Big Buck Bunny 片段 · Blender Foundation · CC BY 3.0" },
  subway:  { src: "assets/video/subway.mp4",  dur: 23, name: "末班海面", credit: "Oceans · Video.js 示例素材" }
};

/* 每部剧：id / 标题 / 英文名 / 分类 / 年份 / 状态 / 评分 / 热度 / 简介 / 标签 / 角色 / 分集 */
const WORKS = [
  {
    id: "changye",
    title: "长夜照孤灯",
    en: "A LAMP IN THE LONG NIGHT",
    cat: "古风",
    tags: ["古风", "悬疑", "探案"],
    year: 2026,
    status: "更新至 12 集",
    score: 9.2,
    heat: 1286.4,
    new: true,
    featured: true,
    cover: "assets/img/changye.jpg",
    line: "永昌九年，城南连死三人。官府的卷宗上写着「疫病」。",
    desc: "永昌九年，城南连死三人，官府说是疫病。只有守灯人沈砚知道——那三盏没点起来的灯，才是真正的死因。他提着一盏不肯灭的纸灯，走进了一条连更夫都不敢走的长街。",
    chars: [
      { name: "沈砚", role: "守灯人", desc: "替死人点灯，替活人守夜。" },
      { name: "阿罗", role: "更夫之女", desc: "记得每一场雪落下的时辰。" },
      { name: "裴少卿", role: "大理寺主簿", desc: "最擅长把真相写成疫病。" }
    ],
    eps: [
      ["第一盏没点起来的灯", 96],
      ["雪地里的脚印是倒着走的", 118],
      ["卷宗第七页被人撕了", 104],
      ["更夫说他看见了第二个自己", 92],
      ["灯油是从人身上熬的", 126],
      ["大理寺来人", 110],
      ["沈砚的师父死于同一年", 98],
      ["长街尽头有一口井", 121],
      ["井底坐着三个人", 108],
      ["裴少卿的笔迹", 95],
      ["全城的灯同时灭了", 134],
      ["最后一盏灯，是他自己的", 142]
    ]
  },
  {
    id: "cyber",
    title: "赛博判官",
    en: "JUDGE OF THE GRID",
    cat: "科幻",
    tags: ["科幻", "犯罪", "赛博"],
    year: 2026,
    status: "更新至 10 集",
    score: 9.0,
    heat: 1103.7,
    new: true,
    featured: true,
    cover: "assets/img/cyber.jpg",
    line: "在云港，命可以用数据改写。判官只认一条铁律：账要对上。",
    desc: "云港三十七层以上没有雨，因为雨都卖给了下层。判官林决的工作是核对每一份「合法死亡」的账单——直到他在一份账单上，看见了自己的编号。",
    chars: [
      { name: "林决", role: "三级判官", desc: "不信人，只信账。" },
      { name: "K-09", role: "数据幽灵", desc: "被人删掉过七次，还活着。" },
      { name: "邵铭", role: "云港议员", desc: "所有账都干净得不像真的。" }
    ],
    eps: [
      ["账单上的编号是我", 88],
      ["雨是卖给下层的", 102],
      ["第三次删除失败", 94],
      ["判官也会被审判", 112],
      ["三十七层以上不下雨", 100],
      ["K-09 的第一张脸", 96],
      ["议员的保险箱是空的", 118],
      ["我的死亡证明已签发", 106],
      ["把整座城断电七秒", 128],
      ["账，对上了", 138]
    ]
  },
  {
    id: "shihai",
    title: "山海食肆",
    en: "THE MOUNTAIN AND SEA DINER",
    cat: "玄幻",
    tags: ["玄幻", "治愈", "美食"],
    year: 2026,
    status: "更新至 12 集",
    score: 8.9,
    heat: 968.2,
    new: true,
    featured: false,
    cover: "assets/img/shihai.jpg",
    line: "山脚那家面馆，只在子时开门。",
    desc: "山脚那家面馆只在子时开门。来的客人都有尾巴、耳朵，或者一段放不下的执念。老板娘阿绯只做一件事：把客人的故事煮进面里，让他们吃饱了再走。",
    chars: [
      { name: "阿绯", role: "食肆老板娘", desc: "煮面的人，也是收故事的人。" },
      { name: "小满", role: "打杂狐妖", desc: "偷吃客人的执念，会肚子疼。" },
      { name: "白先生", role: "常客", desc: "每一碗都点最贵的，从不吃完。" }
    ],
    eps: [
      ["子时开门", 90],
      ["第一碗：等了三百年的婚宴", 112],
      ["狐妖不能吃辣", 88],
      ["白先生又没吃完", 104],
      ["一碗面换一个名字", 96],
      ["山上下来的客人没有影子", 110],
      ["阿绯的围裙洗不干净", 92],
      ["最后一碗阳春面", 120],
      ["灶台底下埋着旧账本", 98],
      ["客人说，明天不来了", 106],
      ["打烊这天下了雪", 114],
      ["灯灭之前，还有人敲门", 130]
    ]
  },
  {
    id: "letters",
    title: "第七封情书",
    en: "THE SEVENTH LETTER",
    cat: "都市",
    tags: ["都市", "甜宠", "成长"],
    year: 2025,
    status: "全 10 集",
    score: 8.7,
    heat: 842.6,
    new: false,
    featured: true,
    cover: "assets/img/letters.jpg",
    line: "第七封上写着一句话：今年，我会出现。",
    desc: "苏念每年生日都会收到一封没有寄件人的信。前六封都在讲她这一年错过的风景，第七封只有一句话：今年，我会出现。而这一年，她的楼下搬来了一个很会写信的人。",
    chars: [
      { name: "苏念", role: "书店店员", desc: "把每年收到的信都夹在同一本书里。" },
      { name: "陈屿", role: "新邻居", desc: "字很好看，理由很烂。" },
      { name: "外婆", role: "信里的第三人", desc: "教会她怎么等一封回信。" }
    ],
    eps: [
      ["第一封：你今年淋了雨", 86],
      ["第二封：你把伞给了别人", 94],
      ["第三封写错了门牌", 90],
      ["他的字迹有点熟", 98],
      ["第四封：别去那家书店了", 88],
      ["天台上的旧信封", 104],
      ["第五封：我快写不动了", 96],
      ["第六封只有半页", 100],
      ["第七封：今年我会出现", 112],
      ["回信"  , 126]
    ]
  },
  {
    id: "duhun",
    title: "渡魂人",
    en: "THE FERRYMAN",
    cat: "灵异",
    tags: ["灵异", "悬疑", "中式恐怖"],
    year: 2025,
    status: "全 12 集",
    score: 9.1,
    heat: 1342.9,
    new: false,
    featured: true,
    cover: "assets/img/duhun.jpg",
    line: "忘川不收无名之鬼。",
    desc: "忘川不收无名之鬼。摆渡人老周撑了三十年船，规矩只有三条：不回头、不点名、不数人。直到某个雨夜，船上多出一个不该上船的乘客，还叫得出他的名字。",
    chars: [
      { name: "老周", role: "摆渡人", desc: "记得所有鬼的名字，唯独忘了自己的。" },
      { name: "无名", role: "乘客", desc: "没有影子，也没有过去。" },
      { name: "阿婆", role: "岸边卖灯的", desc: "一盏灯，换一段记忆。" }
    ],
    eps: [
      ["三条规矩", 92],
      ["船上多了一个人", 108],
      ["他叫得出我的名字", 96],
      ["忘川的水是甜的", 102],
      ["不回头的人", 88],
      ["岸边的灯卖完了", 100],
      ["账本上少了三十页", 114],
      ["第三个规矩破了", 94],
      ["我数了人", 106],
      ["船底的刻字", 98],
      ["老周自己的名字", 122],
      ["这一趟，我坐船", 140]
    ]
  },
  {
    id: "changan",
    title: "风起长安",
    en: "WIND OVER CHANG'AN",
    cat: "古风",
    tags: ["古风", "权谋", "群像"],
    year: 2026,
    status: "更新至 12 集",
    score: 8.8,
    heat: 902.1,
    new: true,
    featured: false,
    cover: "assets/img/changan.jpg",
    line: "一场雪，压塌了半座长安的棋局。",
    desc: "一场雪，压塌了半座长安的棋局。她站在城楼上，看见的不是万家灯火，是三百颗等着落子的心。而她手里那枚白子，是这座城最后的变数。",
    chars: [
      { name: "萧令仪", role: "尚宫", desc: "替人下棋，从不替自己下。" },
      { name: "崔十九", role: "北衙校尉", desc: "刀比话快。" },
      { name: "老皇帝", role: "弈者", desc: "棋下到一半就睡了。" }
    ],
    eps: [
      ["雪落长安", 94],
      ["白子先落", 106],
      ["北衙今夜不巡城", 92],
      ["三百颗心", 116],
      ["尚宫的印是假的", 100],
      ["崔十九递来一把刀", 96],
      ["城楼上的火盆灭了", 104],
      ["皇帝睡着了", 90],
      ["龙旗向东", 112],
      ["最后一颗子在她手里", 108],
      ["棋局散了", 118],
      ["风起"  , 132]
    ]
  },
  {
    id: "mecha",
    title: "机械心跳",
    en: "MECHANICAL HEARTBEAT",
    cat: "科幻",
    tags: ["科幻", "恋爱", "虐心"],
    year: 2025,
    status: "全 8 集",
    score: 8.9,
    heat: 786.3,
    new: false,
    featured: false,
    cover: "assets/img/mecha.jpg",
    line: "她被造出来，只为替一个人活下去。",
    desc: "她是被造出来的。造她的理由只有一个——替一个死去的人，继续活下去。可当她的核心第一次失控跳动时，所有人都听见了那句不属于程序的话：我想自己活一次。",
    chars: [
      { name: "E-07", role: "仿生体", desc: "编号比名字先到。" },
      { name: "周砚", role: "工程师", desc: "造了她，也怕了她。" },
      { name: "林真", role: "原型", desc: "已经死了三年，还活在说明书里。" }
    ],
    eps: [
      ["017 号培养舱", 96],
      ["她第一次睁眼", 104],
      ["心跳是程序写的", 92],
      ["周砚不敢看监控", 100],
      ["原型的三年前", 112],
      ["核心失控 6.4 秒", 98],
      ["我想自己活一次", 118],
      ["关机键在谁手里", 136]
    ]
  },
  {
    id: "subway",
    title: "末班地铁",
    en: "THE LAST TRAIN",
    cat: "都市",
    tags: ["都市", "怪谈", "悬疑"],
    year: 2026,
    status: "更新至 8 集",
    score: 8.6,
    heat: 731.5,
    new: true,
    featured: false,
    cover: "assets/img/subway.jpg",
    line: "过了十二点，别坐最后一班。",
    desc: "末班车 23:57 发车。乘务员手册第一页只有一行字：过了十二点，不要看第三节车厢。新来的实习乘务员小陈，第一天上岗就晚了三分钟。",
    chars: [
      { name: "小陈", role: "实习乘务员", desc: "第一天就迟到了三分钟。" },
      { name: "老乘务", role: "师父", desc: "手册是他写的，也是他撕的。" },
      { name: "白裙乘客", role: "???", desc: "每一站都在车上，从不下车。" }
    ],
    eps: [
      ["23:57 发车", 88],
      ["手册第一页", 94],
      ["第三节车厢的灯是暖的", 100],
      ["有人按了十一次铃", 92],
      ["终点站没有站台", 108],
      ["师父的手在抖", 96],
      ["她在数乘客", 104],
      ["列车回到了三年前", 124]
    ]
  }
];

const CATS = ["全部", "古风", "科幻", "玄幻", "都市", "灵异"];
