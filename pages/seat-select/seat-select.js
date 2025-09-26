// pages/seat-select/seat-select.js
const app = getApp()

Page({
  data: {
    movie: {},
    cinema: {},
    showtime: {},
    seatMap: [],
    selectedSeats: [],
    totalPrice: 0,
    seatMapWidth: 750
  },

  onLoad: function (options) {
    // 获取传递的参数
    const cinemaId = options.cinemaId
    const showtimeIndex = options.showtimeIndex
    
    // 获取选中的电影和影院信息
    const movie = app.globalData.selectedMovie || {}
    const cinema = app.globalData.selectedCinema || {}
    const showtime = app.globalData.selectedShowtime || {}
    
    // 设置默认数据，防止页面崩溃
    this.setData({
      movie: movie,
      cinema: cinema,
      showtime: showtime,
      selectedSeats: [],
      totalPrice: 0,
      seatMap: []
    })
    
    if (!movie.id || !cinema.id || !showtime.time) {
      wx.showToast({
        title: '信息不完整，请重新选择',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }
    
    // 生成座位图
    this.generateSeatMap()
  },

  // 生成座位图
  generateSeatMap: function() {
    const rows = 12 // 总行数
    const seatsPerRow = 18 // 每行座位数
    const aisleLeft = 5 // 左侧过道位置
    const aisleRight = 12 // 右侧过道位置
    
    const seatMap = []
    const soldSeats = this.generateSoldSeats(rows, seatsPerRow) // 生成已售座位
    
    for (let row = 0; row < rows; row++) {
      const rowLabel = String.fromCharCode(65 + row) // A, B, C...
      const rowData = {
        rowLabel: rowLabel,
        seats: []
      }
      
      for (let seat = 0; seat < seatsPerRow; seat++) {
        const seatNumber = seat + 1
        const seatId = `${rowLabel}${seatNumber}`
        
        // 判断座位状态
        let status = 'available'
        
        // 过道位置设为无座位
        if (seat === aisleLeft || seat === aisleRight) {
          status = 'none'
        }
        // 前两排边缘座位设为不可选
        else if (row < 2 && (seat < 2 || seat > seatsPerRow - 3)) {
          status = 'unavailable'
        }
        // 检查是否已售
        else if (soldSeats.includes(seatId)) {
          status = 'sold'
        }
        
        rowData.seats.push({
          id: seatId,
          row: row,
          seat: seat,
          seatNumber: status !== 'none' ? seatNumber : '',
          rowLabel: rowLabel,
          status: status
        })
      }
      
      seatMap.push(rowData)
    }
    
    // 计算座位图宽度
    const seatMapWidth = seatsPerRow * 53 + 120 // 座位宽度45 + 间距8 + 行号宽度
    
    this.setData({
      seatMap: seatMap,
      seatMapWidth: seatMapWidth
    })
  },

  // 生成随机已售座位
  generateSoldSeats: function(rows, seatsPerRow) {
    const soldSeats = []
    const soldCount = Math.floor(Math.random() * 30) + 20 // 20-50个已售座位
    
    for (let i = 0; i < soldCount; i++) {
      const row = Math.floor(Math.random() * rows)
      const seat = Math.floor(Math.random() * seatsPerRow) + 1
      const rowLabel = String.fromCharCode(65 + row)
      const seatId = `${rowLabel}${seat}`
      
      // 避免过道位置和重复座位
      if (seat !== 6 && seat !== 13 && !soldSeats.includes(seatId)) {
        soldSeats.push(seatId)
      }
    }
    
    return soldSeats
  },

  // 座位点击
  onSeatTap: function(e) {
    const row = e.currentTarget.dataset.row
    const seatIndex = e.currentTarget.dataset.seat
    const seat = this.data.seatMap[row].seats[seatIndex]
    
    if (seat.status !== 'available' && seat.status !== 'selected') {
      return
    }
    
    const seatMap = [...this.data.seatMap]
    let selectedSeats = [...this.data.selectedSeats]
    
    if (seat.status === 'available') {
      // 检查是否超过最大选座数（一般限制4张）
      if (selectedSeats.length >= 4) {
        wx.showToast({
          title: '最多只能选择4个座位',
          icon: 'none'
        })
        return
      }
      
      // 选中座位
      seatMap[row].seats[seatIndex].status = 'selected'
      selectedSeats.push(seat)
      
      // 震动反馈
      wx.vibrateShort()
    } else {
      // 取消选中
      seatMap[row].seats[seatIndex].status = 'available'
      selectedSeats = selectedSeats.filter(s => s.id !== seat.id)
    }
    
    // 计算总价
    const totalPrice = selectedSeats.length * this.data.showtime.price
    
    this.setData({
      seatMap: seatMap,
      selectedSeats: selectedSeats,
      totalPrice: totalPrice
    })
    
    // 保存到全局数据
    app.globalData.selectedSeats = selectedSeats
    app.globalData.totalPrice = totalPrice
  },

  // 移除座位
  onRemoveSeat: function(e) {
    const seatId = e.currentTarget.dataset.seatId
    const seatMap = [...this.data.seatMap]
    let selectedSeats = [...this.data.selectedSeats]
    
    // 找到要移除的座位
    const seatToRemove = selectedSeats.find(seat => seat.id === seatId)
    if (seatToRemove) {
      // 更新座位图状态
      seatMap[seatToRemove.row].seats[seatToRemove.seat].status = 'available'
      
      // 从选中列表移除
      selectedSeats = selectedSeats.filter(seat => seat.id !== seatId)
      
      // 计算总价
      const totalPrice = selectedSeats.length * this.data.showtime.price
      
      this.setData({
        seatMap: seatMap,
        selectedSeats: selectedSeats,
        totalPrice: totalPrice
      })
      
      // 保存到全局数据
      app.globalData.selectedSeats = selectedSeats
      app.globalData.totalPrice = totalPrice
    }
  },

  // 确认选座
  onConfirmOrder: function() {
    const selectedSeats = this.data.selectedSeats
    
    if (selectedSeats.length === 0) {
      wx.showToast({
        title: '请先选择座位',
        icon: 'none'
      })
      return
    }
    
    // 生成订单信息
    const order = {
      id: 'ORDER_' + Date.now(),
      movie: this.data.movie,
      cinema: this.data.cinema,
      showtime: this.data.showtime,
      seats: selectedSeats,
      totalPrice: this.data.totalPrice,
      status: 'paid',
      createTime: new Date().toLocaleString(),
      orderNumber: this.generateOrderNumber()
    }
    
    // 保存订单到本地存储
    let orders = wx.getStorageSync('orders') || []
    orders.unshift(order)
    wx.setStorageSync('orders', orders)
    
    // 显示购票成功
    wx.showToast({
      title: '购票成功！',
      icon: 'success',
      duration: 2000
    })
    
    // 延迟跳转到订单详情或返回首页
    setTimeout(() => {
      wx.showModal({
        title: '购票成功',
        content: `订单号：${order.orderNumber}\n请在开场前30分钟到达影院`,
        showCancel: false,
        confirmText: '查看订单',
        success: (res) => {
          if (res.confirm) {
            // 跳转到个人中心查看订单
            wx.switchTab({
              url: '/pages/profile/profile'
            })
          }
        }
      })
    }, 2000)
  },

  // 生成订单号
  generateOrderNumber: function() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    
    return `${year}${month}${day}${hours}${minutes}${seconds}${random}`
  },

  // 页面分享
  onShareAppMessage: function() {
    const movie = this.data.movie
    const cinema = this.data.cinema
    return {
      title: `${movie.title} - ${cinema.name}`,
      path: `/pages/movie-detail/movie-detail?movieId=${movie.id}`
    }
  }
})