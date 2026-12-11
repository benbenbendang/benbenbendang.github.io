(function () {
  var STORAGE_KEY = 'aplayerFixedState'

  function getContainer () {
    var container = document.getElementById('aplayer-fixed')

    if (!container) {
      container = document.createElement('div')
      container.id = 'aplayer-fixed'
      document.body.appendChild(container)
    }

    return container
  }

  function readState () {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}')
    } catch (err) {
      return {}
    }
  }

  function saveState (ap) {
    if (!ap || !ap.audio) return

    var state = {
      index: ap.list && typeof ap.list.index === 'number' ? ap.list.index : 0,
      currentTime: ap.audio.currentTime || 0,
      paused: ap.audio.paused,
      volume: ap.audio.volume
    }

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (err) {}
  }

  function bindStateEvents (ap) {
    var save = function () {
      saveState(ap)
    }

    ;['pause', 'play', 'volumechange', 'ended'].forEach(function (eventName) {
      ap.audio.addEventListener(eventName, save)
    })

    window.addEventListener('beforeunload', save)
    document.addEventListener('visibilitychange', save)
    document.addEventListener('pjax:send', save)
  }

  function restoreState (ap) {
    var state = readState()

    if (typeof state.index === 'number' && ap.list && typeof ap.list.switch === 'function') {
      ap.list.switch(state.index)
    }

    if (typeof state.volume === 'number') {
      ap.audio.volume = state.volume
    }

    var seekTime = Number(state.currentTime) || 0
    var restoreTime = function () {
      if (seekTime > 0 && typeof ap.seek === 'function') {
        ap.seek(seekTime)
      }
    }

    if (ap.audio.readyState > 0) {
      restoreTime()
    } else {
      ap.audio.addEventListener('loadedmetadata', restoreTime, { once: true })
      setTimeout(restoreTime, 800)
    }

    if (typeof ap.pause === 'function') {
      ap.pause()
    }
  }

  function initPlayer (retryCount) {
    var container = getContainer()

    if (window.ap_fixed) {
      if (window.ap_fixed.container && window.ap_fixed.container !== container) {
        container.replaceWith(window.ap_fixed.container)
      }
      saveState(window.ap_fixed)
      return
    }

    if (typeof APlayer !== 'function') {
      if (retryCount < 20) {
        setTimeout(function () {
          initPlayer(retryCount + 1)
        }, 100)
      }
      return
    }

    var ap = new APlayer({
    container: container,
    fixed: true,
    autoplay: false,
    theme: '#49b1f5',
    loop: 'all',
    order: 'list',
    preload: 'auto',
    volume: 0.7,
    mutex: false,
    lrcType: 3,
    audio: [
      {
        name: 'Track 1',
        artist: 'Local Music',
        url: '/music/ewwkq-ofmey.mp3',
        cover: '/music/1781095870977.png',
        lrc: ''
      },
      {
        name: 'Track 2',
        artist: 'Local Music',
        url: '/music/bgm.mp3',
        cover: '/music/cover.jpg',
        lrc: ''
      }
    ]
    })

    window.ap_fixed = ap

    bindStateEvents(ap)
    restoreState(ap)
  }

  initPlayer(0)
})()
