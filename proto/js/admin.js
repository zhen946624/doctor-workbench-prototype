(function () {
  const D = window.PROTO;
  const app = document.getElementById("app");
  const KEY = "zs-admin-v1";

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  const phMeta = {
    cd: { missing: [], decoctFee: 2, realName: false, price: 1, forms: ["中药饮片", "免煎颗粒"], minBag: 1, cutSlice: "15:00", cutDecoct: "15:00", pack: true, from: "四川成都", region: "四川", flash: false, areas: ["成都", "绵阳", "德阳"] },
    gd: { missing: ["桃仁"], decoctFee: 2.5, realName: true, price: 3, forms: ["中药饮片", "膏方"], minBag: 3, cutSlice: "19:30", cutDecoct: "19:00", pack: false, from: "广州从化", region: "广东", flash: true, areas: ["广州", "佛山", "东莞", "深圳"] },
    hz: { missing: ["蝉蜕"], decoctFee: 3, realName: false, price: 2, forms: ["中药饮片", "免煎颗粒", "水丸"], minBag: 1, cutSlice: "16:00", cutDecoct: "16:00", pack: true, from: "浙江杭州", region: "浙江", flash: false, areas: ["杭州", "宁波", "嘉兴"] }
  };

  const TOOLS = [
    ["inquiry", "问诊单"], ["tcm", "开具处方"], ["phone", "电话"], ["gift", "赠送消息"], ["feedback", "用药反馈"],
    ["west", "西药建议"], ["exam", "检查检验"], ["plan", "诊疗方案"], ["goods", "商品推荐"], ["phrase", "快捷话术"],
    ["file", "患者档案"], ["summary", "智能总结"], ["sum", "问诊小结"], ["ai", "数字分身"], ["report", "检验报告"],
    ["gene", "基因报告"], ["face", "舌面诊"], ["image", "图片"], ["location", "患者定位"], ["video", "视频通话"], ["cancel", "退诊"]
  ];

  function baseState() {
    const pharmacies = clone(D.pharmacies);
    pharmacies.forEach((p) => {
      Object.assign(p, clone(phMeta[p.id] || { missing: [], areas: [], decoctFee: 2, realName: false, price: 1, minBag: 1, cutSlice: "15:00", cutDecoct: "15:00", pack: true, from: p.place, region: "", flash: false }));
      p.missingText = (p.missing || []).join("、");
      p.areasText = (p.areas || []).join("、");
    });
    const tools = {};
    TOOLS.forEach(([k]) => { tools[k] = true; });
    return {
      auth: sessionStorage.getItem("zs-admin") === "1",
      login: { phone: "", code: "", agree: false, sent: false },
      toast: "", modal: null, q: "",
      herbQ: "", patientQ: "", orderKind: "全部", rxFilter: "待审方", phId: "cd",
      doc: {
        name: D.doctor.name, gender: D.doctor.gender, title: D.doctor.title, level: D.doctor.level,
        org: D.doctor.org, hospital: D.doctor.hospital, region: D.doctor.region, section: "中医科",
        phone: D.doctor.phone, wechat: true, showOrg: true, cert: "审核中",
        skill: "脾胃病、不寐、月经后期",
        intro: "从事中医临床，线上问诊以辨证开方和随访为主。",
        welcome: "您好，我是幸运。关注后可以直接发主诉和舌象。急症请线下就诊。",
        announce: "顺冬藏之机，守温暖通脉。出现持续疼痛请线下就诊。"
      },
      certs: { idCard: true, license: true, qual: true, sign: true, title: false },
      certNeed: { idCard: true, license: true, qual: true, sign: true, title: false },
      certNote: "",
      orgs: [
        { id: "tj", name: "桐君堂", city: "郑州", section: "中医科", status: "已通过", open: true },
        { id: "zs", name: "仲圣互联网医院", city: "银川", section: "中医科", status: "审核中", open: true },
        { id: "js", name: "金水仲圣堂中医门诊", city: "郑州", section: "中医科", status: "已通过", open: true }
      ],
      studio: { freeConsult: false, autoReply: true, gift: true, giftFee: false, advance: false, consultTip: true, qr: true, quiet: "22:00-07:00" },
      quiets: ["关闭", "12:00-14:00", "22:00-07:00"],
      regions: ["河南省郑州市中原区", "河南省郑州市金水区", "河南省洛阳市老城区"],
      biz: { text: true, phone: true, video: true, face: true, photo: true, tcm: true, west: true, exam: true, goods: true, report: true, clone: true },
      inquiry: { textFee: 20, videoFee: 20, textCap: "不限", minutes: 15, askAround: true, infoRequired: true, freeCount: "不限", paidFee: "未设置", paidDays: "7天", recommend: "图文问诊", revisitOff: "减10元", newOff: "首诊免费", tagOff: "未设置" },
      textFees: ["0", "20", "30", "50"],
      videoFees: ["20", "40"],
      caps: ["不限", "10人", "20人", "30人"],
      minutesList: ["10", "15", "20", "30"],
      freeCounts: ["不限", "3条", "5条", "10条"],
      paidFees: ["未设置", "¥5", "¥10", "¥20"],
      paidDaysList: ["3天", "7天", "15天", "30天"],
      recommends: ["图文问诊", "电话问诊", "视频问诊"],
      revisitOffs: ["无", "减10元", "减20元"],
      newOffs: ["无", "首诊免费", "减20元"],
      tagOffs: ["未设置", "复诊减10元", "膏方意向减20元"],
      giftSteps: ["3", "5", "10"],
      rx: {
        multi: false, lockPharmacy: false, decoctAllow: true, decoctMl: 150, pharmacy: "cd", fee: 0,
        revisit: "用药完当天", visible: "购药前后药材和克数皆可见", priceTier: "默认价（86折）", priceMode: "默认药价",
        granule: "自动转化", serviceFee: 3, applyWhen: "新开空白处方时应用",
        confirmHours: 48, signRequired: true, shipRule: "饮片：15:00 前订单，当日发出。代煎：15:00 前订单，当日熬制发出。节假日顺延。",
        photoRule: "照片里需要能看清患者姓名、性别、年龄、辨病、辨证、药味、剂量和用法。一次只拍一个处方类型。"
      },
      feeLadder: ["0", "50", "100", "200"],
      serviceFees: ["1", "2", "3", "4", "5"],
      decoctMls: ["80", "100", "150", "200"],
      priceTiers: ["亲友价（65折）", "帮扶价（74折）", "默认价（86折）", "调节价（92折）", "原价"],
      priceModes: ["亲友药价", "帮扶药价", "默认药价", "调节药价"],
      visibles: ["购药前后药材和克数皆可见", "购药前克数不可见，购药后皆可见", "购药前皆不可见，购药后皆可见", "购药前皆不可见，购药后克数不可见", "购药前后仅药材可见，克数不可见"],
      revisits: ["用药完当天", "用药完前1天", "用药完前2天", "用药完前7天"],
      granules: ["自动转化", "不转化"],
      applies: ["新开空白处方时应用", "每次开方都应用"],
      scales: ["0.5倍", "1倍", "1.5倍", "2倍"],
      decoctWays: ["无", "先煎", "后下", "包煎", "烊化", "冲服", "打碎"],
      tools: tools,
      phrases: D.phrases.slice(),
      plans: clone(D.plans),
      commons: clone(D.commons).map((c) => Object.assign({ on: true }, c)),
      pharmacies: pharmacies,
      catalog: D.catalog.map((c) => ({ name: c.name, price: c.price, decoct: c.decoct || "", limit: c.limit || 0, on: true })),
      dosage: D.forms.map((name) => ({ name: name, on: true })),
      west: D.westDrugs.map((d) => ({ name: d.name, spec: d.spec, usage: d.usage, on: true })),
      exams: D.exams.map((name) => ({ name: name, price: name === "舌面诊" ? 0 : 48, share: 20, on: true })),
      allergies: ["无", "青霉素", "花粉", "海鲜"],
      goods: D.goods.map((g) => ({ id: g.id, name: g.name, price: g.price, spec: g.spec, on: true })),
      formsTpl: clone(D.formsTpl),
      feels: ["基本痊愈", "部分好转", "几乎无变化", "我未按医嘱服药"],
      followPhoto: true,
      followAuto: true,
      followAsk: "请补充服药后的身体变化，并上传舌苔和舌底照片。",
      protocols: D.protocols.map((m) => Object.assign({ on: true }, clone(m))),
      classicItems: clone(D.classic),
      libs: [
        { id: "case", name: "涂师医案", on: true, brief: "按病证查阅涂师临证思路。只保留目录。" },
        { id: "formula", name: "方剂查询", on: true, brief: "归脾汤：益气补血，健脾养心。剂量由医师酌定。" },
        { id: "child", name: "儿童轻抚", on: true, brief: "小儿推拿常用手法示意，操作以教材为准。" },
        { id: "point", name: "元气寻穴", on: true, brief: "足三里，足阳明胃经。定位以教材为准。" },
        { id: "herb", name: "中药知识", on: true, brief: "黄芪，甘，微温。常用参考 10–30g。" },
        { id: "meridian", name: "十二经络", on: true, brief: "手三阴、手三阳、足三阴、足三阳。" },
        { id: "dong", name: "董氏奇穴", on: true, brief: "按部位分区，具体穴位以教材为准。" },
        { id: "shanghan", name: "学伤寒", on: true, brief: "六经辨证阅读入口。" },
        { id: "jingui", name: "金匮要略", on: true, brief: "杂病辨治阅读入口。" },
        { id: "wuyun", name: "元气运行轨迹", on: true, brief: "五运六气只作阅读对照，不作为临床依据。" }
      ],
      tongue: [
        { id: "tg1", era: "古舌诊", group: "白苔类", items: "微白薄苔、白苔略厚、薄白苔、厚白滑苔、白腻苔、白滑苔" },
        { id: "tg2", era: "古舌诊", group: "黄苔类", items: "薄黄苔、黄厚苔、黄腻苔" },
        { id: "tg3", era: "古舌诊", group: "苔质", items: "燥苔、润苔、剥苔" },
        { id: "tg4", era: "现代舌诊", group: "舌色", items: "淡白舌、淡红舌、红舌、绛舌、紫舌" },
        { id: "tg5", era: "现代舌诊", group: "舌形", items: "齿痕舌、裂纹舌、胖大舌、瘦薄舌、地图舌" },
        { id: "tg6", era: "现代舌诊", group: "舌态", items: "强硬、痿软、颤动、歪斜" }
      ],
      convert: [
        { id: "cv1", name: "1分", gram: 0.3 }, { id: "cv2", name: "1钱", gram: 3 },
        { id: "cv3", name: "1两", gram: 30 }, { id: "cv4", name: "1斤", gram: 500 }
      ],
      wuyun: { year: "丙午", sitian: "少阴君火", zaiquan: "阳明燥金", suiyun: "水运不及", zhuqi: "太阳寒水" },
      qi: [
        { id: "q1", name: "厥阴风木", range: "大寒—春分" }, { id: "q2", name: "少阴君火", range: "春分—小满" },
        { id: "q3", name: "少阳相火", range: "小满—大暑" }, { id: "q4", name: "太阴湿土", range: "大暑—秋分" },
        { id: "q5", name: "阳明燥金", range: "秋分—小雪" }, { id: "q6", name: "太阳寒水", range: "小雪—大寒" }
      ],
      notices: clone(D.notices),
      articles: clone(D.articles),
      cases: [{ id: "mc1", name: "脾胃虚弱胃胀案", patient: "李超", status: "展示中" }],
      campaigns: [
        { id: "mk1", name: "第八届膏方节", kind: "专题活动", start: "2026-11-01", end: "2026-12-31", body: "把合适的膏方分享给正在调理的患者。", on: true },
        { id: "mk2", name: "冬至养生周", kind: "患教活动", start: "2026-12-21", end: "2026-12-27", body: "把节气调理说明发给正在服药的患者。", on: false }
      ],
      campaign: { on: true, title: "第八届膏方节", body: "把合适的膏方分享给正在调理的患者。" },
      posterTpls: ["暖杏", "新绿", "澄蓝", "麦黄"],
      cardStyles: ["名片海报", "日签海报"],
      cardLooks: ["经典样式", "图文指引"],
      orders: clone(D.orders).concat([{ id: "o5", no: "PF20261208001", patient: "李超", kind: "拍方", amount: 0, status: "待划价", time: "2026-12-08 08:29", pay: "待支付" }]),
      prescriptions: clone(D.prescriptions),
      reports: clone(D.reports),
      genes: [{ id: "ge1", patient: "李超", name: "药物基因组", status: "未出结果", summary: "样本已接收，结果未回。" }],
      appointments: clone(D.appointments),
      clinics: [{ id: "cl1", name: "桐君堂 · 中原门诊", fee: "以医院公示费用为准", slots: "上午、下午、晚上", on: true }],
      patients: clone(D.patients),
      tags: ["复诊", "妇科", "失眠", "初诊", "骨伤"],
      groups: [{ name: "重点随访", members: ["p1"] }, { name: "膏方意向", members: [] }],
      channels: ["扫码关注", "工作室码", "好友分享", "手机号录入"],
      blacklist: [],
      wallet: 1860,
      bills: clone(D.bills),
      withdraws: [{ id: "w1", amount: 100, status: "待审核", card: "招商银行尾号 1024", time: "2026-12-08" }],
      bank: { name: "幸运", bank: "招商银行", no: "6225880012341024", status: "已通过" },
      paycodeOn: true,
      splitConsult: 100, splitFee: 100, splitExam: 20,
      withdrawMin: 100,
      labor: "收入结算按劳务报酬处理。历史收入不受影响。",
      coupons: clone(D.coupons),
      broker: { name: "周助理", phone: "13900008888", status: "已绑定" },
      brokerQueue: [{ id: "bk1", name: "陈经纪", phone: "13800002222", status: "待审核" }],
      cloneOn: true,
      agentAssist: true,
      agentAuto: false,
      scoreFile: 3, scoreTrain: 4, scoreSocial: 18,
      abilities: [
        { id: "ab1", name: "脾胃病问诊", brief: "围绕胃胀、纳差整理主诉和辨证要点。", on: true },
        { id: "ab2", name: "妇科调经", brief: "围绕月经后期整理问诊顺序。", on: true },
        { id: "ab3", name: "不寐调理", brief: "围绕入睡困难整理舌脉和作息。", on: false }
      ],
      knowFiles: [{ id: "kf1", name: "脾胃病历摘录.pdf", status: "待审核" }],
      trainItems: [
        { id: "t1", group: "社交性格", name: "语气", from: "直接给结论", to: "先追问舌象，再给结论", status: "待更新" },
        { id: "t2", group: "脾胃病问诊", name: "胃胀追问", from: "只问饭后胀", to: "补充大便和口苦", status: "待更新" }
      ],
      cancelReasons: ["【科室错误】患者选错科室", "【线下就诊】该病情不适合线上诊疗", "【长时间未回复】患者长时间未回复", "其他"],
      complainReasons: ["该用户发言不当", "恶意骚扰 / 反复纠缠", "提供虚假信息", "其他"],
      complaints: [{ id: "cp1", patient: "荆凤云", reason: "恶意骚扰 / 反复纠缠", status: "待处理", time: "2026-12-06" }],
      feedbacks: [{ id: "fb1", text: "开方页保存按钮有时被键盘挡住。", status: "待处理", time: "2026-12-07" }],
      push: { consult: true, rx: true, follow: true, notice: true },
      pwdMin: 6,
      assistantHours: "9:00-21:00",
      agreements: {
        user: [{ id: "au1", title: "使用说明", body: "使用本原型即表示了解：页面里的患者、处方和支付都是示意，不会产生真实诊疗。" }],
        privacy: [{ id: "ap1", title: "信息范围", body: "原型不上传证件照片，不保存真实身份证号，也不会把会话发到外部服务。" }],
        cert: [{ id: "ac1", title: "签字说明", body: "处方签字只在本机演示，不会申请真实数字证书。" }]
      },
      profileLock: { name: true, gender: false, title: false, region: true, org: true, phone: true, skill: false, intro: false },
      idTypes: ["身份证", "港澳居民来往内地通行证", "护照"],
      certStatuses: ["未提交", "审核中", "已通过", "已退回"],
      usages: ["内服", "外用"],
      decoctTypes: ["代煎", "自煎"],
      phSorts: ["优先药全", "价格倒高", "代煎"],
      photoGenders: ["男", "女"],
      photoAges: ["18", "30", "42", "53", "65"],
      relations: ["本人", "父母", "配偶", "子女", "其他"],
      historyOpts: ["高血压", "糖尿病", "手术", "外伤"],
      allergyOpts: ["青霉素", "花粉", "海鲜"],
      familyOpts: ["高血压", "糖尿病", "肿瘤"],
      organOpts: ["正常", "异常"],
      conceiveOpts: ["无", "备孕", "妊娠", "哺乳"],
      patientNeed: { name: true, phone: true, idNo: false, relation: true, weight: false, height: false, city: false, complaint: true },
      consultTabs: ["问诊中", "待接诊", "已结束"],
      consultReads: ["全部", "未读", "已标记"],
      waitTypes: ["问诊未开方", "最新随访单", "明医好方待开方"],
      searchScopes: ["患者档案", "会话记录", "各类病历", "问诊录音"],
      fontSizes: ["小", "正常", "大"],
      themes: ["跟随系统", "浅色", "深色"],
      orderStatuses: ["待支付", "待划价", "待审方", "待发货", "已发货", "已签收", "已驳回", "问诊中", "已结束"],
      orderKinds: ["图文问诊", "电话问诊", "视频问诊", "中药处方", "拍方"],
      reviewOn: true,
      rejectTpls: ["剂量超过药典上限", "药材缺货", "辨证与用药不符", "处方信息不完整"],
      reportTypes: ["检验报告", "舌面诊", "基因检测"],
      apptStatuses: ["已约", "已就诊", "未就诊", "已取消"],
      blacklistOn: true,
      feedbackOn: true,
      brokerOn: true,
      brokerUnbind: true,
      withdrawOn: true,
      bankNeed: true,
      knowReview: true,
      usageDefault: { perDay: 1, times: 2, days: 7 },
      rxHub: { face: true, online: true, west: true, photo: true, common: true, settings: true, ai: true, patient: true, wait: true },
      signCopy: "我确认以上药材无需修改",
      endCopy: "如已和患者沟通妥当，可以结束这次问诊。结束后，患者不能继续追问。",
      formulaGroups: ["补益", "妇科", "外感"],
      studioMsgs: [
        { id: "sm1", title: "拍照开方提交成功", body: "平台会尽快生成电子处方。请留意确认提醒，确认后患者才能购药。" },
        { id: "sm2", title: "收入管理调整通知", body: "收入结算将按劳务报酬处理。历史收入不受影响。" }
      ],
      assistCards: [
        { id: "ac1", title: "仲圣医生端已经可以用了", body: "问诊、开方和随访都可以在手机上处理。" },
        { id: "ac2", title: "这一年的执业小结可以看了", body: "接诊、处方和随访都记在工作室里。" }
      ],
      certSlides: [
        { title: "开通中医工作室", lead: "完成认证后即可在线接诊", caption: "完成认证，开通线上工作室" },
        { title: "提交执业证照", lead: "身份证件、执业证和资格证", caption: "证照齐了再提交审核" },
        { title: "审核后即可接诊", lead: "资料一般在 24 小时内看完", caption: "通过后工作室就可以接诊" }
      ],
      reviewHours: 24,
      banks: ["招商银行", "工商银行", "建设银行", "农业银行", "中国银行"],
      doseQuick: ["10", "12", "15", "18", "20", "30"],
      diffFeatures: ["饭后胃胀", "咽痛剧烈伴高热", "鼻塞流清涕", "入睡困难"],
      visitDates: ["2026-11-20", "2026-12-01", "2026-12-07"],
      medFeedback: "发给患者一份用药反馈，请患者补充服药后的变化。",
      planAdvice: "忌生冷油腻。症状加重请线下就诊。",
      aiQuicks: ["辅助开方", "经典", "经营", "我的"],
      assistAsks: ["证照审核要多久？", "开方时诊金怎么改？", "绩效什么时候到账？"],
      tongueFields: ["舌质", "舌苔", "面色", "提示"],
      shareTargets: ["微信", "朋友圈", "保存"],
      cancelNotes: ["您将无法继续使用此账号登录", "钱包余额会清空，且不能恢复", "已发布的内容和患者资料会清空", "确认后立即退出，这个原型账号不能再进入"],
      appVersion: "1.0.0",
      doctors: [
        { id: "self", name: "幸运", phone: "13800001111", title: "执业医师", org: "桐君堂", region: "郑州市中原区", cert: "未提交", registered: "2026-08-12", active: "2026-12-10" },
        { id: "d02", name: "周衡", title: "主任医师", org: "桐君堂", region: "郑州市中原区", cert: "已通过", registered: "2025-11-03", active: "2026-12-09" },
        { id: "d03", name: "林晚晴", title: "副主任医师", org: "仲圣互联网医院", region: "银川市兴庆区", cert: "已通过", registered: "2026-01-18", active: "2026-12-08" },
        { id: "d04", name: "赵明远", title: "主治医师", org: "广誉堂", region: "太原市迎泽区", cert: "已通过", registered: "2026-03-02", active: "2026-12-06" },
        { id: "d05", name: "陈疏影", title: "执业医师", org: "同仁堂", region: "北京市东城区", cert: "已通过", registered: "2026-04-21", active: "2026-11-28" },
        { id: "d06", name: "吴承志", title: "主任医师", org: "胡庆余堂", region: "杭州市上城区", cert: "已通过", registered: "2025-09-14", active: "2026-12-10" },
        { id: "d07", name: "孙启年", title: "副主任医师", org: "方回春堂", region: "杭州市上城区", cert: "已通过", registered: "2026-02-09", active: "2026-12-04" },
        { id: "d08", name: "何清和", title: "主治医师", org: "九芝堂", region: "长沙市芙蓉区", cert: "已通过", registered: "2026-06-16", active: "2026-12-01" },
        { id: "d09", name: "马兰", title: "执业医师", org: "桐君堂", region: "郑州市中原区", cert: "审核中", registered: "2026-12-02", active: "2026-12-09" },
        { id: "d10", name: "郑书白", title: "主治医师", org: "仲圣互联网医院", region: "银川市兴庆区", cert: "审核中", registered: "2026-12-05", active: "2026-12-07" },
        { id: "d11", name: "韩沐", title: "执业医师", org: "广誉堂", region: "太原市迎泽区", cert: "审核中", registered: "2026-11-22", active: "2026-12-03" },
        { id: "d12", name: "冯小满", title: "执业医师", org: "胡庆余堂", region: "杭州市上城区", cert: "未提交", registered: "2026-12-08", active: "2026-12-08" },
        { id: "d13", name: "蒋南山", title: "主治医师", org: "方回春堂", region: "杭州市上城区", cert: "未提交", registered: "2026-12-06", active: "2026-12-06" },
        { id: "d14", name: "曹远", title: "执业医师", org: "九芝堂", region: "长沙市芙蓉区", cert: "未提交", registered: "2026-11-30", active: "2026-11-30" },
        { id: "d15", name: "许知夏", title: "副主任医师", org: "同仁堂", region: "北京市东城区", cert: "未提交", registered: "2026-10-19", active: "2026-10-21" },
        { id: "d16", name: "丁望舒", title: "执业医师", org: "桐君堂", region: "郑州市中原区", cert: "已通过", registered: "2026-09-11", active: "2026-12-02" },
        { id: "d17", name: "罗晚舟", title: "主治医师", org: "仲圣互联网医院", region: "银川市兴庆区", cert: "已通过", registered: "2026-07-27", active: "2026-11-18" }
      ],
      initPassword: "123456",
      me: loadMe()
    };
  }

  function loadMe() {
    try {
      const raw = JSON.parse(sessionStorage.getItem("zs-admin-me") || "null");
      if (raw && typeof raw === "object") return { name: String(raw.name || ""), phone: String(raw.phone || "") };
    } catch (e) {}
    return { name: "管理员", phone: "" };
  }
  function saveMe() {
    try { sessionStorage.setItem("zs-admin-me", JSON.stringify({ name: (S.me && S.me.name) || "", phone: (S.me && S.me.phone) || "" })); } catch (e) {}
  }
  function meName() { return ((S.me && S.me.name) || "").trim() || "管理员"; }

  let S = baseState();
  S.userMenu = false;
  S.tabs = [];
  S.navFold = {};
  S.doseEdit = -1;
  S.userFilter = "全部";
  S.docQ = "";
  S.docFilter = "全部";
  S.docPick = "";
  S.certFilter = "审核中";
  S.orderQ = "";
  S.orderWho = "";
  S.orderStatus = "全部";
  S.phQ = "";
  S.herbQ = S.herbQ || "";
  S.noticeQ = "";
  S.listQ = "";
  S.workQ = "";
  S.orgFilter = "全部";
  S.clinicFilter = "全部";
  S.wdFilter = "全部";
  S.brokerFilter = "全部";
  S.talkFilter = "全部";
  S.rosterPage = 1;
  S.listPage = {};
  const SKIP = { auth: 1, login: 1, toast: 1, modal: 1, q: 1, me: 1, userMenu: 1, tabs: 1, navFold: 1, doseEdit: 1, userFilter: 1, docQ: 1, docFilter: 1, docPick: 1, certFilter: 1, orderQ: 1, orderWho: 1, orderStatus: 1, orderKind: 1, phQ: 1, herbQ: 1, noticeQ: 1, listQ: 1, workQ: 1, orgFilter: 1, clinicFilter: 1, wdFilter: 1, brokerFilter: 1, talkFilter: 1, rxFilter: 1, rosterPage: 1, listPage: 1 };
  function load() {
    try {
      const dump = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!dump || dump.ver !== 1) return;
      Object.keys(dump).forEach((k) => { if (k !== "ver" && k in S && !SKIP[k]) S[k] = dump[k]; });
      if (Array.isArray(S.doctors)) S.doctors.forEach((d) => { if ((d.id === "d16" || d.id === "d17") && d.cert === "已退回") d.cert = "已通过"; });
      if (Array.isArray(S.libs)) S.libs.forEach((x) => {
        if (x.id !== "wuyun") return;
        if (x.name === "五运六气") x.name = "元气运行轨迹";
        if (x.brief === "只作阅读对照，不作为临床依据。") x.brief = "五运六气只作阅读对照，不作为临床依据。";
      });
      ["user", "privacy", "cert"].forEach((k) => {
        const raw = S.agreements && S.agreements[k];
        const title = k === "user" ? "用户协议" : k === "privacy" ? "隐私政策" : "数字证书服务协议";
        if (Array.isArray(raw)) return;
        const body = typeof raw === "string" ? raw : "";
        if (!S.agreements) S.agreements = {};
        S.agreements[k] = body ? [{ id: k + "1", title: title, body: body }] : [];
      });
      if (!Array.isArray(dump.campaigns)) {
        const c = dump.campaign && typeof dump.campaign === "object" ? dump.campaign : {};
        S.campaigns = [{ id: "mk1", name: c.title || "第八届膏方节", kind: "专题活动", start: "2026-11-01", end: "2026-12-31", body: c.body || "把合适的膏方分享给正在调理的患者。", on: c.on !== false }];
      }
    } catch (e) {}
  }
  const LISTS = ["orders", "prescriptions", "reports", "withdraws", "bills", "complaints", "feedbacks", "appointments", "notices", "coupons", "genes", "articles", "brokerQueue"];
  function save() {
    const prev = window.ZSLoop ? ZSLoop.read() : null;
    if (prev && prev.ver === 1 && (prev.rev || 0) !== (S._rev || 0)) {
      LISTS.forEach((k) => { if (Array.isArray(prev[k])) S[k] = ZSLoop.mergeById(S[k], prev[k]); });
    }
    syncCampaign();
    const dump = { ver: 1 };
    Object.keys(S).forEach((k) => { if (!SKIP[k] && k.charAt(0) !== "_") dump[k] = S[k]; });
    if (prev && prev.ver === 1) {
      ["inquiry", "coupons", "articles", "plans", "phrases", "blacklist"].forEach((k) => { if (prev[k] != null) dump[k] = prev[k]; });
      if (prev.agentAssist != null) dump.agentAssist = prev.agentAssist;
      if (prev.agentAuto != null) dump.agentAuto = prev.agentAuto;
      if (prev.doc && dump.doc) ["welcome", "announce", "skill", "intro"].forEach((k) => { if (prev.doc[k] != null) dump.doc[k] = prev.doc[k]; });
      if (prev.studio && dump.studio) ["freeConsult", "autoReply", "gift", "giftFee", "advance", "consultTip", "quiet"].forEach((k) => { if (prev.studio[k] != null) dump.studio[k] = prev.studio[k]; });
      if (prev.rx && dump.rx) ["pharmacy", "fee", "multi", "lockPharmacy", "decoctAllow", "revisit", "visible", "priceTier", "priceMode", "granule", "applyWhen", "serviceFee", "decoctMl"].forEach((k) => { if (prev.rx[k] != null) dump.rx[k] = prev.rx[k]; });
      if (prev.bank && dump.bank) ["name", "bank", "no"].forEach((k) => { if (prev.bank[k] != null) dump.bank[k] = prev.bank[k]; });
    }
    dump.rev = (Number(prev && prev.rev) || 0) + 1;
    S._rev = dump.rev;
    try { localStorage.setItem(KEY, JSON.stringify(dump)); } catch (e) {}
  }
  load();
  S._rev = (window.ZSLoop && (ZSLoop.read() || {}).rev) || 0;
  if (!localStorage.getItem(KEY)) save();
  ["已发货", "已驳回"].forEach((s) => { if (S.orderStatuses.indexOf(s) < 0) S.orderStatuses.push(s); });

  const NAV = [
    ["总览", [["home", "功能总览"]]],
    ["准入", [["doctor", "医生用户"]]],
    ["工作室", [["studio", "业务开通"]]],
    ["咨询", [["tools", "会话工具"], ["form", "问诊单"], ["follow", "随访单"], ["reason", "退诊与投诉"]]],
    ["开方", [["rxrule", "开方档位"], ["pharmacy", "药房"], ["herb", "药材目录"], ["dosage", "剂型"], ["west", "西药目录"]]],
    ["供给", [["exam", "检查检验"], ["goods", "商品"], ["protocol", "明医好方"], ["clinic", "门诊预约"]]],
    ["内容", [["classic", "经典"], ["notice", "平台公告"], ["campaign", "营销活动"]]],
    ["隐私协议", [["agree-user", "用户协议"], ["agree-privacy", "隐私政策"], ["agree-cert", "数字证书服务协议"]]],
    ["履约", [["order", "订单处理"], ["pharmacist", "药师审方"], ["finance", "收入结算"], ["broker", "经纪人"], ["clone", "数字分身"]]]
  ];
  const META = {
    home: ["功能总览", "全局数据和待办事项"],
    doctor: ["医生用户", "管理全部医师账号，并审核医生提交的证照"],
    cert: ["证照审核", "审核全部医生提交的证照，并配置哪些证照必填"],
    org: ["执业机构", "医生端可选机构，以及机构是否开放接诊"],
    studio: ["业务开通", "平台向医生端开放哪些业务"],
    inquiry: ["问诊档位", "医生在问诊设置里能选到的费用和时长"],
    rxrule: ["开方档位", "医生在开方时能选到的诊金、倍数和可见范围"],
    tools: ["会话工具", "咨询底部每一个工具是否下发"],
    pharmacy: ["药房", "选药房弹框里的药房、费用、截单和区域"],
    herb: ["药材目录", "单价、默认煎法和超量签字上限"],
    dosage: ["剂型", "开方时可以选择的剂型"],
    west: ["西药目录", "西药建议弹框里的药品"],
    exam: ["检查检验", "检查弹框里的项目、价格和分成"],
    goods: ["商品", "推荐商品弹框里的商品"],
    form: ["问诊单", "医生发给患者填写的专病问诊单"],
    follow: ["随访单", "感受选项，以及是否要求舌象照片"],
    protocol: ["明医好方", "医生端可调用的协定方"],
    classic: ["经典", "十个经典入口、钱克换算，以及元气运行轨迹里的五运六气"],
    notice: ["平台公告", "下发到医生端通知里的平台公告"],
    campaign: ["营销活动", "配置医生端工作室展示的营销活动"],
    "agree-user": ["用户协议", "医生端关于页展示的用户协议条款"],
    "agree-privacy": ["隐私政策", "医生端关于页展示的隐私政策条款"],
    "agree-cert": ["数字证书服务协议", "医生端关于页展示的数字证书服务协议条款"],
    order: ["订单处理", "确认支付、拍方划价、发货和签收"],
    pharmacist: ["药师审方", "驳回不符合的处方。通过由医生在诊疗工具里完成"],
    report: ["报告解读", "登记检验和基因结果。解读由医生自己填写"],
    clinic: ["门诊预约", "医生端可选的出诊点。到诊、取消由医生在手机上处理"],
    system: ["账号", "助理时段、协议和注销须知。密码和外观由医生自己改"],
    finance: ["收入结算", "审核提现和收款卡"],
    broker: ["经纪人", "审核医生提交的绑定申请"],
    clone: ["数字分身", "平台是否开放，以及推荐给医生的诊疗能力"],
    reason: ["退诊与投诉", "退诊和投诉的可选原因，以及待处理的投诉和反馈"],
  };

  function esc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function routeParts() {
    return (location.hash || "#/login").replace(/^#/, "").split("?")[0].split("/").filter(Boolean);
  }
  function route() { return routeParts()[0] || "login"; }
  function routeTail() { return routeParts()[1] || ""; }
  function go(hash) { location.hash = hash; }
  function getPath(path) { return String(path).split(".").reduce((o, k) => (o == null ? o : o[k]), S); }
  function setPath(path, value) {
    const parts = String(path).split(".");
    let cur = S;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    const key = parts[parts.length - 1];
    cur[key] = value;
    if (key === "missingText") cur.missing = String(value).split(/[、,，\s]+/).filter(Boolean);
    if (key === "areasText") cur.areas = String(value).split(/[、,，\s]+/).filter(Boolean);
  }
  function toast(msg) {
    save();
    S.toast = msg;
    render();
    setTimeout(() => { if (S.toast === msg) { S.toast = ""; const el = document.querySelector(".app-toast"); if (el) el.remove(); } }, 1800);
  }
  let codeTimer = null;
  let codeLeft = 0;
  function armCodeWait() {
    codeLeft = 60;
    if (codeTimer) return;
    codeTimer = setInterval(() => {
      if (codeLeft > 0) codeLeft -= 1;
      const btn = document.querySelector("[data-act=send-code]");
      if (btn) { btn.textContent = codeLeft > 0 ? codeLeft + "秒" : "获取验证码"; btn.disabled = codeLeft > 0; }
      if (!codeLeft) { clearInterval(codeTimer); codeTimer = null; }
    }, 1000);
  }
  function codeBtn() {
    return `<button type="button" class="btn-code" data-act="send-code" ${codeLeft > 0 ? "disabled" : ""}>${codeLeft > 0 ? codeLeft + "秒" : "获取验证码"}</button>`;
  }
  function done(msg) { S.modal = null; if (msg) toast(msg); else { save(); render(); } }
  function facts(rows) { return rows.filter((r) => r[1] != null && String(r[1]) !== "").map((r) => `<div class="kv"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join(""); }
  function queryBar(bind, placeholder, label) { return `<div class="query query-inline"><label class="q-field"><span>${esc(label || "关键词")}</span><input class="control" data-bind="${bind}" placeholder="${esc(placeholder)}" value="${esc(getPath(bind) || "")}"/></label><div class="q-actions"><button type="button" class="btn btn-primary" data-act="query">搜索</button><button type="button" class="btn btn-ghost" data-act="query-reset" data-k="${bind}">清空</button></div></div>`; }
  const PAGE_SIZE = 10;
  function resetPages() {
    if (!S.listPage) S.listPage = {};
    Array.from(arguments).forEach((k) => { S.listPage[k] = 1; });
  }
  function listView(key, items) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE) || 1);
    if (!S.listPage) S.listPage = {};
    let page = Number(S.listPage[key]) || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    S.listPage[key] = page;
    const start = (page - 1) * PAGE_SIZE;
    return { total: total, pages: pages, page: page, start: start, shown: items.slice(start, start + PAGE_SIZE) };
  }
  function listPager(key, total, page, pages) {
    const step = (label, v, off) => `<button type="button" class="btn btn-text" data-act="list-page" data-k="${esc(key)}" data-v="${v}"${off ? " disabled" : ""}>${label}</button>`;
    const nums = [];
    for (let i = 1; i <= pages; i++) nums.push(`<button type="button" class="page-num${i === page ? " on" : ""}" data-act="list-page" data-k="${esc(key)}" data-v="${i}">${i}</button>`);
    return `<div class="pager"><span>共 ${total} 条</span>${step("上一页", page - 1, page <= 1)}${nums.join("")}${step("下一页", page + 1, page >= pages)}</div>`;
  }
  function pagedTable(key, heads, items, cells, emptyText) {
    const view = listView(key, items);
    const span = 1 + (String(heads).match(/<th\b/g) || []).length;
    const body = view.shown.length ? view.shown.map((item, i) => {
      const made = cells(item, view.start + i);
      const html = typeof made === "string" ? made : made.html;
      const cls = made && made.cls ? ` class="${made.cls}"` : "";
      return `<tr${cls}><td class="seq">${view.start + i + 1}</td>${html}</tr>`;
    }).join("") : `<tr><td class="empty" colspan="${span}">${emptyText}</td></tr>`;
    return `<div class="table-wrap" id="list-${key}"><table class="table"><thead><tr><th class="seq">序号</th>${heads}</tr></thead><tbody>${body}</tbody></table></div>${listPager(key, view.total, view.page, view.pages)}`;
  }
  function pager(n) { return `<div class="pager">共 ${n} 条</div>`; }
  function rosterPager(n, page, pages) {
    const step = (label, v, off) => `<button type="button" class="btn btn-text" data-act="roster-page" data-v="${v}"${off ? " disabled" : ""}>${label}</button>`;
    const nums = [];
    for (let i = 1; i <= pages; i++) nums.push(`<button type="button" class="page-num${i === page ? " on" : ""}" data-act="roster-page" data-v="${i}">${i}</button>`);
    return `<div class="pager"><span>共 ${n} 条</span>${step("上一页", page - 1, page <= 1)}${nums.join("")}${step("下一页", page + 1, page >= pages)}</div>`;
  }
  function statusTabs(pairs, current, act) { return `<div class="status-tabs">${pairs.map(([label, key]) => `<button type="button" class="chip${current === key ? " on" : ""}" data-act="${act}" data-v="${esc(key)}">${esc(label)}</button>`).join("")}</div>`; }
  function cancelBtn() { return `<button type="button" class="btn btn-ghost" data-act="close">取消</button>`; }
  function saveBar() { return `<div class="query"><span class="sub">改完点保存。医生端使用已保存的配置。</span><button type="button" class="btn btn-primary" data-act="save-now">保存</button></div>`; }
  function keepRow(text) { const q = (S.listQ || "").trim(); return !q || String(text || "").indexOf(q) >= 0; }
  function tag(status) {
    const cls = /已|通过|营业|发放|正常|展示|绑定/.test(status) ? "ok" : /待|审核/.test(status) ? "warn" : /驳|未|暂停|关闭/.test(status) ? "danger" : "";
    return `<span class="tag ${cls}">${esc(status)}</span>`;
  }
  function block(title, body) { return `<section class="card pad"><h2>${title}</h2>${body}</section>`; }
  function lab(title, inner) { return `<div class="lab"><b>${title}</b>${inner}</div>`; }
  function swRow(label, hint, path) {
    const on = !!getPath(path);
    return `<div class="kv"><span>${label}${hint ? `<span class="sub" style="display:block">${hint}</span>` : ""}</span><button type="button" class="switch${on ? " on" : ""}" data-act="toggle" data-path="${path}" aria-label="${esc(label)}"></button></div>`;
  }
  function pick(path, listKey, asNum) {
    const opts = (getPath(listKey) || []).slice();
    const cur = String(getPath(path) ?? "");
    if (cur && !opts.map(String).includes(cur)) opts.unshift(cur);
    return `<select class="control" data-bind="${path}" ${asNum ? 'data-type="num"' : ""}>${opts.map((o) => `<option ${String(o) === cur ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  }
  function txt(path, ph) { return `<input class="control" data-bind="${path}" placeholder="${esc(ph || "")}" value="${esc(getPath(path))}"/>`; }
  function area(path) { return `<textarea class="control" data-bind="${path}">${esc(getPath(path) || "")}</textarea>`; }
  function num(path) { return `<input class="control" data-bind="${path}" data-type="num" value="${esc(getPath(path))}"/>`; }
  function editor(key, placeholder) {
    const raw = getPath(key);
    const arr = Array.isArray(raw) ? raw : [];
    const box = "add-" + String(key).replace(/\./g, "-");
    const items = arr.map((x, i) => ({ x: x, i: i }));
    const table = pagedTable("ed-" + String(key).replace(/\./g, "-"), `<th>内容</th><th class="ops">操作</th>`, items, ({ x, i }) => `<td><input class="control" data-bind="${key}.${i}" value="${esc(x)}"/></td><td class="ops">${i ? `<button type="button" class="btn btn-text" data-act="move" data-list="${key}" data-i="${i}" data-v="-1">上移</button>` : ""}${i < arr.length - 1 ? `<button type="button" class="btn btn-text" data-act="move" data-list="${key}" data-i="${i}" data-v="1">下移</button>` : ""}<button type="button" class="btn btn-text" data-act="splice" data-list="${key}" data-i="${i}">删除</button></td>`, "还没有选项");
    return `<div class="toolbar"><input class="control" id="${box}" placeholder="${esc(placeholder)}"/><button type="button" class="btn btn-primary" data-act="push-str" data-list="${key}" data-box="${box}">添加</button></div>${table}`;
  }
  function platformDoctors() {
    const doc = S.doc || {};
    const list = (S.doctors || []).map((d) => {
      if (d.id !== "self") return Object.assign({}, d);
      return Object.assign({}, d, {
        name: doc.name || d.name,
        title: doc.title || d.title,
        org: doc.org || d.org,
        region: doc.region || d.region,
        cert: doc.cert || d.cert
      });
    });
    const rank = { "审核中": 0, "未提交": 1, "已退回": 2, "已通过": 3 };
    list.sort((a, b) => (rank[a.cert] == null ? 9 : rank[a.cert]) - (rank[b.cert] == null ? 9 : rank[b.cert]) || String(b.registered || "").localeCompare(String(a.registered || "")));
    return list;
  }
  function homeTodos() {
    const rows = [];
    const push = (kind, title, who, time, status, href) => rows.push({ kind, title, who, time, status, href });
    if (S.doc && S.doc.cert === "审核中") push("证照", "医师证照", S.doc.name || "", "", "审核中", "#/doctor/self");
    const orderWait = ["待划价", "待支付", "待发货", "已发货"];
    (S.orders || []).forEach((o) => {
      if (String(o.kind).includes("问诊")) return;
      const paired = o.status === "待审方" && (S.prescriptions || []).some((x) => x.status === "待审方" && x.patient === o.patient);
      if (paired) return;
      if (o.status === "待审方" || orderWait.indexOf(o.status) >= 0) push("订单", (o.kind || "订单") + " " + (o.no || ""), o.patient || "", o.time || "", o.status, "#/order");
    });
    (S.prescriptions || []).forEach((x) => {
      if (x.status === "待审方") push("审方", (x.disease || "处方") + (x.syndrome ? " · " + x.syndrome : ""), x.patient || "", x.time || "", "待审方", "#/pharmacist");
    });
    (S.withdraws || []).forEach((w) => {
      if (w.status === "待审核") push("提现", "¥" + w.amount + (w.card ? " · " + w.card : ""), (S.doc && S.doc.name) || "", w.time || "", "待审核", "#/finance");
    });
    if (S.bank && (S.bank.status === "待审核" || S.bank.status === "审核中")) push("收款卡", (S.bank.bank || "收款卡") + (S.bank.no ? " 尾号" + String(S.bank.no).replace(/\s/g, "").slice(-4) : ""), S.bank.name || "", "", S.bank.status, "#/finance");
    (S.brokerQueue || []).forEach((x) => { if (x.status === "待审核") push("经纪人", x.name || "", x.phone || "", "", "待审核", "#/broker"); });
    (S.complaints || []).forEach((c) => { if (c.status === "待处理") push("投诉", c.reason || "投诉", c.patient || "", c.time || "", "待处理", "#/reason"); });
    (S.feedbacks || []).forEach((f) => { if (f.status === "待处理") push("反馈", f.text || "反馈", "", f.time || "", "待处理", "#/reason"); });
    return rows;
  }
  function badge(id) {
    const n = id === "home" ? homeTodos().length
      : id === "doctor" ? platformDoctors().filter((d) => d.cert === "审核中").length
      : id === "pharmacist" ? S.prescriptions.filter((x) => x.status === "待审方").length
      : id === "finance" ? S.withdraws.filter((x) => x.status === "待审核").length
      : id === "broker" ? S.brokerQueue.filter((x) => x.status === "待审核").length
      : id === "reason" ? S.feedbacks.filter((x) => x.status === "待处理").length + S.complaints.filter((x) => x.status === "待处理").length
      : id === "order" ? S.orders.filter((x) => !String(x.kind).includes("问诊") && ["待划价", "待支付", "待审方", "待发货", "已发货"].indexOf(x.status) >= 0).length
      : 0;
    return n ? `<i class="nav-badge">${n}</i>` : "";
  }
  function overlay() {
    const toastHtml = S.toast ? `<div class="app-toast">${esc(S.toast)}</div>` : "";
    if (!S.modal) return toastHtml;
    return `${toastHtml}<div class="modal-mask" data-act="mask"><div class="modal center"><header><span>${esc(S.modal.title)}</span><button type="button" class="x" data-act="close">×</button></header><div class="body">${S.modal.body}</div>${S.modal.footer ? `<footer>${S.modal.footer}</footer>` : ""}</div></div>`;
  }
  function openModal(title, body, footer) { S.modal = { title, body, footer: footer || "" }; render(); }
  function navIcon(name) {
    const paths = {
      总览: '<rect x="3" y="3" width="4.2" height="4.2" rx="1"/><rect x="8.8" y="3" width="4.2" height="4.2" rx="1"/><rect x="3" y="8.8" width="4.2" height="4.2" rx="1"/><rect x="8.8" y="8.8" width="4.2" height="4.2" rx="1"/>',
      准入: '<rect x="2.8" y="4" width="10.4" height="8.5" rx="1.4"/><path d="M6 4V3.2h4V4"/><path d="M5.5 8.2h5"/>',
      工作室: '<path d="M2.8 7.8 8 3.2l5.2 4.6"/><path d="M4.6 7.2V13h6.8V7.2"/>',
      咨询: '<path d="M3 4h10v6.5H7.2L4.8 13V10.5H3z"/>',
      开方: '<path d="M4.5 2.8h5.6l2.2 2.2V13H4.5z"/><path d="M10 2.8V5.2h2.2"/><path d="M6.4 8h3.6M6.4 10.4h2.6"/>',
      供给: '<path d="M2.6 6.2 8 3.2l5.4 3"/><path d="M2.6 6.2V11L8 14l5.4-3V6.2"/><path d="M8 9.2V14"/>',
      内容: '<path d="M3.5 3h6.2L12.5 6v7.2h-9z"/><path d="M9.6 3V6h2.8"/><path d="M5.6 8.2h4M5.6 10.6h2.8"/>',
      隐私协议: '<path d="M8 2.2 12.2 3.6v4.2c0 2.6-1.6 4.4-4.2 5.6C5.4 12.2 3.8 10.4 3.8 7.8V3.6z"/><path d="M6.2 7.6 7.5 8.9 10 6.2"/>',
      履约: '<path d="M2.5 7.5h6.8l1.8 2h2.4v2"/><circle cx="5.6" cy="12.2" r="1.15"/><circle cx="11.6" cy="12.2" r="1.15"/>'
    };
    return `<svg class="nav-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
  }
  function sider() {
    const name = route();
    const q = (S.q || "").trim();
    const fold = S.navFold || {};
    const groups = NAV.map(([label, items]) => {
      const shown = items.filter((x) => !q || x[1].includes(q) || label.includes(q));
      if (!shown.length) return "";
      const openHere = shown.some(([id]) => id === name);
      const folded = fold[label] && !openHere && !q;
      return `<div class="nav-group${folded ? " folded" : ""}"><button type="button" class="nav-group-h" data-act="nav-fold" data-k="${esc(label)}" aria-expanded="${folded ? "false" : "true"}">${navIcon(label)}<span>${esc(label)}</span><svg class="nav-chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5"/></svg></button><div class="nav-sub">${shown.map(([id, text]) => `<a class="nav-item${name === id ? " on" : ""}" href="#/${id}">${esc(text)}${badge(id)}</a>`).join("")}</div></div>`;
    }).join("");
    return `<aside class="sider"><a class="sider-brand" href="#/home"><div class="brand-mark" style="margin:0">仲</div><div><b>仲圣</b><span>医生端管理后台</span></div></a><div class="sider-search"><input data-bind="q" data-live="1" placeholder="搜索配置" value="${esc(S.q)}"/></div><div class="nav-scroll">${groups}</div></aside>`;
  }
  function pageLabel(id) {
    for (let i = 0; i < NAV.length; i++) {
      const hit = NAV[i][1].find((x) => x[0] === id);
      if (hit) return hit[1];
    }
    return (META[id] && META[id][0]) || "页面";
  }
  function knownPage(id) { return NAV.some((g) => g[1].some((x) => x[0] === id)); }
  function rememberTabs() {
    try { sessionStorage.setItem("zs-admin-tabs", JSON.stringify(S.tabs || [])); } catch (e) {}
  }
  function touchTab(id) {
    if (!knownPage(id)) return;
    if (!Array.isArray(S.tabs)) S.tabs = [];
    if (S.tabs.indexOf(id) < 0) S.tabs.push(id);
    rememberTabs();
  }
  function tabBar() {
    const name = route();
    if (Array.isArray(S.tabs)) S.tabs = S.tabs.filter(knownPage);
    const tabs = Array.isArray(S.tabs) ? S.tabs : [];
    const items = tabs.map((id) => {
      const label = pageLabel(id);
      const close = tabs.length > 1 || id !== "home" ? `<button type="button" class="page-tab-x" data-act="tab-close" data-id="${id}" aria-label="关闭${esc(label)}">×</button>` : "";
      return `<div class="page-tab${id === name ? " on" : ""}"><a href="#/${id}">${esc(label)}</a>${close}</div>`;
    }).join("");
    return `<div class="page-tabs"><div class="page-tabs-scroll">${items}</div></div>`;
  }
  function userBox() {
    const open = S.userMenu ? "true" : "false";
    return `<div class="user-btn"><button type="button" class="user-id" data-act="user-menu" aria-label="账号菜单" aria-expanded="${open}"><span class="avatar">${esc(meName().slice(0, 1))}</span>${esc(meName())}</button><button type="button" class="user-caret${S.userMenu ? " on" : ""}" data-act="user-menu" aria-label="账号菜单" aria-expanded="${open}"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>${S.userMenu ? `<div class="user-pop"><button type="button" data-act="logout">退出登录</button></div>` : ""}</div>`;
  }
  function shell(title, note, content) {
    return `<div class="layout">${sider()}<section class="main"><header class="topbar">${userBox()}</header>${tabBar()}<div class="page">${content}</div></section></div>${overlay()}`;
  }
  function pageLogin() {
    const L = S.login;
    return `<div class="login-page"><header class="login-top"><a href="index.html">仲圣互联网医院</a></header><div class="login-wrap"><div class="login-card"><div class="brand-mark">仲</div><h1>管理后台</h1><div class="field"><input class="grow" data-bind="login.phone" placeholder="手机号" value="${esc(L.phone)}"/></div><div class="field"><input class="grow" data-bind="login.code" placeholder="验证码，原型可留空" value="${esc(L.code)}"/>${codeBtn()}</div><label class="agree"><input type="checkbox" data-bind="login.agree" ${L.agree ? "checked" : ""}/>已阅读并同意《用户协议》《隐私政策》</label><button type="button" class="btn btn-primary btn-block" data-act="login-ok" ${L.agree ? "" : "disabled"}>进入后台</button><p class="note" style="text-align:center">原型不会发送短信。勾选协议后即可进入。</p></div></div></div>${overlay()}`;
  }

  function pageHome() {
    const today = "2026-12-10";
    const month = today.slice(0, 7);
    const from = (() => {
      const t = new Date(today + "T00:00:00");
      t.setDate(t.getDate() - 6);
      const m = String(t.getMonth() + 1).padStart(2, "0");
      const d = String(t.getDate()).padStart(2, "0");
      return t.getFullYear() + "-" + m + "-" + d;
    })();
    const doctors = platformDoctors();
    const countCert = (status) => doctors.filter((d) => d.cert === status).length;
    const monthNew = doctors.filter((d) => String(d.registered || "").indexOf(month) === 0).length;
    const active = doctors.filter((d) => String(d.active || "") >= from).length;
    const orgs = {};
    doctors.forEach((d) => { if (d.org) orgs[d.org] = 1; });
    const filter = S.userFilter || "全部";
    const match = (d) => filter === "全部" || d.cert === filter || (filter === "本月" && String(d.registered || "").indexOf(month) === 0) || (filter === "活跃" && String(d.active || "") >= from);
    const shown = doctors.filter(match);
    const on = (key) => filter === key ? " on" : "";
    const statBtn = (label, value, key) => `<button type="button" class="${on(key)}" data-act="user-filter" data-v="${esc(key)}"><b>${value}</b><span>${esc(label)}</span></button>`;
    const statLink = (label, value, href) => `<a href="${href}"><b>${value}</b><span>${esc(label)}</span></a>`;
    const users = `<div class="dash-stats">${statBtn("医生用户", doctors.length, "全部")}${statBtn("已认证", countCert("已通过"), "已通过")}${statBtn("待认证", countCert("未提交"), "未提交")}${statBtn("待审核", countCert("审核中"), "审核中")}</div><div class="dash-line"></div><div class="dash-stats cols3">${statBtn("本月新增", monthNew, "本月")}${statBtn("近7日活跃", active, "活跃")}<div><b>${Object.keys(orgs).length}</b><span>执业机构</span></div></div>`;
    const pendingOrders = (S.orders || []).filter((o) => !String(o.kind).includes("问诊") && ["待划价", "待支付", "待审方", "待发货", "已发货"].indexOf(o.status) >= 0).length;
    const pendingRx = (S.prescriptions || []).filter((x) => x.status === "待审方").length;
    const pendingWd = (S.withdraws || []).filter((w) => w.status === "待审核").length;
    const pendingBroker = (S.brokerQueue || []).filter((x) => x.status === "待审核").length;
    const pendingTalk = (S.complaints || []).filter((c) => c.status === "待处理").length + (S.feedbacks || []).filter((f) => f.status === "待处理").length;
    const work = `<div class="dash-stats cols3">${statBtn("待审证照", countCert("审核中"), "审核中")}${statLink("待审提现", pendingWd, "#/finance")}${statLink("待审经纪人", pendingBroker, "#/broker")}</div><div class="dash-line"></div><div class="dash-stats cols3">${statLink("待审处方", pendingRx, "#/pharmacist")}${statLink("待处理订单", pendingOrders, "#/order")}${statLink("待处理反馈", pendingTalk, "#/reason")}</div>`;
    const filters = [["全部", "全部"], ["待认证", "未提交"], ["待审核", "审核中"], ["已认证", "已通过"], ["本月新增", "本月"], ["近7日活跃", "活跃"]];
    const chips = `<div class="chips">${filters.map(([label, key]) => `<button type="button" class="chip${on(key)}" data-act="user-filter" data-v="${esc(key)}">${label}</button>`).join("")}</div>`;
    const certTag = (cert) => {
      const label = cert === "未提交" ? "待认证" : cert === "审核中" ? "待审核" : cert === "已通过" ? "已认证" : "已退回";
      const cls = cert === "已通过" ? "ok" : cert === "已退回" ? "danger" : "warn";
      return `<span class="tag ${cls}">${label}</span>`;
    };
    const pageSize = 10;
    const pages = Math.max(1, Math.ceil(shown.length / pageSize));
    let page = Number(S.rosterPage) || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    S.rosterPage = page;
    const start = (page - 1) * pageSize;
    const rows = shown.slice(start, start + pageSize).map((d, i) => `<tr><td class="seq">${start + i + 1}</td><td>${esc(d.name)}${d.id === "self" ? `<div class="sub">当前接入</div>` : ""}</td><td>${esc(d.title || "")}</td><td>${esc(d.org || "")}</td><td>${esc(d.region || "")}</td><td>${esc(d.registered || "")}</td><td>${esc(d.active || "")}</td><td>${certTag(d.cert)}</td></tr>`).join("");
    const roster = `${chips}<div id="doctor-roster" class="table-wrap"><table class="table"><thead><tr><th class="seq">序号</th><th>医生</th><th>职称</th><th>机构</th><th>地区</th><th>注册</th><th>最近活跃</th><th>认证</th></tr></thead><tbody>${rows || `<tr><td class="empty" colspan="8">这个范围里没有医生</td></tr>`}</tbody></table></div>${rosterPager(shown.length, page, pages)}`;
    const names = { "全部": "全部医生", "未提交": "待认证", "审核中": "待审核", "已通过": "已认证", "已退回": "已退回", "本月": "本月新增", "活跃": "近7日活跃" };
    const todos = homeTodos();
    const list = todos.map((t) => `<a class="todo" href="${t.href}"><span class="tag">${esc(t.kind)}</span><span class="todo-main"><b>${esc(t.title)}</b>${t.who ? `<span class="sub">${esc(t.who)}</span>` : ""}</span><span class="todo-time sub">${esc(t.time || "")}</span>${tag(t.status)}<span class="todo-go">去处理</span></a>`).join("");
    return block("医生用户", `<p class="sub">医生端全部医师账号。点数字可以筛下面的名单。当前接入的是手机原型正在使用的那位医生。</p>${users}`) + block("平台待处理", `<p class="sub">运营要处理的审核和履约，按全部医生汇总。点待审证照会筛出还在审核中的医生。</p>${work}`) + block("医生名单", `<p class="sub">${esc(names[filter] || "全部医生")} ${shown.length} 人</p>${roster}`) + block("待办事项", `<p class="sub">${todos.length ? "还有 " + todos.length + " 件要处理。问诊、开方、门诊和报告解读由医生在手机上完成。" : "当前没有要处理的事项。"}</p>${list || `<div class="empty">证照、订单、审方和提现都已处理完。</div>`}`);
  }
  function certLabel(cert) {
    const label = cert === "未提交" ? "待认证" : cert === "审核中" ? "待审核" : cert === "已通过" ? "已认证" : "已退回";
    const cls = cert === "已通过" ? "ok" : cert === "已退回" ? "danger" : "warn";
    return `<span class="tag ${cls}">${label}</span>`;
  }
  function mirrorSelf() {
    const d = (S.doctors || []).find((x) => x.id === "self");
    if (!d || !S.doc) return;
    d.name = S.doc.name;
    d.title = S.doc.title;
    d.org = S.doc.org;
    d.region = S.doc.region;
    d.cert = S.doc.cert;
    if (S.doc.phone) d.phone = S.doc.phone;
  }
  function doctorView(id) {
    const raw = (S.doctors || []).find((x) => x.id === id);
    if (!raw) return null;
    const over = platformDoctors().find((x) => x.id === id) || raw;
    return Object.assign({}, raw, over, { enabled: raw.enabled !== false });
  }
  function certFilesOf(d) {
    if (d.id === "self") return S.certs || {};
    const submitted = d.cert === "审核中" || d.cert === "已通过" || d.cert === "已退回";
    const files = {};
    ["idCard", "license", "qual", "sign", "title"].forEach((k) => {
      files[k] = submitted && !!(S.certNeed && S.certNeed[k]);
    });
    return files;
  }
  function pageDoctorDetail(id) {
    const d = doctorView(id);
    if (!d) return `<div class="toolbar"><a class="btn btn-ghost" href="#/doctor">返回名单</a></div>` + block("用户详情", `<p class="sub">没有找到这位医生。</p>`);
    const self = d.id === "self";
    const doc = S.doc || {};
    const orgHit = (S.orgs || []).find((o) => o.name && d.org && (o.name === d.org || o.name.indexOf(d.org) >= 0 || d.org.indexOf(o.name) >= 0));
    const show = (v) => v || "未填写";
    const basic = facts([
      ["姓名", d.name],
      ["性别", self ? doc.gender : ""],
      ["手机号", self ? (doc.phone || d.phone) : d.phone],
      ["职称", d.title],
      ["科室", self ? doc.section : (orgHit && orgHit.section)],
      ["医疗机构", d.org],
      ["医院", self ? doc.hospital : ""],
      ["地区", d.region],
      ["注册时间", d.registered],
      ["最近活跃", d.active]
    ].map(([k, v]) => [k, show(v)]));
    const head = `<div class="detail-head"><span class="avatar">${esc((d.name || "医").slice(0, 1))}</span><div><b>${esc(d.name || "")}</b><div class="sub">${esc(d.title || "")}${d.org ? " · " + esc(d.org) : ""}${self ? " · 当前接入" : ""}</div></div><div class="tags">${certLabel(d.cert)}${d.enabled ? `<span class="tag ok">启用</span>` : `<span class="tag danger">已停用</span>`}</div></div>`;
    const kinds = [["idCard", "身份证件"], ["license", "执业医师证"], ["qual", "医师资格证"], ["sign", "电子签名"], ["title", "职称证明"]];
    const files = certFilesOf(d);
    const certNote = self && d.cert === "已退回" && (S.certNote || "").trim() ? `<p class="note">退回说明：${esc(S.certNote)}</p>` : "";
    const certLead = d.cert === "未提交" ? "还没有提交证照。" : d.cert === "审核中" ? "证照已提交，在这里审核。通过后可以接诊。" : d.cert === "已退回" ? "证照已退回，需要医生重新上传后再提交。" : "证照已通过，可以接诊。";
    const certFacts = facts([["认证状态", d.cert === "未提交" ? "待认证" : d.cert === "审核中" ? "待审核" : d.cert === "已通过" ? "已认证" : "已退回"], ["执业机构", show(d.org)]]);
    const canReview = d.cert === "审核中" || d.cert === "已退回";
    const review = canReview ? `<div class="toolbar"><button type="button" class="btn btn-primary" data-act="doc-handle" data-id="${esc(d.id)}">审核</button></div>` : "";
    const fileHead = self ? `<th class="ops">操作</th>` : "";
    const certRowsLive = kinds.map(([k, n]) => `<tr><td>${n}</td><td>${tag(S.certNeed[k] ? "必填" : "可后补")}</td><td>${tag(files[k] ? "已上传" : "未上传")}</td>${self ? `<td class="ops"><button type="button" class="btn btn-ghost" data-act="cert-file" data-k="${k}">${files[k] ? "标为未传" : "标为已传"}</button></td>` : ""}</tr>`).join("");
    const selfNote = self ? `${lab("退回说明", area("certNote"))}<p class="note">退回当前接入的医生时要填写说明，医生端会看到。</p>` : "";
    return `<div class="toolbar"><a class="btn btn-ghost" href="#/doctor">返回名单</a></div>` + block("基本信息", `${head}<div class="facts">${basic}</div>`) + block("执业证照", `<p class="sub">${certLead}证件号码由医生在手机上填写，这里只查看材料是否齐。</p>${review}${certFacts}<div class="table-wrap"><table class="table"><thead><tr><th>证照</th><th>要求</th><th>材料</th>${fileHead}</tr></thead><tbody>${certRowsLive}</tbody></table></div>${selfNote}${certNote}`);
  }
  function pageDoctor() {
    if (routeTail()) return pageDoctorDetail(routeTail());
    const q = (S.docQ || "").trim();
    if (S.docFilter === "已退回") S.docFilter = "全部";
    const f = S.docFilter || "全部";
    const all = platformDoctors().map((d) => {
      const raw = (S.doctors || []).find((x) => x.id === d.id);
      return Object.assign({}, d, { enabled: !raw || raw.enabled !== false });
    });
    const list = all.filter((d) => {
      if (f === "已停用") return !d.enabled;
      if (f === "未提交" || f === "审核中" || f === "已通过") return d.cert === f;
      return true;
    }).filter((d) => !q || [d.name, d.title, d.org, d.region].join(" ").indexOf(q) >= 0);
    const chips = [["全部", "全部"], ["待认证", "未提交"], ["待审核", "审核中"], ["已认证", "已通过"], ["已停用", "已停用"]].map(([label, key]) => `<button type="button" class="chip${f === key ? " on" : ""}" data-act="doc-filter" data-v="${key}">${label}</button>`).join("");
    const reviewBtn = (d) => d.cert === "审核中" ? `<button type="button" class="btn btn-text" data-act="doc-handle" data-id="${esc(d.id)}">审核</button>` : "";
    const table = `<div class="table-wrap"><table class="table"><thead><tr><th>医生</th><th>职称</th><th>机构</th><th>地区</th><th>注册</th><th>认证</th><th class="account">账号</th><th class="ops">操作</th></tr></thead><tbody>${list.map((d) => `<tr><td>${esc(d.name)}${d.id === "self" ? `<div class="sub">当前接入</div>` : ""}</td><td>${esc(d.title || "")}</td><td>${esc(d.org || "")}</td><td>${esc(d.region || "")}</td><td>${esc(d.registered || "")}</td><td>${certLabel(d.cert)}</td><td class="account">${d.enabled ? `<span class="tag ok">启用</span>` : `<span class="tag danger">已停用</span>`}</td><td class="ops"><span class="ops">${reviewBtn(d)}<a class="btn btn-text" href="#/doctor/${esc(d.id)}">详情</a><button type="button" class="btn btn-text" data-act="doc-pick" data-id="${esc(d.id)}">${S.docPick === d.id ? "收起" : "编辑"}</button><button type="button" class="btn btn-text" data-act="doc-enable-ask" data-id="${esc(d.id)}">${d.enabled ? "停用" : "启用"}</button></span></td></tr>`).join("") || `<tr><td class="empty" colspan="8">没有符合的医生</td></tr>`}</tbody></table></div>`;
    let form = "";
    if (S.docPick) {
      const raw = (S.doctors || []).find((x) => x.id === S.docPick);
      const view = all.find((x) => x.id === S.docPick);
      if (raw && view) {
        const i = (S.doctors || []).indexOf(raw);
        const self = raw.id === "self";
        const base = self ? "doc" : "doctors." + i;
        form = block(self ? "下发档案 · 当前接入" : "下发档案 · " + view.name, `<p class="sub">姓名、职称、机构和地区由运营下发，医生在手机上不能改。擅长、简介、欢迎语、公告和手机号由医生自己填写。</p><div class="form-grid">${lab("姓名", txt(base + ".name"))}${self ? lab("性别", `<select class="control" data-bind="doc.gender"><option ${S.doc.gender === "男" ? "selected" : ""}>男</option><option ${S.doc.gender === "女" ? "selected" : ""}>女</option></select>`) : ""}${lab("职称", txt(base + ".title"))}${self ? lab("科室", txt("doc.section")) : ""}${lab("医疗机构", txt(base + ".org"))}${self ? lab("医院", txt("doc.hospital")) : ""}${lab("地区", txt(base + ".region"))}</div>`);
      }
    }
    const kinds = [["idCard", "身份证件"], ["license", "执业医师证"], ["qual", "医师资格证"], ["sign", "电子签名"], ["title", "职称证明"]];
    const slides = (S.certSlides || []).map((s, i) => `<div class="card pad nest"><div class="form-grid">${lab("标题", txt("certSlides." + i + ".title"))}${lab("说明", txt("certSlides." + i + ".lead"))}${lab("底部文案", txt("certSlides." + i + ".caption"))}</div></div>`).join("");
    const settings = `<div class="pair">${block("哪些证照必填", kinds.map(([k, n]) => swRow(n, S.certNeed[k] ? "不提交不能开通工作室" : "可以后补", "certNeed." + k)).join(""))}${block("证件类型", `<p class="sub">身份认证页的证件类型弹框。</p>${editor("idTypes", "新增证件类型")}`)}</div>` + block("认证引导", `<p class="sub">医生开通工作室时看到的三张说明。</p>${slides}`);
    return block("医生用户", `<p class="sub">先查询，再办理。待审核的证照在这里通过或退回。停用和启用都要在弹层里确认。</p>${queryBar("docQ", "搜索姓名、机构、地区")}<div class="status-tabs">${chips}</div>${table}${pager(list.length)}`) + form + settings;
  }
  function pageStudio() {
    const opened = platformDoctors().filter((d) => d.cert === "已通过").length;
    return saveBar() + `<div class="pair">${block("业务开通", `<p class="sub">这些开关下发给全部医生端。当前已认证 ${opened} 人会看到打开的业务。免费咨询、锦旗、欢迎语、公告和免打扰由医生在工作室设置里自己调整。</p>${swRow("图文问诊", "", "biz.text")}${swRow("电话问诊", "", "biz.phone")}${swRow("视频问诊", "", "biz.video")}${swRow("面对面开方", "", "biz.face")}${swRow("拍方", "", "biz.photo")}${swRow("中药处方", "", "biz.tcm")}${swRow("西药建议", "", "biz.west")}${swRow("检查检验", "", "biz.exam")}${swRow("商品推荐", "", "biz.goods")}${swRow("报告解读", "", "biz.report")}`)}${block("免打扰档位", `<p class="sub">医生在工作室设置里从这里选一段，具体选哪段由医生自己定。</p>${editor("quiets", "如 22:00-07:00")}`)}</div>`;
  }
  function pageRx() {
    const hub = [["face", "面对面开方"], ["online", "线上开方"], ["west", "西药开方"], ["photo", "拍方"], ["common", "常用方"], ["settings", "开方设置"], ["ai", "AI 辅助"], ["patient", "选患者"], ["wait", "待开方"]];
    return saveBar() + block("开方入口", `<p class="sub">关闭后，医生端开方页不再出现这项入口。当前药房、诊金、倍数和可见范围由医生在开方设置里自己选。</p>${hub.map(([k, n]) => swRow(n, "", "rxHub." + k)).join("")}`) + block("新处方的默认用法", `<p class="sub">医生新开一张方时带上这组用法。开方过程中医生仍可以改。</p><div class="form-grid">${lab("每日几剂", num("usageDefault.perDay"))}${lab("每日几次", num("usageDefault.times"))}${lab("服用天数", num("usageDefault.days"))}</div>`) + `<div class="pair">${block("诊金档", `<p class="sub">医生开方时从这里选诊金。</p>${editor("feeLadder", "如 80")}`)}${block("剂量倍数", `<p class="sub">开方页「按倍改量」弹框。</p>${editor("scales", "如 3倍")}`)}</div><div class="pair">${block("随访时间", editor("revisits", "如 用药完前3天"))}${block("处方可见性", `<p class="sub">患者在线查看处方时的几种规则，医生从中选一种。</p>${editor("visibles", "新增一种可见规则")}`)}</div>` + block("鉴别特征", `<p class="sub">医生新增鉴别诊断时从这里选症状特征。诊断名称和描述由医生自己写。</p>${editor("diffFeatures", "如 饭后胃胀")}`);
  }
  function pageTools() {
    return saveBar() + block("会话工具", TOOLS.map(([k, n]) => swRow(n, "", "tools." + k)).join("") + `<p class="note">关闭后，医生端咨询底部不再出现这个工具。</p>`);
  }
  function pagePharmacy() {
    if (!S.pharmacies.length) return block("药房", `<p class="sub">还没有药房。</p><button type="button" class="btn btn-primary" data-act="ph-new">新增药房</button>`);
    if (!S.pharmacies.some((p) => p.id === S.phId)) S.phId = S.pharmacies[0].id;
    const i = S.pharmacies.findIndex((p) => p.id === S.phId);
    const p = S.pharmacies[i];
    const b = "pharmacies." + i;
    const phShown = S.pharmacies.filter((x) => { const pq = (S.phQ || "").trim(); return !pq || [x.name, x.place, x.ship].join(" ").indexOf(pq) >= 0; });
    const list = `<div class="table-wrap"><table class="table"><thead><tr><th>药房</th><th>城市</th><th>快递</th><th class="num">代煎费/帖</th><th>接单</th><th class="ops">操作</th></tr></thead><tbody>${phShown.map((x) => `<tr class="${x.id === p.id ? "on" : ""}"><td>${esc(x.name)}</td><td>${esc(x.place || "")}</td><td>${esc(x.ship || "")}</td><td class="num">${x.decoctFee ?? ""}</td><td>${tag(x.status || "")}</td><td class="ops"><button type="button" class="btn btn-text" data-act="ph-open" data-id="${esc(x.id)}">编辑</button><button type="button" class="btn btn-text" data-act="ph-del" data-id="${esc(x.id)}">删除</button></td></tr>`).join("")}</tbody></table></div>`;
    return block("药房目录", `<p class="sub">先查询，再编辑这一家。新增默认暂停接单。</p>${queryBar("phQ", "搜索药房、城市")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="ph-new">新增药房</button></div>${list}`) + block("编辑 · " + p.name, `<div class="form-grid">${lab("名称", txt(b + ".name"))}${lab("城市", txt(b + ".place"))}${lab("省份", txt(b + ".region"))}${lab("发货地", txt(b + ".from"))}${lab("快递", txt(b + ".ship"))}${lab("接单状态", `<select class="control" data-bind="${b}.status"><option ${p.status === "正常接单" ? "selected" : ""}>正常接单</option><option ${p.status === "暂停接单" ? "selected" : ""}>暂停接单</option></select>`)}${lab("代煎费/帖", num(b + ".decoctFee"))}${lab("起购帖数", num(b + ".minBag"))}${lab("药价排序", num(b + ".price"))}${lab("饮片截单", txt(b + ".cutSlice"))}${lab("代煎截单", txt(b + ".cutDecoct"))}${lab("缺药", txt(b + ".missingText", "用顿号分隔"))}${lab("代煎区域", txt(b + ".areasText", "用顿号分隔"))}</div>${swRow("可代煎", "", b + ".decoct")}${swRow("购药需实名", "", b + ".realName")}${swRow("支持分包", "", b + ".pack")}${swRow("支持当日达", "", b + ".flash")}<p class="sub">可开剂型</p>${S.dosage.map((d) => `<label class="check"><span>${esc(d.name)}</span><input type="checkbox" data-act="arr-toggle" data-path="${b}.forms" data-v="${esc(d.name)}" ${((p.forms || []).includes(d.name)) ? "checked" : ""}/></label>`).join("")}`);
  }
  function pageHerb() {
    const q = (S.herbQ || "").trim();
    const rows = S.catalog.map((d, i) => ({ d, i })).filter((x) => !q || x.d.name.includes(q));
    return block("药材", `${queryBar("herbQ", "搜索药材")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="herb-new">新增药材</button></div><p class="note">剂量上限填 0 表示不限。医生开方超过上限时，会弹出特殊药材签字。</p><div class="table-wrap"><table class="table"><thead><tr><th>药材</th><th class="num">元/克</th><th>默认煎法</th><th class="num">上限 g</th><th>上架</th><th class="ops">操作</th></tr></thead><tbody>${rows.map(({ d, i }) => `<tr><td><input class="control" data-bind="catalog.${i}.name" value="${esc(d.name)}"/></td><td class="num"><input class="control" data-bind="catalog.${i}.price" data-type="num" value="${d.price}"/></td><td><input class="control" data-bind="catalog.${i}.decoct" value="${esc(d.decoct)}"/></td><td class="num"><input class="control" data-bind="catalog.${i}.limit" data-type="num" value="${d.limit}"/></td><td><button type="button" class="switch${d.on ? " on" : ""}" data-act="toggle" data-path="catalog.${i}.on" aria-label="上架"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="splice" data-list="catalog" data-i="${i}">删除</button></td></tr>`).join("") || `<tr><td class="empty" colspan="6">没有匹配的药材</td></tr>`}</tbody></table></div>`);
  }
  function pageDosage() {
    const editing = Number(S.doseEdit);
    const rows = S.dosage.map((d, i) => {
      if (!keepRow(d.name)) return "";
      const on = editing === i;
      const name = on ? `<input class="control" data-bind="dosage.${i}.name" value="${esc(d.name)}"/>` : esc(d.name);
      const edit = on ? "" : `<button type="button" class="btn btn-text" data-act="dose-edit" data-i="${i}">编辑</button>`;
      const doneBtn = on ? `<button type="button" class="btn btn-text" data-act="dose-edit-done">完成</button>` : "";
      return `<tr><td>${name}</td><td><button type="button" class="switch${d.on ? " on" : ""}" data-act="toggle" data-path="dosage.${i}.on" aria-label="启用"></button></td><td class="ops">${edit}${doneBtn}<button type="button" class="btn btn-text" data-act="splice" data-list="dosage" data-i="${i}">删除</button></td></tr>`;
    }).join("");
    return block("剂型", `${queryBar("listQ", "搜索剂型")}<div class="toolbar"><input class="control" id="add-dose" placeholder="新剂型"/><button type="button" class="btn btn-primary" data-act="dose-add">添加</button></div><div class="table-wrap"><table class="table"><thead><tr><th>剂型</th><th>启用</th><th class="ops">操作</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  }
  function pageWest() {
    return block("西药", `${queryBar("listQ", "搜索药品")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="west-new">新增西药</button></div><div class="table-wrap"><table class="table"><thead><tr><th>药品</th><th>规格</th><th>用法</th><th>上架</th><th class="ops">操作</th></tr></thead><tbody>${S.west.map((d, i) => keepRow(d.name + (d.spec || "")) ? `<tr><td><input class="control" data-bind="west.${i}.name" value="${esc(d.name)}"/></td><td><input class="control" data-bind="west.${i}.spec" value="${esc(d.spec)}"/></td><td><input class="control" data-bind="west.${i}.usage" value="${esc(d.usage)}"/></td><td><button type="button" class="switch${d.on ? " on" : ""}" data-act="toggle" data-path="west.${i}.on" aria-label="上架"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="splice" data-list="west" data-i="${i}">删除</button></td></tr>` : "").join("") || `<tr><td class="empty" colspan="5">没有符合的记录</td></tr>`}</tbody></table></div>`);
  }
  function pageExam() {
    return block("检查项目", `${queryBar("listQ", "搜索项目")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="exam-new">新增项目</button></div><div class="table-wrap"><table class="table"><thead><tr><th>项目</th><th class="num">患者价格</th><th class="num">医生分成 %</th><th>上架</th><th class="ops">操作</th></tr></thead><tbody>${S.exams.map((d, i) => keepRow(d.name) ? `<tr><td><input class="control" data-bind="exams.${i}.name" value="${esc(d.name)}"/></td><td class="num"><input class="control" data-bind="exams.${i}.price" data-type="num" value="${d.price}"/></td><td class="num"><input class="control" data-bind="exams.${i}.share" data-type="num" value="${d.share}"/></td><td><button type="button" class="switch${d.on ? " on" : ""}" data-act="toggle" data-path="exams.${i}.on" aria-label="上架"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="splice" data-list="exams" data-i="${i}">删除</button></td></tr>` : "").join("") || `<tr><td class="empty" colspan="5">没有符合的记录</td></tr>`}</tbody></table></div>`);
  }
  function pageGoods() {
    return block("商品", `${queryBar("listQ", "搜索商品")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="goods-new">新增商品</button></div><div class="table-wrap"><table class="table"><thead><tr><th>商品</th><th>规格</th><th class="num">价格</th><th>上架</th><th class="ops">操作</th></tr></thead><tbody>${S.goods.map((g, i) => keepRow(g.name + (g.spec || "")) ? `<tr><td><input class="control" data-bind="goods.${i}.name" value="${esc(g.name)}"/></td><td><input class="control" data-bind="goods.${i}.spec" value="${esc(g.spec)}"/></td><td class="num"><input class="control" data-bind="goods.${i}.price" data-type="num" value="${g.price}"/></td><td><button type="button" class="switch${g.on ? " on" : ""}" data-act="toggle" data-path="goods.${i}.on" aria-label="上架"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="goods" data-id="${g.id}">删除</button></td></tr>` : "").join("") || `<tr><td class="empty" colspan="5">没有符合的记录</td></tr>`}</tbody></table></div>`);
  }
  function pageForm() {
    const forms = block("问诊单", `<p class="sub">医生在手机上只发送这些问诊单，不自己出题。</p><div class="toolbar"><button type="button" class="btn btn-primary" data-act="form-new">新建问诊单</button></div>${S.formsTpl.map((f, i) => `<div class="card pad nest"><div class="between"><input class="control" data-bind="formsTpl.${i}.name" value="${esc(f.name)}"/><span class="sub">${(f.questions || []).length} 题</span><button type="button" class="btn btn-text" data-act="del-id" data-list="formsTpl" data-id="${f.id}">删除</button></div><p class="sub">一题一行</p><textarea class="control" data-bind="formsTpl.${i}.questionText">${esc((f.questions || []).join("\n"))}</textarea></div>`).join("")}`);
    return forms + `<div class="pair">${block("过往史", `<p class="sub">医生编辑患者资料时从这里点选。</p>${editor("historyOpts", "如 高血压")}`)}${block("过敏史", editor("allergyOpts", "如 青霉素"))}</div><div class="pair">${block("家族史", editor("familyOpts", "如 肿瘤"))}${block("肝肾功能", editor("organOpts", "如 异常"))}</div>` + block("妊娠哺乳", editor("conceiveOpts", "如 备孕"));
  }
  function pageFollow() {
    return saveBar() + `<div class="pair">${block("随访单", `<p class="sub">医生发给患者的随访单使用这些选项。是否自动发送，由医生在添加随访时自己定。</p>${swRow("要求上传舌苔和舌底", "", "followPhoto")}${lab("发给患者的说明", area("followAsk"))}`)}${block("服药后的感受", editor("feels", "新增一个选项"))}</div>`;
  }
  function pageProtocol() {
    return block("明医好方", `${queryBar("listQ", "搜索协定方")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="protocol-new">新增协定方</button></div><div class="table-wrap"><table class="table"><thead><tr><th>名称</th><th>分组</th><th>剂型</th><th>思路</th><th>适合</th><th>上架</th><th class="ops">操作</th></tr></thead><tbody>${S.protocols.map((m, i) => keepRow(m.name + (m.group || "")) ? `<tr><td><input class="control" data-bind="protocols.${i}.name" value="${esc(m.name)}"/></td><td><input class="control" data-bind="protocols.${i}.group" value="${esc(m.group)}"/></td><td><input class="control" data-bind="protocols.${i}.form" value="${esc(m.form)}"/></td><td><input class="control" data-bind="protocols.${i}.idea" value="${esc(m.idea || "")}"/></td><td><input class="control" data-bind="protocols.${i}.fit" value="${esc(m.fit)}"/></td><td><button type="button" class="switch${m.on ? " on" : ""}" data-act="toggle" data-path="protocols.${i}.on" aria-label="上架"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="protocols" data-id="${m.id}">删除</button></td></tr>` : "").join("") || `<tr><td class="empty" colspan="7">没有符合的记录</td></tr>`}</tbody></table></div>`);
  }
  function pageClassic() {
    const libs = `<div class="table-wrap"><table class="table"><thead><tr><th>名称</th><th>说明</th><th>显示</th></tr></thead><tbody>${S.libs.map((x, i) => `<tr><td><input class="control" data-bind="libs.${i}.name" value="${esc(x.name)}"/></td><td><input class="control" data-bind="libs.${i}.brief" value="${esc(x.brief)}"/></td><td><button type="button" class="switch${x.on ? " on" : ""}" data-act="toggle" data-path="libs.${i}.on" aria-label="显示"></button></td></tr>`).join("")}</tbody></table></div>`;
    const conv = `<div class="toolbar"><button type="button" class="btn btn-primary" data-act="convert-new">新增换算</button></div><div class="table-wrap"><table class="table"><thead><tr><th>古制</th><th class="num">克</th><th class="ops">操作</th></tr></thead><tbody>${S.convert.map((c, i) => `<tr><td><input class="control" data-bind="convert.${i}.name" value="${esc(c.name)}"/></td><td class="num"><input class="control" data-bind="convert.${i}.gram" data-type="num" value="${c.gram}"/></td><td class="ops"><button type="button" class="btn btn-text" data-act="splice" data-list="convert" data-i="${i}">删除</button></td></tr>`).join("")}</tbody></table></div>`;
    const qi = `<div class="table-wrap"><table class="table"><thead><tr><th>客气</th><th>节气范围</th></tr></thead><tbody>${S.qi.map((q, i) => `<tr><td><input class="control" data-bind="qi.${i}.name" value="${esc(q.name)}"/></td><td><input class="control" data-bind="qi.${i}.range" value="${esc(q.range)}"/></td></tr>`).join("")}</tbody></table></div>`;
    return saveBar() + block("经典入口", `<p class="sub">手机经典页只显示这里打开的入口。元气运行轨迹点进去就是下面的五运六气。</p>${libs}`) + `<div class="pair">${block("钱换克", `<p class="sub">中药知识页里的剂量换算。</p>${conv}`)}${block("五运六气", `<p class="sub">元气运行轨迹页里的对照。年柱和节气由运营维护。</p><div class="form-grid">${lab("年柱", txt("wuyun.year"))}${lab("司天", txt("wuyun.sitian"))}${lab("在泉", txt("wuyun.zaiquan"))}${lab("岁运", txt("wuyun.suiyun"))}${lab("主气", txt("wuyun.zhuqi"))}</div>${qi}`)}</div>`;
  }
  function pageNotice() {
    const rows = S.notices.map((n, i) => ({ n, i })).filter((x) => x.n.kind === "平台公告" && (!(S.noticeQ || "").trim() || String(x.n.title || "").indexOf((S.noticeQ || "").trim()) >= 0));
    const table = `<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>标题</th><th>正文</th><th class="ops">操作</th></tr></thead><tbody>${rows.map(({ n, i }) => `<tr><td><input class="control" data-bind="notices.${i}.time" value="${esc(n.time || "")}"/></td><td><input class="control" data-bind="notices.${i}.title" value="${esc(n.title)}"/></td><td><input class="control" data-bind="notices.${i}.body" value="${esc(n.body)}"/></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="notices" data-id="${n.id}">删除</button></td></tr>`).join("") || `<tr><td class="empty" colspan="4">还没有平台公告</td></tr>`}</tbody></table></div>`;
    return block("平台公告", `<p class="sub">下发到医生端通知里的「平台公告」。工作室消息由接诊、拍方这些动作自己产生。</p>${queryBar("noticeQ", "搜索公告标题")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="notice-new">新增公告</button></div>${table}`);
  }
  function syncCampaign() {
    const list = Array.isArray(S.campaigns) ? S.campaigns : [];
    const on = list.find((x) => x.on);
    const pick = on || list[0];
    S.campaign = { on: !!on, title: pick ? pick.name : "活动", body: pick ? (pick.body || "") : "" };
  }
  function pageCampaign() {
    const kinds = ["专题活动", "优惠活动", "患教活动"];
    const rows = (S.campaigns || []).map((c, i) => keepRow(c.name) ? `<tr><td><input class="control" data-bind="campaigns.${i}.name" value="${esc(c.name)}"/></td><td><select class="control" data-bind="campaigns.${i}.kind">${kinds.map((k) => `<option ${c.kind === k ? "selected" : ""}>${k}</option>`).join("")}</select></td><td><input class="control" data-bind="campaigns.${i}.start" value="${esc(c.start || "")}"/></td><td><input class="control" data-bind="campaigns.${i}.end" value="${esc(c.end || "")}"/></td><td><input class="control" data-bind="campaigns.${i}.body" value="${esc(c.body || "")}"/></td><td>${tag(c.on ? "展示中" : "未展示")}</td><td><button type="button" class="switch${c.on ? " on" : ""}" data-act="toggle" data-path="campaigns.${i}.on" aria-label="展示"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="campaigns" data-id="${c.id}">删除</button></td></tr>` : "").join("");
    return block("营销活动", `<p class="sub">医生端工作室展示第一场已开启的活动。全部关闭后，工作室不再出现活动入口。</p>${queryBar("listQ", "搜索活动")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="campaign-new">新增活动</button></div><div class="table-wrap"><table class="table"><thead><tr><th>活动</th><th>类型</th><th>开始</th><th>结束</th><th>说明</th><th>状态</th><th>工作室展示</th><th class="ops">操作</th></tr></thead><tbody>${rows || `<tr><td class="empty" colspan="8">还没有营销活动</td></tr>`}</tbody></table></div>`) + block("海报模版", `<p class="sub">医生做海报时从这里选模版。</p>${editor("posterTpls", "新模版名")}`);
  }
  function orderAct(o) {
    const open = ["待支付", "待划价", "待审方", "待发货", "已发货"].indexOf(o.status) >= 0;
    const handle = open ? `<button type="button" class="btn btn-text" data-act="order-handle" data-id="${o.id}">办理</button>` : "";
    return `<span class="ops">${handle}<button type="button" class="btn btn-text" data-act="order-detail" data-id="${o.id}">详情</button></span>`;
  }
  function pageOrder() {
    const st = S.orderStatus || "全部";
    const q = (S.orderQ || "").trim();
    const statuses = ["全部", "待支付", "待划价", "待审方", "待发货", "已发货", "已签收", "已驳回"];
    const rows = S.orders.filter((o) => {
      if (String(o.kind).includes("问诊")) return false;
      if (st !== "全部" && o.status !== st) return false;
      const who = (S.orderWho || "").trim();
      if (who && String(o.patient || "").indexOf(who) < 0) return false;
      const blob = [o.no, o.kind, o.doctor, S.doc && S.doc.name].join(" ");
      return !q || blob.indexOf(q) >= 0;
    });
    const doctorOf = (row) => esc((row && row.doctor) || (S.doc && S.doc.name) || "");
    const stChips = statuses.map((k) => `<button type="button" class="chip${st === k ? " on" : ""}" data-act="order-status" data-k="${k}">${k}</button>`).join("");
    const orderQuery = `<div class="query"><label class="q-field"><span>订单编号</span><input class="control" data-bind="orderQ" placeholder="请输入订单编号" value="${esc(S.orderQ || "")}"/></label><label class="q-field"><span>患者</span><input class="control" data-bind="orderWho" placeholder="请输入患者姓名" value="${esc(S.orderWho || "")}"/></label><div class="q-actions"><button type="button" class="btn btn-primary" data-act="query">搜索</button><button type="button" class="btn btn-ghost" data-act="query-reset" data-k="orderQ,orderWho">清空</button></div></div>`;
    return block("处理订单", `<p class="sub">这里只办理划价、支付、发货和签收。问诊由医生在手机会话里完成。</p>${orderQuery}<div class="status-tabs">${stChips}</div><div class="table-wrap"><table class="table"><thead><tr><th>单号</th><th>医生</th><th>患者</th><th>类型</th><th>下单时间</th><th>支付</th><th class="num">金额</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${rows.map((o) => `<tr><td>${esc(o.no)}</td><td>${doctorOf(o)}</td><td>${esc(o.patient)}</td><td>${esc(o.kind)}</td><td>${esc(o.time || "")}</td><td>${o.pay ? tag(o.pay) : ""}</td><td class="num">¥${o.amount}</td><td>${tag(o.status)}${o.reject ? `<div class="sub">驳回：${esc(o.reject)}</div>` : ""}</td><td class="ops">${orderAct(o)}</td></tr>`).join("") || `<tr><td class="empty" colspan="9">暂无数据</td></tr>`}</tbody></table></div>${pager(rows.length)}`);
  }
  function pagePharmacist() {
    const f = S.rxFilter || "待审方";
    const rows = S.prescriptions.filter((x) => (f === "全部" || x.status === f) && (!(S.workQ || "").trim() || String(x.patient || "").indexOf((S.workQ || "").trim()) >= 0));
    const waiting = S.orders.filter((o) => o.status === "待审方" && !S.prescriptions.some((x) => x.status === "待审方" && x.patient === o.patient));
    const doctorOf = (row) => esc((row && row.doctor) || (S.doc && S.doc.name) || "");
    const queue = `<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>医生</th><th>患者</th><th>辨病 / 证型</th><th>剂型</th><th>药房</th><th class="num">诊金</th><th class="num">药费</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${rows.map((x) => `<tr><td>${esc(x.time || "")}</td><td>${doctorOf(x)}</td><td>${esc(x.patient)}</td><td>${esc(x.disease)}<div class="sub">${esc(x.syndrome || "")}</div><div class="sub">${esc(x.herbs)}</div>${x.reject ? `<div class="sub">驳回：${esc(x.reject)}</div>` : ""}</td><td>${esc(x.form || "")}</td><td>${esc(x.pharmacy)}</td><td class="num">¥${x.fee}</td><td class="num">¥${x.drug}</td><td>${tag(x.status)}</td><td class="ops">${x.status === "待审方" ? `<button type="button" class="btn btn-text" data-act="pharm-reject" data-id="${x.id}">办理</button>` : ""}</td></tr>`).join("") || `<tr><td class="empty" colspan="10">这个状态下没有处方</td></tr>`}</tbody></table></div>`;
    const waitTable = `<div class="table-wrap"><table class="table"><thead><tr><th>单号</th><th>医生</th><th>时间</th><th>患者</th><th>类型</th><th>支付</th><th class="num">金额</th><th class="ops">操作</th></tr></thead><tbody>${waiting.map((o) => `<tr><td>${esc(o.no)}</td><td>${doctorOf(o)}</td><td>${esc(o.time || "")}</td><td>${esc(o.patient)}</td><td>${esc(o.kind)}</td><td>${o.pay ? tag(o.pay) : ""}</td><td class="num">¥${o.amount}</td><td class="ops"><button type="button" class="btn btn-text" data-act="order-handle" data-id="${o.id}">办理</button></td></tr>`).join("")}</tbody></table></div>`;
    return block("审方队列", `${swRow("处方必须经过药师审方", "通过后患者才能购药。通过由医生在诊疗工具里点", "reviewOn")}<p class="note">这里只驳回不符合的处方。</p>${queryBar("workQ", "请输入患者姓名", "患者")}${statusTabs([["待审方", "待审方"], ["已通过", "已通过"], ["已驳回", "已驳回"], ["全部", "全部"]], f, "rx-filter")}${queue}${pager(rows.length)}`) + block("待审订单", waiting.length ? `<p class="sub">这些订单已经付款，但没有待审处方。拍方、或处方已经驳回后仍停在待审方的单，在这里通过或驳回。</p>${waitTable}${pager(waiting.length)}` : `<p class="sub">没有落单的待审订单。有处方的单在上面的队列里处理。</p>`) + block("驳回原因", `<p class="sub">驳回时可以选用这些原因，也可以当场另写。医生端会看到最终原因。</p>${editor("rejectTpls", "新增一条驳回原因")}`);
  }
  function pageReport() {
    const doctorOf = (row) => esc((row && row.doctor) || (S.doc && S.doc.name) || "");
    const reports = `<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>医生</th><th>患者</th><th>项目</th><th>摘要</th><th>医生解读</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${S.reports.map((r) => `<tr><td>${esc(r.time || "")}</td><td>${doctorOf(r)}</td><td>${esc(r.patient)}</td><td>${esc(r.name)}</td><td>${esc(r.summary)}</td><td>${esc(r.note || "尚未填写")}</td><td>${tag(r.status)}</td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="reports" data-id="${r.id}">删除</button></td></tr>`).join("") || `<tr><td class="empty" colspan="8">还没有报告</td></tr>`}</tbody></table></div>`;
    const genes = `<div class="table-wrap"><table class="table"><thead><tr><th>医生</th><th>患者</th><th>项目</th><th>摘要</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${S.genes.map((g) => `<tr><td>${doctorOf(g)}</td><td>${esc(g.patient)}</td><td>${esc(g.name)}</td><td>${esc(g.summary)}</td><td>${tag(g.status)}</td><td class="ops"><button type="button" class="btn btn-ghost" data-act="status" data-list="genes" data-id="${g.id}" data-v="${g.status === "已出结果" ? "未出结果" : "已出结果"}">${g.status === "已出结果" ? "标为未出" : "标为已出"}</button><button type="button" class="btn btn-text" data-act="del-id" data-list="genes" data-id="${g.id}">删除</button></td></tr>`).join("") || `<tr><td class="empty" colspan="6">还没有基因检测</td></tr>`}</tbody></table></div>`;
    return block("检验报告", `<p class="sub">登记患者交上来的报告。解读意见由医生在手机上填写并发送。</p><div class="toolbar"><button type="button" class="btn btn-primary" data-act="report-new">登记一份</button></div>${reports}`) + block("基因检测", `<p class="sub">实验室结果出来前，医生端只看到未出结果。</p><div class="toolbar"><button type="button" class="btn btn-primary" data-act="gene-new">登记一份</button></div>${genes}`);
  }
  function pageClinic() {
    const spots = `<div class="table-wrap"><table class="table"><thead><tr><th>门诊点</th><th>费用说明</th><th>时段</th><th>开放预约</th><th class="ops">操作</th></tr></thead><tbody>${(S.clinics || []).map((c, i) => `<tr><td><input class="control" data-bind="clinics.${i}.name" value="${esc(c.name)}"/></td><td><input class="control" data-bind="clinics.${i}.fee" value="${esc(c.fee)}"/></td><td><input class="control" data-bind="clinics.${i}.slots" value="${esc(c.slots)}"/></td><td><button type="button" class="switch${c.on ? " on" : ""}" data-act="toggle" data-path="clinics.${i}.on" aria-label="开放"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="clinics" data-id="${c.id}">删除</button></td></tr>`).join("")}</tbody></table></div>`;
    return block("门诊点", `<p class="sub">医生端门诊预约使用这些出诊点。患者到诊、取消和未就诊由医生在手机上处理。</p><div class="toolbar"><button type="button" class="btn btn-primary" data-act="clinic-new">新增门诊点</button></div>${spots}`);
  }
  function pageFinance() {
    const b = S.bank || {};
    const doctorOf = (row) => esc((row && row.doctor) || (S.doc && S.doc.name) || "");
    const cardPending = b.status === "待审核" || b.status === "审核中";
    const wf = S.wdFilter || "全部";
    const wdRows = S.withdraws.filter((w) => wf === "全部" || w.status === wf);
    const withdraws = `<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>医生</th><th class="num">金额</th><th>收款卡</th><th>状态</th><th>驳回原因</th><th class="ops">操作</th></tr></thead><tbody>${wdRows.map((w) => `<tr><td>${esc(w.time)}</td><td>${doctorOf(w)}</td><td class="num">¥${w.amount}</td><td>${esc(w.card)}</td><td>${tag(w.status)}</td><td>${esc(w.reason || "")}</td><td class="ops">${w.status === "待审核" ? `<button type="button" class="btn btn-text" data-act="wd-handle" data-id="${w.id}">办理</button>` : ""}</td></tr>`).join("") || `<tr><td class="empty" colspan="7">没有提现申请</td></tr>`}</tbody></table></div>`;
    const card = `<div class="table-wrap"><table class="table"><thead><tr><th>医生</th><th>开户名</th><th>银行</th><th>卡号</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody><tr><td>${doctorOf(b)}</td><td>${esc(b.name || "")}</td><td>${esc(b.bank || "")}</td><td>${esc(b.no || "")}</td><td>${tag(b.status || "")}</td><td class="ops">${cardPending ? `<button type="button" class="btn btn-text" data-act="bank-handle">办理</button>` : ""}</td></tr></tbody></table></div>`;
    return block("提现审核", `<p class="sub">当前接入医生可提现 ¥${S.wallet}。医生发起提现后在这里打款或驳回。流水由医生在绩效里自己看。</p>${statusTabs([["全部", "全部"], ["待审核", "待审核"], ["已打款", "已打款"], ["已驳回", "已驳回"]], wf, "wd-filter")}${withdraws}${pager(wdRows.length)}`) + block("收款卡", `<p class="sub">医生提交的收款卡在这里审核。开户名和卡号由医生自己填。</p>${card}`) + block("可选银行", `<p class="sub">医生更换收款卡时从这里选。</p>${editor("banks", "新增银行")}`);
  }
  function pageBroker() {
    const b = S.broker || {};
    const doctorOf = (row) => esc((row && row.doctor) || (S.doc && S.doc.name) || "");
    const now = `<div class="table-wrap"><table class="table"><thead><tr><th>医生</th><th>姓名</th><th>手机</th><th>状态</th></tr></thead><tbody><tr><td>${doctorOf(b)}</td><td>${esc(b.name || "未绑定")}</td><td>${esc(b.phone || "")}</td><td>${tag(b.status || "未绑定")}</td></tr></tbody></table></div>`;
    const bf = S.brokerFilter || "全部";
    const brokerRows = S.brokerQueue.filter((x) => bf === "全部" || x.status === bf);
    const queue = `${statusTabs([["全部", "全部"], ["待审核", "待审核"], ["已通过", "已通过"], ["已拒绝", "已拒绝"]], bf, "broker-filter")}<div class="table-wrap"><table class="table"><thead><tr><th>医生</th><th>姓名</th><th>手机</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${brokerRows.map((x) => `<tr><td>${doctorOf(x)}</td><td>${esc(x.name)}</td><td>${esc(x.phone)}</td><td>${tag(x.status)}</td><td class="ops">${x.status === "待审核" ? `<button type="button" class="btn btn-text" data-act="broker-handle" data-id="${x.id}">办理</button>` : ""}</td></tr>`).join("") || `<tr><td class="empty" colspan="5">暂无数据</td></tr>`}</tbody></table></div>${pager(brokerRows.length)}`;
    return `<div class="pair">${block("当前绑定", `<p class="sub">医生在工作室设置里提交申请，也可以自己解绑。这里只审核新的申请。</p>${now}`)}${block("新的绑定申请", queue)}</div>`;
  }
  function pageClone() {
    const rows = `<div class="table-wrap"><table class="table"><thead><tr><th>能力</th><th>说明</th><th>推荐</th><th class="ops">操作</th></tr></thead><tbody>${S.abilities.map((a, i) => `<tr><td><input class="control" data-bind="abilities.${i}.name" value="${esc(a.name)}"/></td><td><input class="control" data-bind="abilities.${i}.brief" value="${esc(a.brief)}"/></td><td><button type="button" class="switch${a.on ? " on" : ""}" data-act="toggle" data-path="abilities.${i}.on" aria-label="推荐"></button></td><td class="ops"><button type="button" class="btn btn-text" data-act="del-id" data-list="abilities" data-id="${a.id}">删除</button></td></tr>`).join("")}</tbody></table></div>`;
    return saveBar() + `<div class="pair">${block("平台开关", `<p class="sub">关闭后，医生端不再出现数字分身。辅助回复和自动接单由医生自己开关。</p>${swRow("开放数字分身", "", "cloneOn")}`)}${block("推荐诊疗能力", `<p class="sub">医生开启新能力时，从这里已打开的能力里选。</p><div class="toolbar"><button type="button" class="btn btn-primary" data-act="ability-new">新增能力</button></div>${rows}`)}</div>`;
  }
  function pageReason() {
    const tf = S.talkFilter || "全部";
    const complaintRows = S.complaints.filter((c) => tf === "全部" || c.status === tf);
    const feedbackRows = S.feedbacks.filter((f) => tf === "全部" || f.status === tf);
    const complaints = `${statusTabs([["全部", "全部"], ["待处理", "待处理"], ["已处理", "已处理"]], tf, "talk-filter")}<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>患者</th><th>原因</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${complaintRows.map((c) => `<tr><td>${esc(c.time)}</td><td>${esc(c.patient)}</td><td>${esc(c.reason)}</td><td>${tag(c.status)}</td><td class="ops">${c.status === "待处理" ? `<button type="button" class="btn btn-text" data-act="talk-handle" data-id="${c.id}" data-list="complaints">办理</button>` : ""}</td></tr>`).join("") || `<tr><td class="empty" colspan="5">暂无数据</td></tr>`}</tbody></table></div>${pager(complaintRows.length)}`;
    const feedbacks = `<div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>内容</th><th>状态</th><th class="ops">操作</th></tr></thead><tbody>${feedbackRows.map((f) => `<tr><td>${esc(f.time)}</td><td>${esc(f.text)}</td><td>${tag(f.status)}</td><td class="ops">${f.status === "待处理" ? `<button type="button" class="btn btn-text" data-act="talk-handle" data-id="${f.id}" data-list="feedbacks">办理</button>` : ""}</td></tr>`).join("") || `<tr><td class="empty" colspan="4">暂无数据</td></tr>`}</tbody></table></div>${pager(feedbackRows.length)}`;
    return `<div class="pair">${block("退诊原因", `<p class="sub">结束问诊时的退诊弹框。最后保留「其他」，医生可以自己写。</p>${editor("cancelReasons", "新增原因")}`)}${block("投诉原因", editor("complainReasons", "新增原因"))}</div>` + block("投诉记录", complaints) + block("医生反馈", feedbacks);
  }
  function pageAgree(kind, title) {
    const list = (S.agreements && Array.isArray(S.agreements[kind])) ? S.agreements[kind] : [];
    const q = (S.listQ || "").trim();
    const rows = list.map((r, i) => ({ r, i })).filter(({ r }) => !q || (r.title + " " + r.body).indexOf(q) >= 0);
    const table = `<div class="table-wrap"><table class="table"><thead><tr><th>标题</th><th>正文</th><th class="ops">操作</th></tr></thead><tbody>${rows.map(({ r }) => `<tr><td>${esc(r.title)}</td><td>${esc(r.body)}</td><td class="ops"><button type="button" class="btn btn-text" data-act="agree-edit" data-k="${kind}" data-id="${esc(r.id)}">编辑</button><button type="button" class="btn btn-text" data-act="agree-del" data-k="${kind}" data-id="${esc(r.id)}">删除</button></td></tr>`).join("") || `<tr><td class="empty" colspan="3">还没有条款</td></tr>`}</tbody></table></div>`;
    return block(title, `<p class="sub">医生端「关于」按这里的顺序展示。改完即下发。</p>${queryBar("listQ", "搜索标题或正文")}<div class="toolbar"><button type="button" class="btn btn-primary" data-act="agree-new" data-k="${kind}">新增</button></div>${table}${pager(rows.length)}`);
  }
  const FNS = {
    home: pageHome, doctor: pageDoctor, studio: pageStudio,
    rxrule: pageRx, tools: pageTools, pharmacy: pagePharmacy, herb: pageHerb, dosage: pageDosage,
    west: pageWest, exam: pageExam, goods: pageGoods, form: pageForm, follow: pageFollow, protocol: pageProtocol,
    classic: pageClassic, notice: pageNotice, campaign: pageCampaign, order: pageOrder,
    pharmacist: pagePharmacist, clinic: pageClinic, finance: pageFinance,
    broker: pageBroker, clone: pageClone, reason: pageReason,
    "agree-user": function () { return pageAgree("user", "用户协议"); },
    "agree-privacy": function () { return pageAgree("privacy", "隐私政策"); },
    "agree-cert": function () { return pageAgree("cert", "数字证书服务协议"); }
  };

  function render() {
    const active = document.activeElement;
    const bind = active && active.dataset ? active.dataset.bind : "";
    const caret = active && typeof active.selectionStart === "number" ? active.selectionStart : null;
    const name = route();
    if (name !== "login" && !S.auth) {
      if ((location.hash || "") !== "#/login") { location.hash = "#/login"; return; }
      app.innerHTML = pageLogin();
      return;
    }
    if (name === "login") { app.innerHTML = pageLogin(); restore(bind, caret); return; }
    if (name === "cert") { location.hash = "#/doctor"; return; }
    if (name === "org" || name === "system" || name === "inquiry") { location.hash = "#/home"; return; }
    touchTab(name);
    const meta = META[name] || META.home;
    const fn = FNS[name] || pageHome;
    let html = "";
    try { html = fn(); } catch (err) { html = `<section class="card pad"><h2>页面没有打开</h2><p>${esc(err && err.message)}</p></section>`; }
    app.innerHTML = shell(meta[0], meta[1], html);
    const currentTab = app.querySelector(".page-tab.on");
    if (currentTab && currentTab.scrollIntoView) currentTab.scrollIntoView({ inline: "nearest", block: "nearest" });
    restore(bind, caret);
  }
  function restore(bind, caret) {
    if (!bind) return;
    const el = app.querySelector('[data-bind="' + (window.CSS && CSS.escape ? CSS.escape(bind) : bind) + '"]');
    if (!el) return;
    el.focus();
    try { if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret); } catch (e) {}
  }
  function applyBind(el) {
    const num = el.dataset.type === "num";
    let value = el.type === "checkbox" ? el.checked : el.value;
    if (num) value = Number(value);
    if (el.dataset.bind === "formsTpl" || String(el.dataset.bind || "").indexOf("questionText") >= 0) {
      const parts = el.dataset.bind.split(".");
      const item = S.formsTpl[Number(parts[1])];
      if (item && parts[2] === "questionText") {
        item.questions = String(el.value).split(/\n/).map((s) => s.trim()).filter(Boolean);
        item.questionText = el.value;
        return;
      }
    }
    setPath(el.dataset.bind, value);
    if (String(el.dataset.bind || "").indexOf("me.") === 0) saveMe();
  }
  function findId(list, id) { return (S[list] || []).find((x) => x.id === id); }

  document.body.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (S.userMenu && !e.target.closest(".user-btn")) {
      S.userMenu = false;
      if (!t) { render(); return; }
    }
    if (!t) return;
    const act = t.dataset.act;
    const id = t.dataset.id;
    if (act !== "mask" && window.ZSLoop) {
      const dump = ZSLoop.read();
      if (dump && dump.ver === 1 && (dump.rev || 0) !== (S._rev || 0)) {
        LISTS.forEach((k) => { if (Array.isArray(dump[k])) S[k] = ZSLoop.mergeById(S[k], dump[k]); });
        if (!S.modal) {
          Object.keys(dump).forEach((k) => { if (k !== "ver" && k !== "rev" && k in S && !SKIP[k]) S[k] = dump[k]; });
        }
        S._rev = dump.rev || 0;
      }
    }
    if (act === "mask") { if (e.target.classList.contains("modal-mask")) { S.modal = null; render(); } return; }
    if (act === "close") { S.modal = null; render(); return; }
    if (act === "send-code") { if (codeLeft > 0) return; S.login.sent = true; armCodeWait(); toast("验证码仅作演示"); return; }
    if (act === "login-ok") {
      if (!S.login.agree) return;
      const phone = (S.login.phone || "").trim();
      if (phone) S.me.phone = phone;
      if (!(S.me.name || "").trim()) S.me.name = "管理员";
      saveMe();
      S.auth = true;
      sessionStorage.setItem("zs-admin", "1");
      go("#/home");
      return;
    }
    if (act === "user-menu") { S.userMenu = !S.userMenu; render(); return; }
    if (act === "roster-page") {
      const n = Number(t.dataset.v);
      if (!n || n < 1 || t.disabled) return;
      S.rosterPage = n;
      render();
      const roster = document.getElementById("doctor-roster");
      if (roster && roster.closest("section")) roster.closest("section").scrollIntoView({ block: "nearest" });
      return;
    }
    if (act === "user-filter") {
      const v = t.dataset.v || "全部";
      S.userFilter = S.userFilter === v ? "全部" : v;
      S.rosterPage = 1;
      render();
      const roster = document.getElementById("doctor-roster");
      if (roster) roster.scrollIntoView({ block: "nearest" });
      return;
    }
    if (act === "nav-fold") {
      if (!S.navFold) S.navFold = {};
      S.navFold[t.dataset.k] = !S.navFold[t.dataset.k];
      render();
      return;
    }
    if (act === "tab-close") {
      if (!Array.isArray(S.tabs)) S.tabs = [];
      const i = S.tabs.indexOf(id);
      if (i < 0) return;
      S.tabs.splice(i, 1);
      rememberTabs();
      if (route() !== id) { render(); return; }
      const next = S.tabs[i] || S.tabs[i - 1] || "home";
      if (S.tabs.indexOf(next) < 0) S.tabs.push(next);
      rememberTabs();
      if ((location.hash || "") === "#/" + next) render();
      else go("#/" + next);
      return;
    }
    if (act === "logout") { S.userMenu = false; S.auth = false; sessionStorage.removeItem("zs-admin"); go("#/login"); return; }
    if (act === "reset-demo") { localStorage.removeItem(KEY); const auth = S.auth; S = baseState(); S.auth = auth; toast("已恢复示例数据"); return; }
    if (act === "toggle") { setPath(t.dataset.path, !getPath(t.dataset.path)); done(); return; }
    if (act === "arr-toggle") {
      e.preventDefault();
      const arr = getPath(t.dataset.path);
      const v = t.dataset.v;
      const n = arr.indexOf(v);
      if (n >= 0) arr.splice(n, 1); else arr.push(v);
      done();
      return;
    }
    if (act === "push-str") {
      const el = document.getElementById(t.dataset.box);
      const v = el ? el.value.trim() : "";
      if (!v) { toast("请先填写内容"); return; }
      if (!Array.isArray(getPath(t.dataset.list))) setPath(t.dataset.list, []);
      const arr = getPath(t.dataset.list);
      if (arr.indexOf(v) < 0) arr.push(v);
      done("已添加");
      return;
    }
    if (act === "splice") {
      const arr = getPath(t.dataset.list);
      if (Array.isArray(arr)) arr.splice(Number(t.dataset.i), 1);
      if (t.dataset.list === "dosage") S.doseEdit = -1;
      done("已删除");
      return;
    }
    if (act === "dose-edit") {
      S.doseEdit = Number(t.dataset.i);
      render();
      const el = document.querySelector('[data-bind="dosage.' + S.doseEdit + '.name"]');
      if (el) { el.focus(); el.select(); }
      return;
    }
    if (act === "dose-edit-done") {
      const input = document.querySelector('[data-bind="dosage.' + S.doseEdit + '.name"]');
      if (input) applyBind(input);
      const row = S.dosage[S.doseEdit];
      if (row && !(row.name || "").trim()) { toast("请填写剂型"); return; }
      S.doseEdit = -1;
      save();
      render();
      return;
    }
    if (act === "move") {
      const arr = getPath(t.dataset.list);
      const i = Number(t.dataset.i);
      const j = i + Number(t.dataset.v);
      if (!Array.isArray(arr) || j < 0 || j >= arr.length) return;
      const item = arr.splice(i, 1)[0];
      arr.splice(j, 0, item);
      done();
      return;
    }
    if (act === "del-id") {
      const list = S[t.dataset.list];
      const idx = list.findIndex((x) => x.id === id);
      if (idx >= 0) list.splice(idx, 1);
      done("已删除");
      return;
    }
    if (act === "status") {
      const item = findId(t.dataset.list, id);
      if (item) {
        item.status = t.dataset.v;
        if (t.dataset.kpay && item.pay != null) item.pay = "已支付";
      }
      done("状态已更新");
      return;
    }
    if (act === "cert-pass") {
      const missing = [["idCard", "身份证件"], ["license", "执业医师证"], ["qual", "医师资格证"], ["sign", "电子签名"], ["title", "职称证明"]].filter(([k]) => S.certNeed[k] && !S.certs[k]);
      if (missing.length) { toast("还有必填证照未上传：" + missing.map((x) => x[1]).join("、")); return; }
      S.doc.cert = "已通过";
      done("证照已通过，医生端可以接诊");
      return;
    }
    if (act === "cert-reject") {
      const noteEl = document.querySelector('[data-bind="certNote"]');
      if (noteEl) S.certNote = noteEl.value;
      if (!(S.certNote || "").trim()) { toast("请先写退回说明，医生端会看到"); return; }
      S.doc.cert = "已退回";
      S.certs = { idCard: false, license: false, qual: false, sign: false, title: false };
      done("已退回，需要重新上传");
      return;
    }
    if (act === "cert-file") { S.certs[t.dataset.k] = !S.certs[t.dataset.k]; done(); return; }
    if (act === "doc-filter") { S.docFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "cert-filter") { S.certFilter = t.dataset.v || "审核中"; render(); return; }
    if (act === "org-filter") { S.orgFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "rx-filter") { S.rxFilter = t.dataset.v || "待审方"; render(); return; }
    if (act === "clinic-filter") { S.clinicFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "wd-filter") { S.wdFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "broker-filter") { S.brokerFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "talk-filter") { S.talkFilter = t.dataset.v || "全部"; render(); return; }
    if (act === "bank-handle") {
      const b = S.bank || {};
      openModal("审核收款卡", facts([["医生", (S.doc && S.doc.name) || ""], ["开户名", b.name || ""], ["银行", b.bank || ""], ["卡号", b.no || ""]]), cancelBtn() + `<button type="button" class="btn btn-danger" data-act="bank-status" data-v="已退回">退回</button><button type="button" class="btn btn-primary" data-act="bank-status" data-v="已通过">通过</button>`);
      return;
    }
    if (act === "doc-pick") { S.docPick = S.docPick === id ? "" : id; render(); return; }
    if (act === "doc-enable") {
      const d = (S.doctors || []).find((x) => x.id === id);
      if (!d) return;
      d.enabled = d.enabled === false;
      done(d.enabled === false ? "已停用" : "已启用");
      return;
    }
    if (act === "doc-cert") {
      const d = (S.doctors || []).find((x) => x.id === id);
      if (!d) return;
      const v = t.dataset.v;
      if (id === "self" && v === "已通过") {
        const missing = [["idCard", "身份证件"], ["license", "执业医师证"], ["qual", "医师资格证"], ["sign", "电子签名"], ["title", "职称证明"]].filter(([k]) => S.certNeed[k] && !S.certs[k]);
        if (missing.length) { toast("还有必填证照未上传：" + missing.map((x) => x[1]).join("、")); return; }
      }
      if (id === "self" && v === "已退回") {
        const noteEl = document.querySelector('[data-bind="certNote"]');
        if (noteEl) S.certNote = noteEl.value;
        if (!(S.certNote || "").trim()) { toast("请先写退回说明，医生端会看到"); return; }
        S.certs = { idCard: false, license: false, qual: false, sign: false, title: false };
      }
      d.cert = v;
      if (id === "self" && S.doc) S.doc.cert = v;
      done(v === "已通过" ? "证照已通过" : "已退回");
      return;
    }
    if (act === "plan-new") { S.plans.unshift({ id: "tp" + Date.now(), name: "新诊疗方案", items: "待补充", scope: "通用" }); done("已新建方案"); return; }
    if (act === "ph-new") {
      const nid = "ph" + Date.now();
      S.pharmacies.push({ id: nid, name: "新药房", place: "待填写", region: "", from: "", ship: "顺丰", status: "暂停接单", decoct: true, decoctFee: 2, realName: false, price: 1, forms: ["中药饮片"], minBag: 1, cutSlice: "15:00", cutDecoct: "15:00", pack: true, flash: false, missing: [], areas: [], missingText: "", areasText: "" });
      S.phId = nid;
      done("已新增药房");
      return;
    }
    if (act === "ph-del") {
      if (S.pharmacies.length < 2) { toast("至少保留一家药房"); return; }
      S.pharmacies = S.pharmacies.filter((p) => p.id !== id);
      S.phId = S.pharmacies[0].id;
      done("药房已删除");
      return;
    }
    if (act === "ph-open") { S.phId = id; render(); return; }
    if (act === "org-new") {
      S.orgs.push({ id: "org" + Date.now(), name: "新机构", city: "", section: "中医科", status: "审核中", open: false });
      done("已新增，状态是审核中");
      return;
    }
    if (act === "clinic-new") {
      S.clinics.push({ id: "cl" + Date.now(), name: "新门诊", fee: "以医院公示费用为准", slots: "上午、下午", on: false });
      done("已新增门诊点，默认不开放预约");
      return;
    }
    if (act === "herb-new") {
      openModal("新增药材", `<label class="sub">名称</label><input class="control" id="h-name"/><label class="sub">元/克</label><input class="control" id="h-price" value="0.3"/><label class="sub">上限，0 为不限</label><input class="control" id="h-limit" value="0"/><label class="sub">默认煎法</label><input class="control" id="h-decoct" placeholder="可空"/>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-primary" data-act="herb-save">保存</button>`);
      return;
    }
    if (act === "herb-save") {
      const name = (document.getElementById("h-name").value || "").trim();
      if (!name) { toast("请填写药材名"); return; }
      S.catalog.push({ name: name, price: Number(document.getElementById("h-price").value) || 0, limit: Number(document.getElementById("h-limit").value) || 0, decoct: (document.getElementById("h-decoct").value || "").trim(), on: true });
      S.modal = null;
      done("药材已加入目录");
      return;
    }
    if (act === "dose-add") {
      const name = (document.getElementById("add-dose").value || "").trim();
      if (!name) { toast("请填写剂型"); return; }
      if (!S.dosage.some((d) => d.name === name)) S.dosage.push({ name: name, on: true });
      done("剂型已添加");
      return;
    }
    if (act === "west-new") { S.west.push({ name: "新药品", spec: "规格待填", usage: "用法待填", on: true }); done("已加一条西药"); return; }
    if (act === "exam-new") { S.exams.push({ name: "新检查", price: 48, share: Number(S.splitExam) || 20, on: true }); done("已加检查项目"); return; }
    if (act === "goods-new") { S.goods.push({ id: "g" + Date.now(), name: "新商品", spec: "规格待填", price: 0, on: true }); done("已加商品"); return; }
    if (act === "form-new") { S.formsTpl.unshift({ id: "f" + Date.now(), name: "新问诊单", questions: ["请描述主要不适"], questionText: "请描述主要不适" }); done("已新建问诊单"); return; }
    if (act === "protocol-new") { S.protocols.unshift({ id: "m" + Date.now(), name: "新协定方", group: "未分组", idea: "", fit: "请补充适合人群", form: "膏方", on: false }); done("已新增，默认下架"); return; }
    if (act === "classic-new") { S.classicItems.unshift({ id: "c" + Date.now(), type: "条目", name: "新条目", brief: "请补充说明" }); done("已新增条目"); return; }
    if (act === "tongue-new") { S.tongue.push({ id: "tg" + Date.now(), era: "现代舌诊", group: "新分类", items: "" }); done("已新增分类"); return; }
    if (act === "convert-new") { S.convert.push({ id: "cv" + Date.now(), name: "新单位", gram: 1 }); done("已新增换算"); return; }
    if (act === "campaign-new") {
      S.campaigns.push({ id: "mk" + Date.now(), name: "新活动", kind: "专题活动", start: "2026-12-10", end: "2026-12-31", body: "请补充活动说明", on: false });
      done("已新增活动，默认不展示");
      return;
    }
    if (act === "agree-new" || act === "agree-edit") {
      const kind = t.dataset.k;
      const list = (S.agreements && S.agreements[kind]) || [];
      const row = act === "agree-edit" ? list.find((x) => x.id === id) : null;
      if (act === "agree-edit" && !row) return;
      const name = kind === "user" ? "用户协议" : kind === "privacy" ? "隐私政策" : "数字证书服务协议";
      openModal((act === "agree-edit" ? "编辑" : "新增") + name, `<label class="sub">标题</label><input class="control" id="ag-title" value="${esc(row ? row.title : "")}"/><label class="sub">正文</label><textarea class="control" id="ag-body">${esc(row ? row.body : "")}</textarea>`, cancelBtn() + `<button type="button" class="btn btn-primary" data-act="agree-save" data-k="${kind}"${row ? ` data-id="${esc(row.id)}"` : ""}>保存</button>`);
      return;
    }
    if (act === "agree-save") {
      const title = (document.getElementById("ag-title").value || "").trim();
      const body = (document.getElementById("ag-body").value || "").trim();
      if (!title || !body) { toast("请填写标题和正文"); return; }
      const kind = t.dataset.k;
      if (!S.agreements) S.agreements = {};
      if (!Array.isArray(S.agreements[kind])) S.agreements[kind] = [];
      const row = id ? S.agreements[kind].find((x) => x.id === id) : null;
      if (row) { row.title = title; row.body = body; }
      else S.agreements[kind].push({ id: kind + Date.now(), title: title, body: body });
      done(row ? "已保存" : "已新增");
      return;
    }
    if (act === "agree-del") {
      const list = S.agreements && S.agreements[t.dataset.k];
      const idx = Array.isArray(list) ? list.findIndex((x) => x.id === id) : -1;
      if (idx >= 0) list.splice(idx, 1);
      done("已删除");
      return;
    }
    if (act === "notice-new") {
      openModal("发公告", `<label class="sub">标题</label><input class="control" id="n-title"/><label class="sub">正文</label><textarea class="control" id="n-body"></textarea>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-primary" data-act="notice-save">发布</button>`);
      return;
    }
    if (act === "notice-save") {
      const title = (document.getElementById("n-title").value || "").trim();
      const body = (document.getElementById("n-body").value || "").trim();
      if (!title || !body) { toast("标题和正文都要填"); return; }
      S.notices.unshift({ id: "n" + Date.now(), kind: "平台公告", title: title, body: body, time: "刚刚", read: false });
      S.modal = null;
      done("公告已发到医生通知");
      return;
    }
    if (act === "article-toggle") { const a = S.articles.find((x) => x.id === id); if (a) a.status = a.status === "已发布" ? "草稿" : "已发布"; done(a && a.status === "已发布" ? "已发布" : "已下架"); return; }
    if (act === "case-toggle") { const c = S.cases.find((x) => x.id === id); if (c) c.status = c.status === "展示中" ? "已隐藏" : "展示中"; done(); return; }
    if (act === "order-kind") { S.orderKind = t.dataset.k; render(); return; }
    if (act === "order-status") { S.orderStatus = t.dataset.k; render(); return; }
    if (act === "query") {
      document.querySelectorAll(".query [data-bind]").forEach((el) => applyBind(el));
      render();
      return;
    }
    if (act === "query-reset") {
      String(t.dataset.k || "").split(",").forEach((k) => { if (k) setPath(k, ""); });
      if (String(t.dataset.k || "").indexOf("orderQ") >= 0) { S.orderStatus = "全部"; S.orderKind = "全部"; }
      if (t.dataset.k === "docQ") S.docFilter = "全部";
      render();
      return;
    }
    if (act === "save-now") { toast("已保存"); return; }
    if (act === "order-handle") {
      const o = findId("orders", id);
      if (!o) return;
      const body = facts([["单号", o.no], ["医生", o.doctor || (S.doc && S.doc.name) || ""], ["患者", o.patient], ["类型", o.kind], ["金额", "¥" + o.amount], ["状态", o.status], ["支付", o.pay || ""], ["时间", o.time || ""]]);
      let extra = "";
      let foot = cancelBtn();
      if (o.status === "待支付") foot += `<button type="button" class="btn btn-primary" data-act="pay-order" data-id="${id}">确认支付</button>`;
      else if (o.status === "待划价") {
        extra = `<label class="sub">药费</label><input class="control" id="price-amt" value="128"/>`;
        foot += `<button type="button" class="btn btn-primary" data-act="price-yes" data-id="${id}">确认划价</button>`;
      } else if (o.status === "待审方") {
        const has = (S.prescriptions || []).some((x) => x.status === "待审方" && x.patient === o.patient);
        if (has) foot += `<a class="btn btn-primary" href="#/pharmacist">去审方</a>`;
        else foot += `<button type="button" class="btn btn-danger" data-act="order-reject" data-id="${id}">驳回</button><button type="button" class="btn btn-primary" data-act="order-pass" data-id="${id}">通过</button>`;
      } else if (o.status === "待发货") foot += `<button type="button" class="btn btn-primary" data-act="status" data-list="orders" data-id="${id}" data-v="已发货">标记发货</button>`;
      else if (o.status === "已发货") foot += `<button type="button" class="btn btn-primary" data-act="status" data-list="orders" data-id="${id}" data-v="已签收">标记签收</button>`;
      openModal("办理订单", body + extra, foot);
      return;
    }
    if (act === "doc-handle") {
      const d = platformDoctors().find((x) => x.id === id);
      if (!d) return;
      const note = id === "self" ? `<label class="sub">退回说明</label><textarea class="control" data-bind="certNote">${esc(S.certNote || "")}</textarea>` : "";
      const pass = `<button type="button" class="btn btn-primary" data-act="doc-cert" data-id="${id}" data-v="已通过">通过</button>`;
      const back = d.cert === "审核中" ? `<button type="button" class="btn btn-danger" data-act="doc-cert" data-id="${id}" data-v="已退回">退回</button>` : "";
      openModal("办理证照", facts([["医生", d.name], ["职称", d.title || ""], ["机构", d.org || ""], ["地区", d.region || ""]]) + note, cancelBtn() + back + pass);
      return;
    }
    if (act === "doc-enable-ask") {
      const raw = (S.doctors || []).find((x) => x.id === id);
      if (!raw) return;
      const off = raw.enabled !== false;
      openModal(off ? "停用账号" : "启用账号", `<p>${esc(raw.name)} ${off ? "停用后账号保留，认证记录还在。" : "启用后恢复这个账号。"}</p>`, cancelBtn() + `<button type="button" class="btn btn-primary" data-act="doc-enable" data-id="${id}">确认</button>`);
      return;
    }
    if (act === "org-handle") {
      const o = findId("orgs", id);
      if (!o) return;
      openModal("审核机构", facts([["机构", o.name], ["城市", o.city || ""], ["科室", o.section || ""], ["资质", o.status]]), cancelBtn() + `<button type="button" class="btn btn-danger" data-act="status" data-list="orgs" data-id="${id}" data-v="未通过">退回</button><button type="button" class="btn btn-primary" data-act="status" data-list="orgs" data-id="${id}" data-v="已通过">通过</button>`);
      return;
    }
    if (act === "wd-handle") {
      const w = findId("withdraws", id);
      if (!w) return;
      openModal("办理提现", facts([["医生", (S.doc && S.doc.name) || ""], ["金额", "¥" + w.amount], ["收款卡", w.card || ""], ["时间", w.time || ""]]) + `<label class="sub">驳回原因</label><textarea class="control" id="wd-why" placeholder="驳回时填写，医生端会看到"></textarea>`, cancelBtn() + `<button type="button" class="btn btn-danger" data-act="withdraw-no-yes" data-id="${id}">驳回</button><button type="button" class="btn btn-primary" data-act="withdraw-pass" data-id="${id}">确认打款</button>`);
      return;
    }
    if (act === "broker-handle") {
      const b = findId("brokerQueue", id);
      if (!b) return;
      openModal("审核经纪人", facts([["医生", (S.doc && S.doc.name) || ""], ["姓名", b.name], ["手机", b.phone]]), cancelBtn() + `<button type="button" class="btn btn-danger" data-act="status" data-list="brokerQueue" data-id="${id}" data-v="已拒绝">拒绝</button><button type="button" class="btn btn-primary" data-act="broker-pass" data-id="${id}">通过</button>`);
      return;
    }
    if (act === "talk-handle") {
      const list = t.dataset.list;
      const item = findId(list, id);
      if (!item) return;
      const body = list === "complaints" ? facts([["患者", item.patient], ["原因", item.reason], ["时间", item.time || ""]]) : facts([["内容", item.text], ["时间", item.time || ""]]);
      openModal(list === "complaints" ? "办理投诉" : "办理反馈", body, cancelBtn() + `<button type="button" class="btn btn-primary" data-act="status" data-list="${list}" data-id="${id}" data-v="已处理">处理完</button>`);
      return;
    }
    if (act === "order-detail") {
      const o = findId("orders", id);
      if (!o) return;
      const rows = [["单号", o.no], ["患者", o.patient], ["类型", o.kind], ["金额", "¥" + o.amount], ["状态", o.status], ["支付", o.pay || ""], ["时间", o.time || ""], ["签收", o.signed || ""], ["驳回", o.reject || ""]];
      openModal("订单详情", rows.filter((r) => r[1]).map((r) => `<div class="kv"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join(""));
      return;
    }
    if (act === "pay-order") {
      const o = findId("orders", id);
      if (!o) return;
      o.pay = "已支付";
      if (String(o.kind).includes("问诊")) o.status = "问诊中";
      else if (S.reviewOn) o.status = "待审方";
      else o.status = "待发货";
      done(o.status === "问诊中" ? "已支付，问诊开始" : o.status === "待审方" ? "已支付，去审方" : "已支付，可以发货");
      return;
    }
    if (act === "price-ask") {
      openModal("完成划价", `<p class="sub">填好药费后，订单变为待支付。确认支付后再进入审方或发货。</p><label class="sub">药费</label><input class="control" id="price-amt" value="128"/>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-primary" data-act="price-yes" data-id="${id}">确认</button>`);
      return;
    }
    if (act === "price-yes") {
      const o = findId("orders", id);
      const amt = Number((document.getElementById("price-amt") || {}).value);
      if (!amt || amt <= 0) { toast("请填写大于 0 的药费"); return; }
      if (o) { o.amount = amt; o.status = "待支付"; o.pay = "待支付"; }
      S.modal = null;
      done("已划价，等待确认支付");
      return;
    }
    if (act === "pharm-pass") {
      const x = findId("prescriptions", id);
      if (x) {
        x.status = "已通过";
        const o = S.orders.find((i) => i.patient === x.patient && i.status === "待审方");
        if (o) o.status = "待发货";
      }
      done("审方已通过");
      return;
    }
    if (act === "order-pass") {
      const o = findId("orders", id);
      if (o) o.status = "待发货";
      done("审方通过，可以发货");
      return;
    }
    if (act === "order-reject") {
      const picks = (S.rejectTpls || []).map((r) => `<button type="button" class="chip" data-act="rej-fill" data-v="${esc(r)}">${esc(r)}</button>`).join("");
      openModal("驳回订单", `<p class="sub">点一条原因，或自己写。</p><div class="row">${picks}</div><textarea class="control" id="rej" placeholder="驳回原因"></textarea>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-danger" data-act="order-reject-yes" data-id="${id}">驳回</button>`);
      return;
    }
    if (act === "order-reject-yes") {
      const reason = ((document.getElementById("rej") || {}).value || "").trim();
      if (!reason) { toast("请填写驳回原因"); return; }
      const o = findId("orders", id);
      if (o) { o.status = "已驳回"; o.reject = reason; }
      S.modal = null;
      done("订单已驳回");
      return;
    }
    if (act === "rej-fill") {
      const el = document.getElementById("rej");
      if (el) el.value = t.dataset.v || "";
      return;
    }
    if (act === "pharm-reject") {
      const picks = (S.rejectTpls || []).map((r) => `<button type="button" class="chip" data-act="rej-fill" data-v="${esc(r)}">${esc(r)}</button>`).join("");
      openModal("办理审方", `<p class="sub">核对处方后驳回。点一条原因，或自己写。医生端和对应订单都会看到。通过由医生在诊疗工具里点。</p><div class="row">${picks}</div><textarea class="control" id="rej" placeholder="驳回原因"></textarea>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-danger" data-act="pharm-reject-yes" data-id="${id}">驳回</button>`);
      return;
    }
    if (act === "pharm-reject-yes") {
      const reason = ((document.getElementById("rej") || {}).value || "").trim();
      if (!reason) { toast("请填写驳回原因"); return; }
      const x = findId("prescriptions", id);
      if (x) {
        x.status = "已驳回";
        x.reject = reason;
        const o = S.orders.find((i) => i.patient === x.patient && i.status === "待审方");
        if (o) o.status = "已驳回";
      }
      S.modal = null;
      done("已驳回，订单改为已驳回");
      return;
    }
    if (act === "report-new") {
      openModal("登记检验报告", `<label class="sub">患者</label><input class="control" id="rp-who" placeholder="患者姓名"/><label class="sub">项目</label><input class="control" id="rp-name" placeholder="例如 肝功能"/><label class="sub">摘要</label><textarea class="control" id="rp-sum" placeholder="检验摘要，不含解读"></textarea>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-primary" data-act="report-save">登记</button>`);
      return;
    }
    if (act === "report-save") {
      const who = ((document.getElementById("rp-who") || {}).value || "").trim();
      const name = ((document.getElementById("rp-name") || {}).value || "").trim();
      const summary = ((document.getElementById("rp-sum") || {}).value || "").trim();
      if (!who || !name || !summary) { toast("患者、项目和摘要都要填"); return; }
      S.reports.unshift({ id: "rp" + Date.now(), patient: who, name: name, time: "刚刚", status: "待解读", summary: summary, note: "" });
      S.modal = null;
      done("已交给医生解读");
      return;
    }
    if (act === "gene-new") {
      openModal("登记基因检测", `<label class="sub">患者</label><input class="control" id="ge-who" placeholder="患者姓名"/><label class="sub">项目</label><input class="control" id="ge-name" value="药物基因组"/>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-primary" data-act="gene-save">登记</button>`);
      return;
    }
    if (act === "gene-save") {
      const who = ((document.getElementById("ge-who") || {}).value || "").trim();
      const name = ((document.getElementById("ge-name") || {}).value || "").trim();
      if (!who || !name) { toast("患者和项目都要填"); return; }
      S.genes.unshift({ id: "ge" + Date.now(), patient: who, name: name, status: "未出结果", summary: "已登记，等待实验室。" });
      S.modal = null;
      done("已登记，结果出来后可以切换");
      return;
    }
    if (act === "black") {
      S.blacklist = S.blacklist.includes(id) ? S.blacklist.filter((x) => x !== id) : S.blacklist.concat(id);
      done(S.blacklist.includes(id) ? "已加入黑名单" : "已移出黑名单");
      return;
    }
    if (act === "group-add") {
      const name = (document.getElementById("add-group").value || "").trim();
      if (!name) { toast("请填写分组名"); return; }
      S.groups.push({ name: name, members: [] });
      done("分组已添加");
      return;
    }
    if (act === "group-del") { S.groups.splice(Number(t.dataset.i), 1); done("分组已删除"); return; }
    if (act === "member") {
      const g = S.groups[Number(t.dataset.gi)];
      if (!g) return;
      g.members = g.members || [];
      g.members = g.members.includes(id) ? g.members.filter((x) => x !== id) : g.members.concat(id);
      done();
      return;
    }
    if (act === "withdraw-pass") {
      const w = findId("withdraws", id);
      if (w && w.status === "待审核") {
        if (S.wallet < w.amount) { toast("可提现余额不足"); return; }
        S.wallet -= w.amount;
        w.status = "已打款";
        S.bills.unshift({ id: "b" + Date.now(), name: "提现", amount: w.amount, time: "刚刚", dir: "支出" });
      }
      done("已标记打款");
      return;
    }
    if (act === "bank-status") { S.bank.status = t.dataset.v; done("收款卡已更新"); return; }
    if (act === "withdraw-no") {
      openModal("驳回提现", `<textarea class="control" id="wd-why" placeholder="驳回原因，医生端会看到"></textarea>`, `<button type="button" class="btn btn-ghost" data-act="close">取消</button><button type="button" class="btn btn-danger" data-act="withdraw-no-yes" data-id="${id}">驳回</button>`);
      return;
    }
    if (act === "withdraw-no-yes") {
      const why = ((document.getElementById("wd-why") || {}).value || "").trim();
      if (!why) { toast("请填写驳回原因"); return; }
      const w = findId("withdraws", id);
      if (w) { w.status = "已驳回"; w.reason = why; }
      S.modal = null;
      done("提现已驳回");
      return;
    }
    if (act === "coupon-new") { S.coupons.unshift({ id: "cp" + Date.now(), name: "新优惠券", off: "减10元", scope: "图文问诊", stock: 20, status: "发放中" }); done("已新建优惠券"); return; }
    if (act === "coupon-toggle") { const c = findId("coupons", id); if (c) c.status = c.status === "发放中" ? "已停发" : "发放中"; done(); return; }
    if (act === "broker-pass") {
      const b = findId("brokerQueue", id);
      if (b) { b.status = "已通过"; S.broker = { name: b.name, phone: b.phone, status: "已绑定" }; }
      done("已绑定经纪人");
      return;
    }
    if (act === "broker-unbind") { S.broker.status = "未绑定"; done("已解除绑定"); return; }
    if (act === "ability-new") { S.abilities.push({ id: "ab" + Date.now(), name: "新能力", brief: "请补充说明", on: false }); done("已添加，默认不推荐"); return; }
  });
  document.body.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.bind || !el.dataset.live) return;
    applyBind(el);
    render();
  });
  document.body.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.actChange === "ph-pick") { S.phId = el.value; render(); return; }
    if (el.dataset && el.dataset.actChange === "channel") {
      const p = S.patients.find((x) => x.id === el.dataset.id);
      if (p) { p.source = el.value; p.channel = el.value; }
      save();
      render();
      return;
    }
    if (!el.dataset || !el.dataset.bind) return;
    applyBind(el);
    if (String(el.dataset.bind || "").indexOf("doc.") === 0) mirrorSelf();
    if (el.dataset.bind === "me.name" && !(S.me.name || "").trim()) { S.me.name = "管理员"; saveMe(); }
    save();
    if (!el.dataset.live && !/^dosage\.\d+\.name$/.test(el.dataset.bind)) render();
  });
  window.addEventListener("hashchange", () => { S.q = ""; S.listQ = ""; S.workQ = ""; S.modal = null; S.userMenu = false; S.doseEdit = -1; S.docPick = ""; S.rosterPage = 1; render(); });
  if (window.ZSLoop) ZSLoop.watch(() => {
    const dump = ZSLoop.read();
    if (!dump || dump.ver !== 1 || (dump.rev || 0) === (S._rev || 0)) return;
    if (S.modal) return;
    const el = document.activeElement;
    if (el && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) return;
    Object.keys(dump).forEach((k) => { if (k !== "ver" && k !== "rev" && k in S && !SKIP[k]) S[k] = dump[k]; });
    S._rev = dump.rev || 0;
    render();
  });
  try {
    const savedTabs = JSON.parse(sessionStorage.getItem("zs-admin-tabs") || "[]");
    if (Array.isArray(savedTabs)) S.tabs = savedTabs.filter(knownPage);
  } catch (e) {}
  if (!location.hash || location.hash === "#") location.hash = document.body.dataset.entry || "#/login";
  else render();
})();
