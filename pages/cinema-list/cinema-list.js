// pages/cinema-list/cinema-list.js
const app = getApp()

Page({
  data: {
    movie: {},
    cinemas: [],
    selectedDate: '',
    isLoading: true
  },

  onLoad: function (options) {
    const movieId = options.movieId
    
    // 设置默认数据
    this.setData({
      movie: {},
      cinemas: [],
      selectedDate: '',
      isLoading: true
    })
    
    // 获取选中的电影
    let movie = app.globalData.selectedMovie
    if (!movie && movieId) {
      const movies = wx.getStorageSync('movies') || []
      movie = movies.find(m => m.id == movieId)
    }
    
    if (movie) {
      // 添加海报URL
      const posterUrl = `https://picsum.photos/id/${movie.id}/300/450`
      this.setData({
        movie: {
          ...movie,
          posterUrl: posterUrl
        }
      })
      app.globalData.selectedMovie = movie
      this.loadCinemaData()
    } else {
      this.setData({
        isLoading: false
      })
      wx.showToast({
        title: '请先选择电影',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }

    // 设置默认日期为今天
    this.setCurrentDate()
  },

  // 设置当前日期
  setCurrentDate: function() {
    const today = new Date()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const selectedDate = `${month}-${day}`
    
    this.setData({
      selectedDate: selectedDate
    })
  },

  // 加载影院数据
  loadCinemaData: function() {
    this.setData({
      isLoading: true
    })

    // 模拟网络请求延迟
    setTimeout(() => {
      const cinemas = wx.getStorageSync('cinemas') || []
      
      // 为每个影院生成随机的排片时间
      const cinemasWithShowtimes = cinemas.map(cinema => ({
        ...cinema,
        showtimes: this.generateShowtimes(cinema)
      }))

      this.setData({
        cinemas: cinemasWithShowtimes,
        isLoading: false
      })
    }, 800)
  },

  // 生成排片时间
  generateShowtimes: function(cinema) {
    const baseTimes = ['09:30', '12:15', '15:45', '18:20', '21:10']
    const types = ['2D', 'IMAX', '3D', '4DX']
    const halls = ['1号厅', '2号厅', '3号厅', 'IMAX厅', '4DX厅']
    
    return baseTimes.map((time, index) => {
      const originalShowtime = cinema.showtimes && cinema.showtimes[index]
      if (originalShowtime) {
        return originalShowtime
      }
      
      // 随机生成排片信息
      const randomType = types[Math.floor(Math.random() * types.length)]
      const randomHall = halls[Math.floor(Math.random() * halls.length)]
      const basePrice = cinema.ticketPrice || 40
      const priceVariation = Math.floor(Math.random() * 20) - 10
      
      return {
        time: time,
        hall: randomHall,
        type: randomType,
        price: Math.max(25, basePrice + priceVariation)
      }
    })
  },

  // 拨打电话
  onPhoneCall: function(e) {
    e.stopPropagation()
    const phone = e.currentTarget.dataset.phone
    
    if (phone) {
      wx.makePhoneCall({
        phoneNumber: phone,
        fail: function() {
          wx.showToast({
            title: '拨号失败',
            icon: 'none'
          })
        }
      })
    }
  },

  // 选择排片时间
  onSelectShowtime: function(e) {
    const cinemaId = e.currentTarget.dataset.cinemaId
    const showtimeIndex = e.currentTarget.dataset.showtimeIndex
    
    const cinema = this.data.cinemas.find(c => c.id === cinemaId)
    const showtime = cinema.showtimes[showtimeIndex]
    
    if (cinema && showtime) {
      // 保存选中的影院和排片信息
      app.globalData.selectedCinema = cinema
      app.globalData.selectedShowtime = {
        ...showtime,
        date: this.data.selectedDate
      }
      
      // 跳转到座位选择页
      wx.navigateTo({
        url: `/pages/seat-select/seat-select?cinemaId=${cinema.id}&showtimeIndex=${showtimeIndex}`
      })
    }
  },

  // 日期筛选
  onDateFilter: function() {
    const today = new Date()
    const dates = []
    
    // 生成未来7天的日期
    for (let i = 0; i < 7; i++) {
      const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000)
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const weekDay = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
      
      dates.push({
        value: `${month}-${day}`,
        label: i === 0 ? '今天' : i === 1 ? '明天' : `${month}-${day} 周${weekDay}`
      })
    }
    
    wx.showActionSheet({
      itemList: dates.map(d => d.label),
      success: (res) => {
        const selectedDate = dates[res.tapIndex]
        this.setData({
          selectedDate: selectedDate.value
        })
        
        // 重新生成排片时间
        this.loadCinemaData()
      }
    })
  },

  // 区域筛选
  onAreaFilter: function() {
    const areas = ['不限', '东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区']
    
    wx.showActionSheet({
      itemList: areas,
      success: (res) => {
        const selectedArea = areas[res.tapIndex]
        wx.showToast({
          title: `已选择${selectedArea}`,
          icon: 'none'
        })
        
        // 这里可以根据区域筛选影院
        if (selectedArea !== '不限') {
          const filteredCinemas = this.data.cinemas.filter(cinema => 
            cinema.address.includes(selectedArea.replace('区', ''))
          )
          this.setData({
            cinemas: filteredCinemas
          })
        } else {
          this.loadCinemaData()
        }
      }
    })
  },

  // 类型筛选
  onTypeFilter: function() {
    const types = ['不限', 'IMAX', '4DX', 'Screen X', '杜比全景声', 'RealD 3D']
    
    wx.showActionSheet({
      itemList: types,
      success: (res) => {
        const selectedType = types[res.tapIndex]
        wx.showToast({
          title: `已选择${selectedType}`,
          icon: 'none'
        })
        
        // 这里可以根据类型筛选影院
        if (selectedType !== '不限') {
          const filteredCinemas = this.data.cinemas.filter(cinema => 
            cinema.facilities && cinema.facilities.includes(selectedType)
          )
          this.setData({
            cinemas: filteredCinemas
          })
        } else {
          this.loadCinemaData()
        }
      }
    })
  },

  // 下拉刷新
  onPullDownRefresh: function() {
    this.loadCinemaData()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  // 页面分享
  onShareAppMessage: function() {
    const movie = this.data.movie
    return {
      title: `${movie.title} - 选择影院`,
      path: `/pages/cinema-list/cinema-list?movieId=${movie.id}`
    }
  }
})