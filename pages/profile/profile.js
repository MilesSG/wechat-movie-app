// pages/profile/profile.js
const app = getApp()

Page({
  data: {
    userInfo: null,
    orderCount: 0,
    wantCount: 0,
    totalSpent: 0,
    recentOrders: [],
    wantMovies: [],
    orderStatusText: {
      'paid': '已支付',
      'used': '已使用',
      'refunded': '已退款'
    }
  },

  onLoad: function (options) {
    this.loadUserData()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.loadUserData()
  },

  // 加载用户数据
  loadUserData: function() {
    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo')
    
    // 获取订单数据
    const orders = wx.getStorageSync('orders') || []
    const recentOrders = orders.slice(0, 3) // 最近3个订单
    
    // 计算总消费
    const totalSpent = orders.reduce((sum, order) => {
      return sum + (order.status !== 'refunded' ? order.totalPrice : 0)
    }, 0)
    
    // 获取想看列表
    const wantList = wx.getStorageSync('wantList') || []
    const movies = wx.getStorageSync('movies') || []
    const wantMovies = wantList.map(movieId => {
      return movies.find(movie => movie.id === movieId)
    }).filter(movie => movie).slice(0, 6) // 显示前6个
    
    this.setData({
      userInfo: userInfo,
      orderCount: orders.length,
      wantCount: wantList.length,
      totalSpent: totalSpent,
      recentOrders: recentOrders,
      wantMovies: wantMovies
    })
  },

  // 格式化座位信息
  formatSeats: function(seats) {
    if (!seats || seats.length === 0) return ''
    
    if (seats.length <= 2) {
      return seats.map(seat => `${seat.rowLabel}排${seat.seatNumber}号`).join(' ')
    } else {
      return `${seats[0].rowLabel}排${seats[0].seatNumber}号等`
    }
  },

  // 登录
  onLogin: function() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo
        
        // 模拟绑定手机号
        userInfo.phone = '138****' + Math.floor(Math.random() * 10000).toString().padStart(4, '0')
        
        // 保存用户信息
        wx.setStorageSync('userInfo', userInfo)
        
        this.setData({
          userInfo: userInfo
        })
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })
      },
      fail: (res) => {
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    })
  },

  // 用户信息点击
  onUserInfoTap: function() {
    wx.showActionSheet({
      itemList: ['修改头像', '修改昵称', '绑定手机', '退出登录'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.changeAvatar()
            break
          case 1:
            this.changeNickname()
            break
          case 2:
            this.bindPhone()
            break
          case 3:
            this.logout()
            break
        }
      }
    })
  },

  // 修改头像
  changeAvatar: function() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const userInfo = this.data.userInfo
        userInfo.avatarUrl = res.tempFiles[0].tempFilePath
        
        wx.setStorageSync('userInfo', userInfo)
        this.setData({
          userInfo: userInfo
        })
        
        wx.showToast({
          title: '头像更新成功',
          icon: 'success'
        })
      }
    })
  },

  // 修改昵称
  changeNickname: function() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      success: (res) => {
        if (res.confirm && res.content.trim()) {
          const userInfo = this.data.userInfo
          userInfo.nickName = res.content.trim()
          
          wx.setStorageSync('userInfo', userInfo)
          this.setData({
            userInfo: userInfo
          })
          
          wx.showToast({
            title: '昵称更新成功',
            icon: 'success'
          })
        }
      }
    })
  },

  // 绑定手机
  bindPhone: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          this.setData({
            userInfo: null
          })
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  // 查看订单
  onViewOrders: function() {
    this.showOrderList()
  },

  // 查看全部订单
  onViewAllOrders: function() {
    this.showOrderList()
  },

  // 显示订单列表
  showOrderList: function() {
    const orders = wx.getStorageSync('orders') || []
    
    if (orders.length === 0) {
      wx.showToast({
        title: '暂无订单记录',
        icon: 'none'
      })
      return
    }
    
    // 这里可以跳转到订单列表页面，暂时显示Toast
    wx.showToast({
      title: '订单列表功能开发中',
      icon: 'none'
    })
  },

  // 查看想看列表
  onViewWantList: function() {
    const wantList = wx.getStorageSync('wantList') || []
    
    if (wantList.length === 0) {
      wx.showToast({
        title: '还没有想看的电影',
        icon: 'none'
      })
      return
    }
    
    // 这里可以跳转到想看列表页面，暂时显示Toast
    wx.showToast({
      title: '想看列表功能开发中',
      icon: 'none'
    })
  },

  // 订单点击
  onOrderTap: function(e) {
    const order = e.currentTarget.dataset.order
    this.showOrderDetail(order)
  },

  // 显示订单详情
  showOrderDetail: function(order) {
    const seats = this.formatSeats(order.seats)
    wx.showModal({
      title: '订单详情',
      content: `电影：${order.movie.title}\n影院：${order.cinema.name}\n时间：${order.showtime.date} ${order.showtime.time}\n座位：${seats}\n金额：¥${order.totalPrice}`,
      showCancel: false
    })
  },

  // 申请退款
  onRefund: function(e) {
    const order = e.currentTarget.dataset.order
    
    wx.showModal({
      title: '申请退款',
      content: '确定要申请退款吗？退款后无法恢复。',
      success: (res) => {
        if (res.confirm) {
          // 更新订单状态
          let orders = wx.getStorageSync('orders') || []
          const orderIndex = orders.findIndex(o => o.id === order.id)
          
          if (orderIndex !== -1) {
            orders[orderIndex].status = 'refunded'
            wx.setStorageSync('orders', orders)
            
            this.loadUserData() // 刷新数据
            
            wx.showToast({
              title: '退款申请成功',
              icon: 'success'
            })
          }
        }
      }
    })
  },

  // 查看票券
  onViewTicket: function(e) {
    const order = e.currentTarget.dataset.order
    
    wx.showModal({
      title: '电子票券',
      content: `订单号：${order.orderNumber}\n验证码：${order.id.slice(-6).toUpperCase()}\n\n请凭此验证码到影院前台取票`,
      showCancel: false,
      confirmText: '知道了'
    })
  },

  // 电影点击
  onMovieTap: function(e) {
    const movie = e.currentTarget.dataset.movie
    if (movie) {
      app.globalData.selectedMovie = movie
      wx.navigateTo({
        url: `/pages/movie-detail/movie-detail?movieId=${movie.id}`
      })
    }
  },

  // 意见反馈
  onFeedback: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 关于我们
  onAbout: function() {
    wx.showModal({
      title: '关于我们',
      content: '电影购票小程序\n版本：1.0.0\n\n专注于为用户提供便捷的电影购票服务',
      showCancel: false
    })
  },

  // 设置
  // 测试影院列表页
  onTestCinemaList: function() {
    // 设置一个测试电影
    const movies = wx.getStorageSync('movies') || []
    if (movies.length > 0) {
      const testMovie = movies[0] // 使用第一部电影做测试
      app.globalData.selectedMovie = testMovie
      
      wx.navigateTo({
        url: `/pages/cinema-list/cinema-list?movieId=${testMovie.id}`
      })
    } else {
      wx.showToast({
        title: '暂无电影数据',
        icon: 'none'
      })
    }
  },

  // 测试座位选择页
  onTestSeatSelect: function() {
    // 设置测试数据
    const movies = wx.getStorageSync('movies') || []
    const cinemas = wx.getStorageSync('cinemas') || []
    
    if (movies.length > 0 && cinemas.length > 0) {
      const testMovie = movies[0]
      const testCinema = cinemas[0]
      const testShowtime = {
        time: '19:30',
        hall: '1号厅',
        type: '2D',
        price: 45,
        date: '12-25'
      }
      
      // 设置全局数据
      app.globalData.selectedMovie = testMovie
      app.globalData.selectedCinema = testCinema
      app.globalData.selectedShowtime = testShowtime
      
      wx.navigateTo({
        url: `/pages/seat-select/seat-select?cinemaId=${testCinema.id}&showtimeIndex=0`
      })
    } else {
      wx.showToast({
        title: '暂无测试数据',
        icon: 'none'
      })
    }
  },

  onSettings: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 页面分享
  onShareAppMessage: function() {
    return {
      title: '电影购票 - 发现精彩电影',
      path: '/pages/index/index'
    }
  }
})