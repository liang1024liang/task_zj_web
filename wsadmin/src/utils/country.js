/**
 * 国家数据与国旗工具
 * 国旗资源：public/flags/4x3/{ISO2}.svg
 * 数据来源：ISO 3166-1 alpha-2 + 中文国家名
 */

// 国家选项，按中文拼音首字母分组
export const countryOptions = [
  {
    "label": "A",
    "options": [
      {
        "value": "al",
        "label": "阿尔巴尼亚"
      },
      {
        "value": "dz",
        "label": "阿尔及利亚"
      },
      {
        "value": "af",
        "label": "阿富汗"
      },
      {
        "value": "ar",
        "label": "阿根廷"
      },
      {
        "value": "eh",
        "label": "阿拉伯撒哈拉民主共和国"
      },
      {
        "value": "ae",
        "label": "阿联酋"
      },
      {
        "value": "aw",
        "label": "阿鲁巴"
      },
      {
        "value": "om",
        "label": "阿曼"
      },
      {
        "value": "az",
        "label": "阿塞拜疆"
      },
      {
        "value": "eg",
        "label": "埃及"
      },
      {
        "value": "et",
        "label": "埃塞俄比亚"
      },
      {
        "value": "ie",
        "label": "爱尔兰"
      },
      {
        "value": "ee",
        "label": "爱沙尼亚"
      },
      {
        "value": "ad",
        "label": "安道尔"
      },
      {
        "value": "ao",
        "label": "安哥拉"
      },
      {
        "value": "ai",
        "label": "安圭拉"
      },
      {
        "value": "ag",
        "label": "安提瓜和巴布达"
      },
      {
        "value": "at",
        "label": "奥地利"
      },
      {
        "value": "ax",
        "label": "奥兰"
      },
      {
        "value": "au",
        "label": "澳大利亚"
      },
      {
        "value": "mo",
        "label": "澳门"
      }
    ]
  },
  {
    "label": "B",
    "options": [
      {
        "value": "bb",
        "label": "巴巴多斯"
      },
      {
        "value": "pg",
        "label": "巴布亚新几内亚"
      },
      {
        "value": "bs",
        "label": "巴哈马"
      },
      {
        "value": "pk",
        "label": "巴基斯坦"
      },
      {
        "value": "py",
        "label": "巴拉圭"
      },
      {
        "value": "ps",
        "label": "巴勒斯坦"
      },
      {
        "value": "bh",
        "label": "巴林"
      },
      {
        "value": "pa",
        "label": "巴拿马"
      },
      {
        "value": "br",
        "label": "巴西"
      },
      {
        "value": "by",
        "label": "白俄罗斯"
      },
      {
        "value": "bm",
        "label": "百慕大"
      },
      {
        "value": "bg",
        "label": "保加利亚"
      },
      {
        "value": "mp",
        "label": "北马里亚纳群岛"
      },
      {
        "value": "mk",
        "label": "北马其顿"
      },
      {
        "value": "bj",
        "label": "贝宁"
      },
      {
        "value": "be",
        "label": "比利时"
      },
      {
        "value": "is",
        "label": "冰岛"
      },
      {
        "value": "pr",
        "label": "波多黎各"
      },
      {
        "value": "ba",
        "label": "波黑"
      },
      {
        "value": "pl",
        "label": "波兰"
      },
      {
        "value": "bo",
        "label": "玻利维亚"
      },
      {
        "value": "bz",
        "label": "伯利兹"
      },
      {
        "value": "bw",
        "label": "博茨瓦纳"
      },
      {
        "value": "bt",
        "label": "不丹"
      },
      {
        "value": "bf",
        "label": "布基纳法索"
      },
      {
        "value": "bi",
        "label": "布隆迪"
      },
      {
        "value": "bv",
        "label": "布韦岛"
      },
      {
        "value": "pe",
        "label": "秘鲁"
      }
    ]
  },
  {
    "label": "C",
    "options": [
      {
        "value": "kp",
        "label": "朝鲜"
      },
      {
        "value": "gq",
        "label": "赤道几内亚"
      }
    ]
  },
  {
    "label": "D",
    "options": [
      {
        "value": "dk",
        "label": "丹麦"
      },
      {
        "value": "de",
        "label": "德国"
      },
      {
        "value": "tl",
        "label": "东帝汶"
      },
      {
        "value": "tg",
        "label": "多哥"
      },
      {
        "value": "do",
        "label": "多米尼加"
      },
      {
        "value": "dm",
        "label": "多米尼克"
      }
    ]
  },
  {
    "label": "E",
    "options": [
      {
        "value": "ru",
        "label": "俄罗斯"
      },
      {
        "value": "ec",
        "label": "厄瓜多尔"
      },
      {
        "value": "er",
        "label": "厄立特里亚"
      }
    ]
  },
  {
    "label": "F",
    "options": [
      {
        "value": "fr",
        "label": "法国"
      },
      {
        "value": "fo",
        "label": "法罗群岛"
      },
      {
        "value": "pf",
        "label": "法属波利尼西亚"
      },
      {
        "value": "gf",
        "label": "法属圭亚那"
      },
      {
        "value": "tf",
        "label": "法属南部领地"
      },
      {
        "value": "mf",
        "label": "法属圣马丁"
      },
      {
        "value": "va",
        "label": "梵蒂冈"
      },
      {
        "value": "ph",
        "label": "菲律宾"
      },
      {
        "value": "fj",
        "label": "斐济"
      },
      {
        "value": "fi",
        "label": "芬兰"
      },
      {
        "value": "cv",
        "label": "佛得角"
      },
      {
        "value": "fk",
        "label": "福克兰群岛"
      }
    ]
  },
  {
    "label": "G",
    "options": [
      {
        "value": "gm",
        "label": "冈比亚"
      },
      {
        "value": "cg",
        "label": "刚果（布）"
      },
      {
        "value": "cd",
        "label": "刚果（金）"
      },
      {
        "value": "co",
        "label": "哥伦比亚"
      },
      {
        "value": "cr",
        "label": "哥斯达黎加"
      },
      {
        "value": "gd",
        "label": "格林纳达"
      },
      {
        "value": "gl",
        "label": "格陵兰"
      },
      {
        "value": "ge",
        "label": "格鲁吉亚"
      },
      {
        "value": "gg",
        "label": "根西"
      },
      {
        "value": "cu",
        "label": "古巴"
      },
      {
        "value": "gp",
        "label": "瓜德罗普"
      },
      {
        "value": "gu",
        "label": "关岛"
      },
      {
        "value": "gy",
        "label": "圭亚那"
      }
    ]
  },
  {
    "label": "H",
    "options": [
      {
        "value": "kz",
        "label": "哈萨克斯坦"
      },
      {
        "value": "ht",
        "label": "海地"
      },
      {
        "value": "kr",
        "label": "韩国"
      },
      {
        "value": "nl",
        "label": "荷兰"
      },
      {
        "value": "bq",
        "label": "荷兰加勒比区"
      },
      {
        "value": "sx",
        "label": "荷属圣马丁"
      },
      {
        "value": "hm",
        "label": "赫德岛和麦克唐纳群岛"
      },
      {
        "value": "me",
        "label": "黑山"
      },
      {
        "value": "hn",
        "label": "洪都拉斯"
      }
    ]
  },
  {
    "label": "J",
    "options": [
      {
        "value": "ki",
        "label": "基里巴斯"
      },
      {
        "value": "dj",
        "label": "吉布提"
      },
      {
        "value": "kg",
        "label": "吉尔吉斯斯坦"
      },
      {
        "value": "gn",
        "label": "几内亚"
      },
      {
        "value": "gw",
        "label": "几内亚比绍"
      },
      {
        "value": "ca",
        "label": "加拿大"
      },
      {
        "value": "gh",
        "label": "加纳"
      },
      {
        "value": "ga",
        "label": "加蓬"
      },
      {
        "value": "kh",
        "label": "柬埔寨"
      },
      {
        "value": "cz",
        "label": "捷克"
      },
      {
        "value": "zw",
        "label": "津巴布韦"
      }
    ]
  },
  {
    "label": "K",
    "options": [
      {
        "value": "cm",
        "label": "喀麦隆"
      },
      {
        "value": "qa",
        "label": "卡塔尔"
      },
      {
        "value": "ky",
        "label": "开曼群岛"
      },
      {
        "value": "cc",
        "label": "科科斯（基林）群岛"
      },
      {
        "value": "km",
        "label": "科摩罗"
      },
      {
        "value": "xk",
        "label": "科索沃"
      },
      {
        "value": "ci",
        "label": "科特迪瓦"
      },
      {
        "value": "kw",
        "label": "科威特"
      },
      {
        "value": "hr",
        "label": "克罗地亚"
      },
      {
        "value": "ke",
        "label": "肯尼亚"
      },
      {
        "value": "ck",
        "label": "库克群岛"
      },
      {
        "value": "cw",
        "label": "库拉索"
      }
    ]
  },
  {
    "label": "L",
    "options": [
      {
        "value": "lv",
        "label": "拉脱维亚"
      },
      {
        "value": "ls",
        "label": "莱索托"
      },
      {
        "value": "la",
        "label": "老挝"
      },
      {
        "value": "lb",
        "label": "黎巴嫩"
      },
      {
        "value": "lt",
        "label": "立陶宛"
      },
      {
        "value": "lr",
        "label": "利比里亚"
      },
      {
        "value": "ly",
        "label": "利比亚"
      },
      {
        "value": "li",
        "label": "列支敦士登"
      },
      {
        "value": "re",
        "label": "留尼汪"
      },
      {
        "value": "lu",
        "label": "卢森堡"
      },
      {
        "value": "rw",
        "label": "卢旺达"
      },
      {
        "value": "ro",
        "label": "罗马尼亚"
      }
    ]
  },
  {
    "label": "M",
    "options": [
      {
        "value": "mg",
        "label": "马达加斯加"
      },
      {
        "value": "im",
        "label": "马恩岛"
      },
      {
        "value": "mv",
        "label": "马尔代夫"
      },
      {
        "value": "mt",
        "label": "马耳他"
      },
      {
        "value": "mw",
        "label": "马拉维"
      },
      {
        "value": "my",
        "label": "马来西亚"
      },
      {
        "value": "ml",
        "label": "马里"
      },
      {
        "value": "mh",
        "label": "马绍尔群岛"
      },
      {
        "value": "mq",
        "label": "马提尼克"
      },
      {
        "value": "yt",
        "label": "马约特"
      },
      {
        "value": "mu",
        "label": "毛里求斯"
      },
      {
        "value": "mr",
        "label": "毛里塔尼亚"
      },
      {
        "value": "us",
        "label": "美国"
      },
      {
        "value": "um",
        "label": "美国本土外小岛屿"
      },
      {
        "value": "as",
        "label": "美属萨摩亚"
      },
      {
        "value": "vi",
        "label": "美属维尔京群岛"
      },
      {
        "value": "mn",
        "label": "蒙古"
      },
      {
        "value": "ms",
        "label": "蒙特塞拉特"
      },
      {
        "value": "bd",
        "label": "孟加拉国"
      },
      {
        "value": "fm",
        "label": "密克罗尼西亚联邦"
      },
      {
        "value": "mm",
        "label": "缅甸"
      },
      {
        "value": "md",
        "label": "摩尔多瓦"
      },
      {
        "value": "ma",
        "label": "摩洛哥"
      },
      {
        "value": "mc",
        "label": "摩纳哥"
      },
      {
        "value": "mz",
        "label": "莫桑比克"
      },
      {
        "value": "mx",
        "label": "墨西哥"
      }
    ]
  },
  {
    "label": "N",
    "options": [
      {
        "value": "na",
        "label": "纳米比亚"
      },
      {
        "value": "za",
        "label": "南非"
      },
      {
        "value": "aq",
        "label": "南极洲"
      },
      {
        "value": "gs",
        "label": "南乔治亚和南桑威奇群岛"
      },
      {
        "value": "ss",
        "label": "南苏丹"
      },
      {
        "value": "nr",
        "label": "瑙鲁"
      },
      {
        "value": "ni",
        "label": "尼加拉瓜"
      },
      {
        "value": "np",
        "label": "尼泊尔"
      },
      {
        "value": "ne",
        "label": "尼日尔"
      },
      {
        "value": "ng",
        "label": "尼日利亚"
      },
      {
        "value": "nu",
        "label": "纽埃"
      },
      {
        "value": "no",
        "label": "挪威"
      },
      {
        "value": "nf",
        "label": "诺福克岛"
      }
    ]
  },
  {
    "label": "P",
    "options": [
      {
        "value": "pw",
        "label": "帕劳"
      },
      {
        "value": "pn",
        "label": "皮特凯恩群岛"
      },
      {
        "value": "pt",
        "label": "葡萄牙"
      }
    ]
  },
  {
    "label": "R",
    "options": [
      {
        "value": "jp",
        "label": "日本"
      },
      {
        "value": "se",
        "label": "瑞典"
      },
      {
        "value": "ch",
        "label": "瑞士"
      }
    ]
  },
  {
    "label": "S",
    "options": [
      {
        "value": "sv",
        "label": "萨尔瓦多"
      },
      {
        "value": "ws",
        "label": "萨摩亚"
      },
      {
        "value": "rs",
        "label": "塞尔维亚"
      },
      {
        "value": "sl",
        "label": "塞拉利昂"
      },
      {
        "value": "sn",
        "label": "塞内加尔"
      },
      {
        "value": "cy",
        "label": "塞浦路斯"
      },
      {
        "value": "sc",
        "label": "塞舌尔"
      },
      {
        "value": "sa",
        "label": "沙特阿拉伯"
      },
      {
        "value": "bl",
        "label": "圣巴泰勒米"
      },
      {
        "value": "cx",
        "label": "圣诞岛"
      },
      {
        "value": "st",
        "label": "圣多美和普林西比"
      },
      {
        "value": "sh",
        "label": "圣赫勒拿、阿森松和特里斯坦-达库尼亚"
      },
      {
        "value": "kn",
        "label": "圣基茨和尼维斯"
      },
      {
        "value": "lc",
        "label": "圣卢西亚"
      },
      {
        "value": "sm",
        "label": "圣马力诺"
      },
      {
        "value": "pm",
        "label": "圣皮埃尔和密克隆"
      },
      {
        "value": "vc",
        "label": "圣文森特和格林纳丁斯"
      },
      {
        "value": "lk",
        "label": "斯里兰卡"
      },
      {
        "value": "sk",
        "label": "斯洛伐克"
      },
      {
        "value": "si",
        "label": "斯洛文尼亚"
      },
      {
        "value": "sj",
        "label": "斯瓦尔巴和扬马延"
      },
      {
        "value": "sz",
        "label": "斯威士兰"
      },
      {
        "value": "sd",
        "label": "苏丹"
      },
      {
        "value": "sr",
        "label": "苏里南"
      },
      {
        "value": "sb",
        "label": "所罗门群岛"
      },
      {
        "value": "so",
        "label": "索马里"
      }
    ]
  },
  {
    "label": "T",
    "options": [
      {
        "value": "tj",
        "label": "塔吉克斯坦"
      },
      {
        "value": "th",
        "label": "泰国"
      },
      {
        "value": "tz",
        "label": "坦桑尼亚"
      },
      {
        "value": "to",
        "label": "汤加"
      },
      {
        "value": "tc",
        "label": "特克斯和凯科斯群岛"
      },
      {
        "value": "tt",
        "label": "特立尼达和多巴哥"
      },
      {
        "value": "tn",
        "label": "突尼斯"
      },
      {
        "value": "tv",
        "label": "图瓦卢"
      },
      {
        "value": "tr",
        "label": "土耳其"
      },
      {
        "value": "tm",
        "label": "土库曼斯坦"
      },
      {
        "value": "tk",
        "label": "托克劳"
      }
    ]
  },
  {
    "label": "W",
    "options": [
      {
        "value": "wf",
        "label": "瓦利斯和富图纳"
      },
      {
        "value": "vu",
        "label": "瓦努阿图"
      },
      {
        "value": "gt",
        "label": "危地马拉"
      },
      {
        "value": "ve",
        "label": "委内瑞拉"
      },
      {
        "value": "bn",
        "label": "文莱"
      },
      {
        "value": "ug",
        "label": "乌干达"
      },
      {
        "value": "ua",
        "label": "乌克兰"
      },
      {
        "value": "uy",
        "label": "乌拉圭"
      },
      {
        "value": "uz",
        "label": "乌兹别克斯坦"
      }
    ]
  },
  {
    "label": "X",
    "options": [
      {
        "value": "es",
        "label": "西班牙"
      },
      {
        "value": "gr",
        "label": "希腊"
      },
      {
        "value": "hk",
        "label": "香港"
      },
      {
        "value": "sg",
        "label": "新加坡"
      },
      {
        "value": "nc",
        "label": "新喀里多尼亚"
      },
      {
        "value": "nz",
        "label": "新西兰"
      },
      {
        "value": "hu",
        "label": "匈牙利"
      },
      {
        "value": "sy",
        "label": "叙利亚"
      }
    ]
  },
  {
    "label": "Y",
    "options": [
      {
        "value": "jm",
        "label": "牙买加"
      },
      {
        "value": "am",
        "label": "亚美尼亚"
      },
      {
        "value": "ye",
        "label": "也门"
      },
      {
        "value": "iq",
        "label": "伊拉克"
      },
      {
        "value": "ir",
        "label": "伊朗"
      },
      {
        "value": "il",
        "label": "以色列"
      },
      {
        "value": "it",
        "label": "意大利"
      },
      {
        "value": "in",
        "label": "印度"
      },
      {
        "value": "id",
        "label": "印尼"
      },
      {
        "value": "gb",
        "label": "英国"
      },
      {
        "value": "vg",
        "label": "英属维尔京群岛"
      },
      {
        "value": "io",
        "label": "英属印度洋领地"
      },
      {
        "value": "jo",
        "label": "约旦"
      },
      {
        "value": "vn",
        "label": "越南"
      }
    ]
  },
  {
    "label": "Z",
    "options": [
      {
        "value": "zm",
        "label": "赞比亚"
      },
      {
        "value": "je",
        "label": "泽西"
      },
      {
        "value": "td",
        "label": "乍得"
      },
      {
        "value": "gi",
        "label": "直布罗陀"
      },
      {
        "value": "cl",
        "label": "智利"
      },
      {
        "value": "cf",
        "label": "中非"
      },
      {
        "value": "cn",
        "label": "中国"
      },
      {
        "value": "tw",
        "label": "中国台湾省"
      }
    ]
  }
]

// 语言码 -> 国家码（langOptions 的 value 是语言码，国旗需要国家码）
export const langToCountryMap = {
  "sq": "al",
  "am": "et",
  "ar": "sa",
  "az": "az",
  "et": "ee",
  "ga": "ie",
  "eu": "es",
  "be": "by",
  "bs": "ba",
  "bg": "bg",
  "is": "is",
  "fa": "ir",
  "pl": "pl",
  "xh": "za",
  "da": "dk",
  "de": "de",
  "ru": "ru",
  "fi": "fi",
  "fr": "fr",
  "fy": "nl",
  "ka": "ge",
  "gu": "in",
  "km": "kh",
  "nl": "nl",
  "ht": "ht",
  "ha": "ng",
  "kk": "kz",
  "ko": "kr",
  "ie": "ie",
  "ca": "es",
  "cs": "cz",
  "gl": "es",
  "ky": "kg",
  "co": "fr",
  "hr": "hr",
  "kn": "in",
  "ku": "iq",
  "lo": "la",
  "la": "va",
  "lv": "lv",
  "lt": "lt",
  "lb": "lu",
  "ro": "ro",
  "bn": "bd",
  "hmn": "mm",
  "mk": "mk",
  "ms": "my",
  "ml": "in",
  "mt": "mt",
  "mi": "nz",
  "mr": "in",
  "mn": "mn",
  "my": "mm",
  "af": "za",
  "ne": "np",
  "no": "no",
  "ny": "mw",
  "ps": "af",
  "pt": "pt",
  "pa": "pk",
  "ja": "jp",
  "sv": "se",
  "ceb": "ph",
  "eo": "us",
  "sm": "ws",
  "gd": "gb",
  "sr": "rs",
  "st": "za",
  "si": "lk",
  "sk": "sk",
  "sl": "si",
  "so": "so",
  "sw": "ke",
  "tl": "ph",
  "tg": "tg",
  "ta": "lk",
  "te": "in",
  "th": "th",
  "tr": "tr",
  "uk": "ua",
  "ur": "pk",
  "uz": "uz",
  "cy": "gb",
  "el": "gr",
  "haw": "us",
  "hu": "hu",
  "sn": "zw",
  "sd": "pk",
  "es": "es",
  "su": "id",
  "hy": "am",
  "en": "us",
  "hi": "in",
  "ig": "ng",
  "id": "id",
  "it": "it",
  "vi": "vn",
  "yi": "ua",
  "yo": "ng",
  "jv": "id",
  "zu": "za",
  "zh": "cn",
  "he": "il",
  "mg": "mg",
  "mt2": "mt",
  "mhr": "in",
  "mai": "in",
  "mni": "in",
  "sat": "in",
  "hne": "in",
  "bho": "in",
  "raj": "in",
  "tcy": "in",
  "kok": "in",
  "new": "np",
  "ne2": "np"
}

// 中文国家名 -> ISO2 国家码（后端只返回 countryName 时兜底）
export const countryNameToCode = {
  "安道尔": "ad",
  "阿联酋": "ae",
  "阿富汗": "af",
  "安提瓜和巴布达": "ag",
  "安圭拉": "ai",
  "阿尔巴尼亚": "al",
  "亚美尼亚": "am",
  "安哥拉": "ao",
  "南极洲": "aq",
  "阿根廷": "ar",
  "美属萨摩亚": "as",
  "奥地利": "at",
  "澳大利亚": "au",
  "阿鲁巴": "aw",
  "奥兰": "ax",
  "阿塞拜疆": "az",
  "波黑": "ba",
  "巴巴多斯": "bb",
  "孟加拉国": "bd",
  "比利时": "be",
  "布基纳法索": "bf",
  "保加利亚": "bg",
  "巴林": "bh",
  "布隆迪": "bi",
  "贝宁": "bj",
  "圣巴泰勒米": "bl",
  "百慕大": "bm",
  "文莱": "bn",
  "玻利维亚": "bo",
  "荷兰加勒比区": "bq",
  "巴西": "br",
  "巴哈马": "bs",
  "不丹": "bt",
  "布韦岛": "bv",
  "博茨瓦纳": "bw",
  "白俄罗斯": "by",
  "伯利兹": "bz",
  "加拿大": "ca",
  "科科斯（基林）群岛": "cc",
  "刚果（金）": "cd",
  "中非": "cf",
  "刚果（布）": "cg",
  "瑞士": "ch",
  "科特迪瓦": "ci",
  "库克群岛": "ck",
  "智利": "cl",
  "喀麦隆": "cm",
  "中国": "cn",
  "哥伦比亚": "co",
  "哥斯达黎加": "cr",
  "古巴": "cu",
  "佛得角": "cv",
  "库拉索": "cw",
  "圣诞岛": "cx",
  "塞浦路斯": "cy",
  "捷克": "cz",
  "德国": "de",
  "吉布提": "dj",
  "丹麦": "dk",
  "多米尼克": "dm",
  "多米尼加": "do",
  "阿尔及利亚": "dz",
  "厄瓜多尔": "ec",
  "爱沙尼亚": "ee",
  "埃及": "eg",
  "阿拉伯撒哈拉民主共和国": "eh",
  "厄立特里亚": "er",
  "西班牙": "es",
  "埃塞俄比亚": "et",
  "芬兰": "fi",
  "斐济": "fj",
  "福克兰群岛": "fk",
  "密克罗尼西亚联邦": "fm",
  "法罗群岛": "fo",
  "法国": "fr",
  "加蓬": "ga",
  "英国": "gb",
  "格林纳达": "gd",
  "格鲁吉亚": "ge",
  "法属圭亚那": "gf",
  "根西": "gg",
  "加纳": "gh",
  "直布罗陀": "gi",
  "格陵兰": "gl",
  "冈比亚": "gm",
  "几内亚": "gn",
  "瓜德罗普": "gp",
  "赤道几内亚": "gq",
  "希腊": "gr",
  "南乔治亚和南桑威奇群岛": "gs",
  "危地马拉": "gt",
  "关岛": "gu",
  "几内亚比绍": "gw",
  "圭亚那": "gy",
  "香港": "hk",
  "赫德岛和麦克唐纳群岛": "hm",
  "洪都拉斯": "hn",
  "克罗地亚": "hr",
  "海地": "ht",
  "匈牙利": "hu",
  "印尼": "id",
  "爱尔兰": "ie",
  "以色列": "il",
  "马恩岛": "im",
  "印度": "in",
  "英属印度洋领地": "io",
  "伊拉克": "iq",
  "伊朗": "ir",
  "冰岛": "is",
  "意大利": "it",
  "泽西": "je",
  "牙买加": "jm",
  "约旦": "jo",
  "日本": "jp",
  "肯尼亚": "ke",
  "吉尔吉斯斯坦": "kg",
  "柬埔寨": "kh",
  "基里巴斯": "ki",
  "科摩罗": "km",
  "圣基茨和尼维斯": "kn",
  "朝鲜": "kp",
  "韩国": "kr",
  "科威特": "kw",
  "开曼群岛": "ky",
  "哈萨克斯坦": "kz",
  "老挝": "la",
  "黎巴嫩": "lb",
  "圣卢西亚": "lc",
  "列支敦士登": "li",
  "斯里兰卡": "lk",
  "利比里亚": "lr",
  "莱索托": "ls",
  "立陶宛": "lt",
  "卢森堡": "lu",
  "拉脱维亚": "lv",
  "利比亚": "ly",
  "摩洛哥": "ma",
  "摩纳哥": "mc",
  "摩尔多瓦": "md",
  "黑山": "me",
  "法属圣马丁": "mf",
  "马达加斯加": "mg",
  "马绍尔群岛": "mh",
  "北马其顿": "mk",
  "马里": "ml",
  "缅甸": "mm",
  "蒙古": "mn",
  "澳门": "mo",
  "北马里亚纳群岛": "mp",
  "马提尼克": "mq",
  "毛里塔尼亚": "mr",
  "蒙特塞拉特": "ms",
  "马耳他": "mt",
  "毛里求斯": "mu",
  "马尔代夫": "mv",
  "马拉维": "mw",
  "墨西哥": "mx",
  "马来西亚": "my",
  "莫桑比克": "mz",
  "纳米比亚": "na",
  "新喀里多尼亚": "nc",
  "尼日尔": "ne",
  "诺福克岛": "nf",
  "尼日利亚": "ng",
  "尼加拉瓜": "ni",
  "荷兰": "nl",
  "挪威": "no",
  "尼泊尔": "np",
  "瑙鲁": "nr",
  "纽埃": "nu",
  "新西兰": "nz",
  "阿曼": "om",
  "巴拿马": "pa",
  "秘鲁": "pe",
  "法属波利尼西亚": "pf",
  "巴布亚新几内亚": "pg",
  "菲律宾": "ph",
  "巴基斯坦": "pk",
  "波兰": "pl",
  "圣皮埃尔和密克隆": "pm",
  "皮特凯恩群岛": "pn",
  "波多黎各": "pr",
  "巴勒斯坦": "ps",
  "葡萄牙": "pt",
  "帕劳": "pw",
  "巴拉圭": "py",
  "卡塔尔": "qa",
  "留尼汪": "re",
  "罗马尼亚": "ro",
  "塞尔维亚": "rs",
  "俄罗斯": "ru",
  "卢旺达": "rw",
  "沙特阿拉伯": "sa",
  "所罗门群岛": "sb",
  "塞舌尔": "sc",
  "苏丹": "sd",
  "瑞典": "se",
  "新加坡": "sg",
  "圣赫勒拿、阿森松和特里斯坦-达库尼亚": "sh",
  "斯洛文尼亚": "si",
  "斯瓦尔巴和扬马延": "sj",
  "斯洛伐克": "sk",
  "塞拉利昂": "sl",
  "圣马力诺": "sm",
  "塞内加尔": "sn",
  "索马里": "so",
  "苏里南": "sr",
  "南苏丹": "ss",
  "圣多美和普林西比": "st",
  "萨尔瓦多": "sv",
  "荷属圣马丁": "sx",
  "叙利亚": "sy",
  "斯威士兰": "sz",
  "特克斯和凯科斯群岛": "tc",
  "乍得": "td",
  "法属南部领地": "tf",
  "多哥": "tg",
  "泰国": "th",
  "塔吉克斯坦": "tj",
  "托克劳": "tk",
  "东帝汶": "tl",
  "土库曼斯坦": "tm",
  "突尼斯": "tn",
  "汤加": "to",
  "土耳其": "tr",
  "特立尼达和多巴哥": "tt",
  "图瓦卢": "tv",
  "中国台湾省": "tw",
  "坦桑尼亚": "tz",
  "乌克兰": "ua",
  "乌干达": "ug",
  "美国本土外小岛屿": "um",
  "美国": "us",
  "乌拉圭": "uy",
  "乌兹别克斯坦": "uz",
  "梵蒂冈": "va",
  "圣文森特和格林纳丁斯": "vc",
  "委内瑞拉": "ve",
  "英属维尔京群岛": "vg",
  "美属维尔京群岛": "vi",
  "越南": "vn",
  "瓦努阿图": "vu",
  "瓦利斯和富图纳": "wf",
  "萨摩亚": "ws",
  "科索沃": "xk",
  "也门": "ye",
  "马约特": "yt",
  "南非": "za",
  "赞比亚": "zm",
  "津巴布韦": "zw"
}

/**
 * 取国旗地址
 * @param {string} code ISO2 国家码 或 语言码
 * @param {string} [type] 4x3（默认） | 1x1
 * @returns {string} 国旗路径，取不到返回空串
 */
// 有国旗文件的 ISO2 国家码集合
export const flagCodes = new Set(["ad","ae","af","ag","ai","al","am","ao","aq","ar","arab","as","asean","at","au","aw","ax","az","ba","bb","bd","be","bf","bg","bh","bi","bj","bl","bm","bn","bo","bq","br","bs","bt","bv","bw","by","bz","ca","cc","cd","cefta","cf","cg","ch","ci","ck","cl","cm","cn","co","cp","cr","cu","cv","cw","cx","cy","cz","de","dg","dj","dk","dm","do","dz","eac","ec","ee","eg","eh","er","es","es-ct","es-ga","es-pv","et","eu","fi","fj","fk","fm","fo","fr","ga","gb","gb-eng","gb-nir","gb-sct","gb-wls","gd","ge","gf","gg","gh","gi","gl","gm","gn","gp","gq","gr","gs","gt","gu","gw","gy","hk","hm","hn","hr","ht","hu","ic","id","ie","il","im","in","io","iq","ir","is","it","je","jm","jo","jp","ke","kg","kh","ki","km","kn","kp","kr","kw","ky","kz","la","lb","lc","li","lk","lr","ls","lt","lu","lv","ly","ma","mc","md","me","mf","mg","mh","mk","ml","mm","mn","mo","mp","mq","mr","ms","mt","mu","mv","mw","mx","my","mz","na","nc","ne","nf","ng","ni","nl","no","np","nr","nu","nz","om","pa","pc","pe","pf","pg","ph","pk","pl","pm","pn","pr","ps","pt","pw","py","qa","re","ro","rs","ru","rw","sa","sb","sc","sd","se","sg","sh","sh-ac","sh-hl","sh-ta","si","sj","sk","sl","sm","sn","so","sr","ss","st","sv","sx","sy","sz","tc","td","tf","tg","th","tj","tk","tl","tm","tn","to","tr","tt","tv","tw","tz","ua","ug","um","un","us","uy","uz","va","vc","ve","vg","vi","vn","vu","wf","ws","xk","xx","ye","yt","za","zm","zw"])

// 取国旗地址
export function getFlagUrl(code, type = '4x3') {
  if (!code) return '';
  const key = String(code).toLowerCase();
  // 先按国家码直接匹配，再按语言码转换
  const cc = flagCodes.has(key) ? key : (langToCountryMap[key] || '');
  if (!cc || !flagCodes.has(cc)) return '';
  return `/flags/${type}/${cc}.svg`;
}
