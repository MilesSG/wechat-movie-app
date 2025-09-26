// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 初始化电影数据
    this.initMovieData()
    
    // 初始化影院数据
    this.initCinemaData()
  },

  // 初始化电影数据
  initMovieData() {
    const movies = wx.getStorageSync('movies')
    if (!movies || movies.length === 0) {
      const movieData = [
        {
          id: 1,
          title: "阿凡达：水之道",
          englishTitle: "Avatar: The Way of Water",
          poster: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
          rating: 9.2,
          duration: 192,
          genre: "科幻/动作/冒险",
          releaseDate: "2022-12-16",
          director: "詹姆斯·卡梅隆",
          actors: ["萨姆·沃辛顿", "佐伊·索尔达娜", "西格妮·韦弗"],
          description: "杰克·萨利已经成为纳威族的一分子，与妻子奈蒂莉共同育有一对可爱的儿女，日子过得平淡而充实。然而某天，有个部族的兄弟在海岸附近巡逻时遭到利刃割喉身亡。",
          price: 45
        },
        {
          id: 2,
          title: "流浪地球2",
          englishTitle: "The Wandering Earth II", 
          poster: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400",
          rating: 8.9,
          duration: 173,
          genre: "科幻/灾难",
          releaseDate: "2023-01-22",
          director: "郭帆",
          actors: ["吴京", "刘德华", "李雪健"],
          description: "太阳即将毁灭，人类在地球表面建造出巨大的推进器，将地球推离太阳系。然而地球刚刚逃离太阳系，就遭遇了前所未有的危机。",
          price: 42
        },
        {
          id: 3,
          title: "满江红",
          englishTitle: "Full River Red",
          poster: "https://images.unsplash.com/photo-1515378791036-0648a814c963?w=400",
          rating: 8.0,
          duration: 159,
          genre: "喜剧/悬疑/古装",
          releaseDate: "2023-01-22",
          director: "张艺谋",
          actors: ["沈腾", "易烊千玺", "张译"],
          description: "南宋绍兴年间，岳飞死后四年，秦桧率兵与金国会谈。会谈前夜，金国使者死在宰相驻地，所携密信也不翼而飞。",
          price: 38
        },
        {
          id: 4,
          title: "黑豹2：瓦坎达万岁",
          englishTitle: "Black Panther: Wakanda Forever",
          poster: "https://images.unsplash.com/photo-1509347528160-9329670bfd5e?w=400",
          rating: 7.8,
          duration: 161,
          genre: "动作/科幻/冒险",
          releaseDate: "2022-11-11",
          director: "瑞恩·库格勒",
          actors: ["安吉拉·贝塞特", "莱蒂西娅·赖特", "丹娜·古瑞拉"],
          description: "特查拉国王去世后，苏睿、奥克耶、拉蒙达太后以及朵拉护卫队努力保护瓦坎达王国。",
          price: 40
        },
        {
          id: 5,
          title: "速度与激情10",
          englishTitle: "Fast X",
          poster: "https://images.unsplash.com/photo-1489599512559-0f532f6ef2e2?w=400",
          rating: 7.5,
          duration: 141,
          genre: "动作/犯罪/惊悚",
          releaseDate: "2023-05-17",
          director: "路易斯·莱特里尔",
          actors: ["范·迪塞尔", "米歇尔·罗德里格兹", "泰瑞斯·吉布森"],
          description: "多姆·托雷托与莱蒂以及他的儿子小布莱恩，过着远离纷扰的平静生活，但他们也知道，安宁之下总潜藏着危机。",
          price: 43
        },
        {
          id: 6,
          title: "蚁人与黄蜂女：量子狂潮",
          englishTitle: "Ant-Man and the Wasp: Quantumania",
          poster: "https://images.unsplash.com/photo-1524712245354-2c4e5e7121c0?w=400",
          rating: 7.2,
          duration: 124,
          genre: "动作/科幻/冒险",
          releaseDate: "2023-02-17",
          director: "佩顿·里德",
          actors: ["保罗·路德", "伊万杰琳·莉莉", "迈克尔·道格拉斯"],
          description: "超级英雄斯科特·朗及其家人朋友们，在探索量子领域、与奇异的新生物互动并开启一场超越他们想象的冒险。",
          price: 41
        },
        {
          id: 7,
          title: "变形金刚：超能勇士崛起",
          englishTitle: "Transformers: Rise of the Beasts",
          poster: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400",
          rating: 7.0,
          duration: 127,
          genre: "动作/科幻/冒险",
          releaseDate: "2023-06-09",
          director: "史蒂文·卡普尔",
          actors: ["安东尼·拉莫斯", "多米妮克·菲什巴克"],
          description: "故事设定在1990年代，引入了超能勇士——来自野兽星球的变形金刚种族。",
          price: 44
        },
        {
          id: 8,
          title: "银河护卫队3",
          englishTitle: "Guardians of the Galaxy Vol. 3",
          poster: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
          rating: 8.5,
          duration: 150,
          genre: "动作/科幻/冒险",
          releaseDate: "2023-05-05",
          director: "詹姆斯·古恩",
          actors: ["克里斯·帕拉特", "佐伊·索尔达娜", "戴夫·巴蒂斯塔"],
          description: "银河护卫队在虚无知地定居后，他们的生活因火箭浣熊痛苦的往事而变得支离破碎。",
          price: 46
        },
        {
          id: 9,
          title: "长空之王",
          englishTitle: "Born to Fly",
          poster: "https://images.unsplash.com/photo-1471003671801-509bb0841959?w=400",
          rating: 7.8,
          duration: 128,
          genre: "剧情/动作",
          releaseDate: "2023-04-28",
          director: "刘晓世",
          actors: ["王一博", "胡军", "周冬雨"],
          description: "雷宇等一众试飞员，在队长张挺的带领下参与最新式战斗机的试飞工作，期间遭遇了飞机失速、发动机空中停车等种种险情。",
          price: 39
        },
        {
          id: 10,
          title: "疾速追杀4",
          englishTitle: "John Wick: Chapter 4",
          poster: "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=400",
          rating: 8.3,
          duration: 169,
          genre: "动作/犯罪/惊悚",
          releaseDate: "2023-03-24",
          director: "查德·斯塔赫斯基",
          actors: ["基努·里维斯", "劳伦斯·菲什伯恩", "伊恩·麦柯肖恩"],
          description: "约翰·威克发现了击败高桌会议的道路。但在他赢得自由之前，威克必须面对一个有着强大同盟关系的新敌人。",
          price: 47
        }
      ]
      
      wx.setStorageSync('movies', movieData)
    }
  },

  // 初始化影院数据
  initCinemaData() {
    const cinemas = wx.getStorageSync('cinemas')
    if (!cinemas || cinemas.length === 0) {
      const cinemaData = [
        {
          id: 1,
          name: "万达影城（王府井店）",
          address: "东城区王府井大街255号",
          distance: "1.2km",
          phone: "010-65228877",
          facilities: ["IMAX", "杜比全景声", "4DX"],
          rating: 4.6,
          ticketPrice: 45,
          showtimes: [
            { time: "09:30", hall: "1号厅", type: "2D", price: 42 },
            { time: "12:15", hall: "2号厅", type: "IMAX", price: 65 },
            { time: "15:45", hall: "3号厅", type: "2D", price: 42 },
            { time: "18:20", hall: "IMAX厅", type: "IMAX", price: 65 },
            { time: "21:10", hall: "4号厅", type: "2D", price: 38 }
          ]
        },
        {
          id: 2,
          name: "CGV影城（朝阳大悦城店）",
          address: "朝阳区朝阳北路101号",
          distance: "2.5km",
          phone: "010-85528899",
          facilities: ["4DX", "Screen X", "杜比全景声"],
          rating: 4.5,
          ticketPrice: 42,
          showtimes: [
            { time: "10:00", hall: "5号厅", type: "2D", price: 40 },
            { time: "13:30", hall: "6号厅", type: "4DX", price: 88 },
            { time: "16:15", hall: "7号厅", type: "2D", price: 40 },
            { time: "19:45", hall: "4DX厅", type: "4DX", price: 88 },
            { time: "22:30", hall: "8号厅", type: "2D", price: 35 }
          ]
        },
        {
          id: 3,
          name: "保利国际影城（世贸天阶店）",
          address: "朝阳区光华路甲9号",
          distance: "3.1km",
          phone: "010-59005656",
          facilities: ["IMAX", "杜比全景声", "RealD 3D"],
          rating: 4.4,
          ticketPrice: 43,
          showtimes: [
            { time: "09:45", hall: "9号厅", type: "2D", price: 41 },
            { time: "12:30", hall: "IMAX厅", type: "IMAX", price: 68 },
            { time: "15:00", hall: "10号厅", type: "3D", price: 48 },
            { time: "17:30", hall: "11号厅", type: "2D", price: 41 },
            { time: "20:15", hall: "IMAX厅", type: "IMAX", price: 68 }
          ]
        },
        {
          id: 4,
          name: "金逸影城（蓝色港湾店）",
          address: "朝阳区朝阳公园路6号",
          distance: "4.2km",
          phone: "010-59056789",
          facilities: ["杜比全景声", "RealD 3D"],
          rating: 4.3,
          ticketPrice: 40,
          showtimes: [
            { time: "10:15", hall: "12号厅", type: "2D", price: 38 },
            { time: "13:00", hall: "13号厅", type: "3D", price: 45 },
            { time: "16:30", hall: "14号厅", type: "2D", price: 38 },
            { time: "19:00", hall: "15号厅", type: "3D", price: 45 },
            { time: "21:45", hall: "16号厅", type: "2D", price: 35 }
          ]
        },
        {
          id: 5,
          name: "星美国际影城（三里屯店）",
          address: "朝阳区三里屯路19号",
          distance: "2.8km",
          phone: "010-64166688",
          facilities: ["IMAX", "4DX", "杜比全景声"],
          rating: 4.7,
          ticketPrice: 46,
          showtimes: [
            { time: "09:00", hall: "17号厅", type: "2D", price: 44 },
            { time: "11:45", hall: "IMAX厅", type: "IMAX", price: 70 },
            { time: "14:30", hall: "18号厅", type: "2D", price: 44 },
            { time: "17:15", hall: "4DX厅", type: "4DX", price: 90 },
            { time: "20:00", hall: "IMAX厅", type: "IMAX", price: 70 }
          ]
        }
      ]
      
      wx.setStorageSync('cinemas', cinemaData)
    }
  },

  globalData: {
    userInfo: null,
    selectedMovie: null,
    selectedCinema: null,
    selectedShowtime: null,
    selectedSeats: [],
    totalPrice: 0
  }
})