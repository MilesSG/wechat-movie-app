// pages/index/index.js
const app = getApp()

Page({
  data: {
    bannerMovies: [],
    hotMovies: [],
    upcomingMovies: []
  },

  onLoad: function (options) {
    // 设置默认数据
    this.setData({
      bannerMovies: [],
      hotMovies: [],
      upcomingMovies: []
    })
    
    this.loadMovieData()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.loadMovieData()
  },

  // 加载电影数据
  loadMovieData: function() {
    try {
      const movies = wx.getStorageSync('movies') || []
      
      // 免费图片资源池
      const freeImageUrls = [
        'https://picsum.photos/id/1/300/450',
        'https://picsum.photos/id/10/300/450',
        'https://picsum.photos/id/20/300/450',
        'https://picsum.photos/id/30/300/450',
        'https://picsum.photos/id/40/300/450',
        'https://picsum.photos/id/50/300/450',
        'https://picsum.photos/id/60/300/450',
        'https://picsum.photos/id/70/300/450',
        'https://picsum.photos/id/80/300/450',
        'https://picsum.photos/id/90/300/450'
      ]
      
      if (movies.length > 0) {
        // 轮播图：选择评分最高的5部电影，并添加图片
        const bannerMovies = movies
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 5)
          .map((movie, index) => ({
            ...movie,
            posterUrl: freeImageUrls[index] || freeImageUrls[0]
          }))
        
        // 正在热映：选择前8部电影，并添加图片
        const hotMovies = movies.slice(0, 8).map((movie, index) => ({
          ...movie,
          posterUrl: freeImageUrls[index] || freeImageUrls[index % freeImageUrls.length]
        }))
        
        // 即将上映：模拟即将上映的电影，并添加图片
        const upcomingMovies = movies.slice(8, 10).map((movie, index) => ({
          ...movie,
          releaseDate: this.getUpcomingDate(),
          wantCount: Math.floor(Math.random() * 10000) + 1000,
          posterUrl: freeImageUrls[index + 8] || freeImageUrls[index]
        }))

        this.setData({
          bannerMovies,
          hotMovies,
          upcomingMovies
        })
      } else {
        // 如果没有数据，显示提示
        console.log('No movie data found')
      }
    } catch (error) {
      console.error('Error loading movie data:', error)
    }
  },

  // 生成即将上映日期
  getUpcomingDate: function() {
    const today = new Date()
    const futureDate = new Date(today.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000)
    const month = String(futureDate.getMonth() + 1).padStart(2, '0')
    const day = String(futureDate.getDate()).padStart(2, '0')
    return `${month}-${day}`
  },

  // 搜索点击
  onSearchTap: function() {
    wx.showToast({
      title: '搜索功能开发中',
      icon: 'none'
    })
  },

  // 电影点击
  onMovieTap: function(e) {
    const movie = e.currentTarget.dataset.movie
    if (movie) {
      // 保存选中的电影到全局数据
      app.globalData.selectedMovie = movie
      
      // 跳转到电影详情页
      wx.navigateTo({
        url: `/pages/movie-detail/movie-detail?movieId=${movie.id}`
      })
    }
  },

  // 想看按钮点击
  onWantToWatchTap: function(e) {
    e.stopPropagation()
    const movieId = e.currentTarget.dataset.movieId
    
    // 获取当前想看列表
    let wantList = wx.getStorageSync('wantList') || []
    
    // 检查是否已经在想看列表中
    const index = wantList.findIndex(id => id === movieId)
    
    if (index === -1) {
      // 添加到想看列表
      wantList.push(movieId)
      wx.setStorageSync('wantList', wantList)
      wx.showToast({
        title: '已添加到想看',
        icon: 'success'
      })
    } else {
      // 从想看列表移除
      wantList.splice(index, 1)
      wx.setStorageSync('wantList', wantList)
      wx.showToast({
        title: '已取消想看',
        icon: 'none'
      })
    }
  },

  // 下拉刷新
  onPullDownRefresh: function() {
    this.loadMovieData()
    wx.stopPullDownRefresh()
  },

  // 分享
  onShareAppMessage: function() {
    return {
      title: '电影购票 - 发现精彩电影',
      path: '/pages/index/index'
    }
  }
})