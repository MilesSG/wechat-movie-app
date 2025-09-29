// pages/movie-detail/movie-detail.js
const app = getApp()

Page({
  data: {
    movie: {},
    isWanted: false,
    showFullStory: false,
    relatedMovies: []
  },

  onLoad: function (options) {
    const movieId = options.movieId
    
    // 设置默认数据
    this.setData({
      movie: {},
      isWanted: false,
      showFullStory: false,
      relatedMovies: []
    })
    
    if (movieId) {
      this.loadMovieDetail(movieId)
    } else if (app.globalData.selectedMovie) {
      this.setData({
        movie: app.globalData.selectedMovie
      })
      this.checkWantStatus()
      this.loadRelatedMovies()
    }
  },

  // 加载电影详情
  loadMovieDetail: function(movieId) {
    const movies = wx.getStorageSync('movies') || []
    const movie = movies.find(m => m.id == movieId)
    
    if (movie) {
      // 添加海报URL
      const posterUrl = `https://picsum.photos/id/${movieId}/300/450`
      this.setData({
        movie: {
          ...movie,
          posterUrl: posterUrl
        }
      })
      app.globalData.selectedMovie = movie
      this.checkWantStatus()
      this.loadRelatedMovies()
    } else {
      wx.showToast({
        title: '电影不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 检查想看状态
  checkWantStatus: function() {
    const wantList = wx.getStorageSync('wantList') || []
    const isWanted = wantList.includes(this.data.movie.id)
    this.setData({
      isWanted: isWanted
    })
  },

  // 加载相关电影
  loadRelatedMovies: function() {
    const movies = wx.getStorageSync('movies') || []
    const currentMovie = this.data.movie
    
    // 筛选同类型的其他电影，并添加海报
    const relatedMovies = movies
      .filter(movie => 
        movie.id !== currentMovie.id && 
        movie.genre.split('/').some(genre => currentMovie.genre.includes(genre))
      )
      .slice(0, 6)
      .map((movie, index) => ({
        ...movie,
        posterUrl: `https://picsum.photos/id/${movie.id + 100}/300/450`
      }))
    
    this.setData({
      relatedMovies: relatedMovies
    })
  },

  // 想看切换
  onWantToWatch: function() {
    const movieId = this.data.movie.id
    let wantList = wx.getStorageSync('wantList') || []
    const index = wantList.findIndex(id => id === movieId)
    
    if (index === -1) {
      // 添加到想看列表
      wantList.push(movieId)
      this.setData({
        isWanted: true
      })
      wx.showToast({
        title: '已添加到想看',
        icon: 'success'
      })
    } else {
      // 从想看列表移除
      wantList.splice(index, 1)
      this.setData({
        isWanted: false
      })
      wx.showToast({
        title: '已取消想看',
        icon: 'none'
      })
    }
    
    wx.setStorageSync('wantList', wantList)
  },

  // 分享
  onShare: function() {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 购票
  onBuyTicket: function() {
    const movie = this.data.movie
    if (movie && movie.id) {
      // 保存选中的电影
      app.globalData.selectedMovie = movie
      
      // 跳转到影院列表页
      wx.navigateTo({
        url: `/pages/cinema-list/cinema-list?movieId=${movie.id}`
      })
    }
  },

  // 切换剧情展开/收起
  toggleStory: function() {
    this.setData({
      showFullStory: !this.data.showFullStory
    })
  },

  // 相关电影点击
  onRelatedMovieTap: function(e) {
    const movie = e.currentTarget.dataset.movie
    if (movie) {
      app.globalData.selectedMovie = movie
      
      // 重新加载当前页面数据
      this.setData({
        movie: movie,
        showFullStory: false
      })
      this.checkWantStatus()
      this.loadRelatedMovies()
      
      // 滚动到顶部
      wx.pageScrollTo({
        scrollTop: 0,
        duration: 300
      })
    }
  },

  // 页面分享
  onShareAppMessage: function() {
    const movie = this.data.movie
    return {
      title: `${movie.title} - 电影购票`,
      path: `/pages/movie-detail/movie-detail?movieId=${movie.id}`,
      imageUrl: movie.poster
    }
  },

  // 分享到朋友圈
  onShareTimeline: function() {
    const movie = this.data.movie
    return {
      title: `${movie.title} - 电影购票`,
      query: `movieId=${movie.id}`,
      imageUrl: movie.poster
    }
  }
})